# 08. QR 출결

> 출처: 콘텐츠 기획서 7.2, 6.5, 8장, 13.4 · 개발 가이드 15장. 데이터: 01번 `schedules`, `cohort_qr`, `attendances`.
> QR 페이지는 설치형 앱이 아니라 `qr.도메인` 웹페이지이며, 정부 출결 앱을 대신하는 **모의 구현**이다. 데모의 목표는 `스캔 → 서버 시간 판정 → 관리자 화면 자동 반영`을 보여 주는 것이다. 위치·기기 검증은 하지 않는다.

## 범위

- 1차: 기수별 **상시 QR**(시간 제한 없음), qr 루트 페이지 표시·스캔, 스캔 순서 + 서버 시간 판정·기록, 관리자 출결 화면 자동 갱신, 미확인 목록·수정
- 제안(1차 범위 아님, 요청 없으면 만들지 않음): 기수 QR 재발급. QR 유출은 실제 운영 단계의 예외 상황으로 분류
- 제외: 시간 구간별 입실/퇴실 QR, 수동 QR(조퇴·추가 퇴실), QR 주기 갱신, 위치·기기 검증, 정부 API 연동

## 시간 원칙 (MUST)

- 모든 판단은 **서버가 요청을 받은 시각 `now`**. 요청 본문·쿼리에 시각 값을 받지 않는다.
- "오늘" = `now`의 `Asia/Seoul` 날짜. 일정 시각은 UTC로 저장, 표시만 KST.

## 상시 QR

- 기수마다 `cohort_qr` 문서 1개(`cohortId` unique, `token` 추측 불가). 기수 생성 시 만든다(없으면 첫 조회 때 생성).
- 시간 제한이 없다. `qrPayload`는 스캔 시 서버로 보낼 값(`token` 또는 `${QR_BASE_URL}/?t=<token>`).
- 재발급은 제안 단계(1차에서 만들지 않음). 만든다면 새 `token`으로 교체 → 이전 QR 스캔은 410.

## API (qr 앱)

`GET /api/qr/me` (회원 인증)

1. `requireMember`. 회원과 연동된 수강생(`userId = me`, `status != DROPPED`) 조회. 없으면 `{ state: 'NOT_STUDENT' }`.
2. 수강생의 기수마다 `cohort_qr`과 오늘 CLASS 일정(없으면 null), 오늘 내 출결을 담아 응답.

```ts
{ data: {
  state: 'ACTIVE' | 'NOT_STUDENT',
  cohorts: Array<{
    cohortName, qrPayload,
    today: { title, startAt, endAt } | null,          // 오늘 수업 (KST 날짜)
    myAttendance: { checkInAt?, entryResult?, checkOutAt?, exitResult? } | null
  }>
}}
```

`POST /api/qr/scan` (회원 인증), 요청 `{ payload: string }`

1. `requireMember`, 스캔 요청 횟수 제한(회원당 1분 10회).
2. `payload`로 `cohort_qr` 조회. 없거나 재발급으로 바뀐 토큰 → 410 "유효하지 않은 QR입니다".
3. 회원과 연동된, 그 기수의 수강생(`status != DROPPED`) 찾기. 없으면 403 "이 기수의 수강생이 아닙니다".
4. 그 기수의 **오늘(KST) CLASS 일정**(휴강 제외) 찾기. 없으면 409 "오늘은 수업이 없습니다". 하루 여러 개면 `now`에 가장 가까운 일정.
5. `attendances (scheduleId, studentId)` upsert 후 판정:

| 기존 기록 | 조건 | 결과 |
| --- | --- | --- |
| 없음 (첫 스캔) | `now < startAt` | `checkInAt = now`, `entryResult: PRESENT` |
| 없음 (첫 스캔) | `now >= startAt` | `checkInAt = now`, `entryResult: LATE` (유예 없음) |
| 입실만 (두 번째 스캔) | `now < endAt` | `checkOutAt = now`, `exitResult: EARLY_LEAVE` |
| 입실만 (두 번째 스캔) | `now >= endAt` | `checkOutAt = now`, `exitResult: CHECKED_OUT` |
| 입실·퇴실 모두 있음 | - | 409 "오늘 출결이 이미 끝났습니다" |

6. `source: QR`. 응답 `{ data: { result: 'PRESENT' | 'LATE' | 'EARLY_LEAVE' | 'CHECKED_OUT', at } }`.
7. 동시에 두 번 스캔해도 결과가 꼬이지 않게 조건부 업데이트(`checkInAt` 없음 조건 등)로 처리한다.

판정은 순수 함수 `judgeScan(existing, schedule, now)`로 분리해 테스트한다.

## finalStatus 계산

`computeFinalStatus(att, schedule, now)`. 관리자가 확정한 값이 있으면 우선.

| 조건 | finalStatus |
| --- | --- |
| 입실 없음, `now >= endAt` | UNCONFIRMED (결석 아님) |
| 입실 있음, 퇴실 없음, 그날(KST)이 지남 | UNCONFIRMED (퇴실 미확인) |
| exitResult = EARLY_LEAVE | EARLY_LEAVE |
| entryResult = LATE, 퇴실 정상 | LATE |
| entryResult = PRESENT, 퇴실 정상 | PRESENT |
| 진행 중 | 현재까지 결과 표시 |

ABSENT, EXCUSED는 관리자만 설정한다.

## 출결 관리 (admin)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/attendances/options` | 전체 관리자 | 기수·일정 선택 목록(이름만) |
| GET | `/api/attendances` | 전체 관리자 | `?scheduleId=` 또는 `?cohortId=&from=&to=`. `updatedSince` 지원 |
| GET | `/api/attendances/unconfirmed` | 전체 관리자 | 미확인 목록 |
| PATCH | `/api/attendances/[id]` | 전체 관리자 | `{ finalStatus, reason }` → `source: ADMIN`, `history` 추가 |

- **자동 반영 (MUST)**: 출결 현황 화면은 TanStack Query `refetchInterval`(예: 5초)로 갱신하고, 마지막 갱신 이후 새로 들어온 기록을 강조 표시한다. Vercel 환경이라 WebSocket·SSE 대신 폴링을 쓴다.
- 출결이 없는 수강생도 "기록 없음"으로 보이게 수강생 목록과 합쳐 응답한다. DROP 제외. 수강생 정보는 **이름과 id만**(manager도 쓰는 화면).

## qr 페이지 (루트 `/` 하나)

| 상태 | 표시 |
| --- | --- |
| 로그인 안 됨 | proxy가 web 로그인으로 보냄 |
| NOT_STUDENT | "인증된 수강생만 이용할 수 있습니다" + "합격 안내 메일의 초대 링크로 계정을 연동하면 이용할 수 있습니다." |
| ACTIVE | 기수별 카드: 출결 QR(항상), 오늘 수업 시간(없으면 "오늘은 수업이 없습니다"), 오늘 내 출결 상태, "QR 스캔하기" 버튼 |
| 스캔 | 같은 페이지의 카메라 레이어 → `POST /api/qr/scan` → 결과(출석·지각·조퇴·퇴실 + 서버 시각) 또는 거절 사유 표시, 카드의 내 출결 상태 갱신 |

- 퇴실 후: 퇴실(조퇴) 결과·시각을 크게, 같은 날 입실 결과·시각을 작게("퇴실 18:03" / "출석 09:58 · 서버 기준").
- 스캔 모드 문구: "PC 화면의 QR을 네모 안에 맞춰 주세요", `닫기`.
- 카메라 권한 거부: "카메라를 사용할 수 없습니다" + "브라우저 설정에서 이 사이트의 카메라 접근을 허용한 뒤 다시 시도해 주세요.", `다시 시도`(권한 재요청) · `닫기`.
- 레이아웃: 간단한 헤더(로고, "QR 출결", 닉네임/로그인 버튼), web과 같은 푸터(공통 컴포넌트는 `packages/ui`), 데모 안내 배너.

별도 라우트를 만들지 않는다. 안내: "PC에서 이 페이지를 열고, 휴대폰으로 같은 페이지에 접속해 스캔하세요".

## 완료 기준 (Vitest, now 주입)

- [ ] 수업 09:00~18:00 KST: 08:59:59 첫 스캔 → PRESENT, 09:00:00 첫 스캔 → LATE.
- [ ] 입실 후 17:59:59 두 번째 스캔 → EARLY_LEAVE, 18:00:00 → CHECKED_OUT.
- [ ] 세 번째 스캔 → 409.
- [ ] 오늘 수업이 없는 기수 스캔 → 409 "오늘은 수업이 없습니다".
- [ ] 다른 기수 QR 스캔 → 403. 없는 토큰 → 410.
- [ ] 요청에 시각 값을 넣어도 판정이 바뀌지 않는다(스키마에서 거부).
- [ ] 스캔 후 관리자 출결 화면이 새로고침 없이 몇 초 안에 결과를 보여 준다.
- [ ] DROP 수강생은 QR 조회·스캔 모두 제외.
- [ ] QR 스캔이 성공해 출결 결과를 받으면 `trackEvent('qr_scan')`를 보낸다(판정 결과만 값으로 허용, 학생 정보 없음).

## TBD

없음(2026-12-11 확정). 관리자 화면 갱신 간격 5초(`ATTENDANCE_REFETCH_MS`), 하루에 수업이 여러 개면 `now`에 가장 가까운 일정, 출석률 계산식은 14번.
