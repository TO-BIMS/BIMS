# 14. 보고서 출력

> 출처: 콘텐츠 기획서 6.8 · 개발 가이드 부록 B(서버리스 제한 확인). 데이터: `attendances`, `students`, `report_exports`.

## 범위

- 1차: 4종 보고서를 **Excel·PDF**로 내보내기, 내보내기 기록
- 2차: Word 형식, 특이사항·상담 메모 요약 보고서
- 정부 공식 서식은 미확인 → 자체 서식. 서식(레이아웃)만 바꿔 끼울 수 있게 **데이터 생성과 렌더링을 분리**한다.

## 구조

```
buildReportData(type, { cohortId, from, to }, settings, now) → ReportData   // 순수 데이터, 테스트 대상
render(ReportData, format) → Buffer                                 // PDF | XLSX (DOCX는 2차). 미리보기도 같은 PDF 렌더링(ROSTER는 미리보기 전용 PDF 서식)
```

## 공통 레이아웃

머리글(보고서명, 기관명 "T/O Camp", 과정·기수, 보고 기간, 작성일, 작성자) → 결재란(작성/검토/승인 빈칸) → 1. 요약(핵심 지표 3~5개) → 2. 상세 표 → 3. 특이사항(내보내기 전 관리자가 입력하는 자유 텍스트) → 바닥글(페이지 번호, 생성 일시 KST, "BIMS에서 자동 생성").

## 보고서 4종

| type | 상세 | 기본 형식 |
| --- | --- | --- |
| `MONTHLY_ATTENDANCE` | 수강생 × 날짜 표. 기호: 출석 ○, 지각 △, 조퇴 ▽, 결석 ×, 공결 ◎, 미확인 ? + 개인별 합계 | PDF(A4 가로), XLSX |
| `ATTENDANCE_RATE` | 수강생별 수업일수, 출석·지각·조퇴·결석·공결 일수, 출석률, 기준 미달 표시 | PDF, XLSX |
| `DROPOUTS` | 정원, 등록 인원, 하차 인원, 하차율(개강 전 취소 제외), 사유별 집계, 하차자 목록(일자, 구분, 사유). 개강 전 취소는 별도 표 | PDF |
| `ROSTER` | 이름, 이메일, 전화번호(마스킹 옵션 `010-****-1234`), 성별, 상태, 인증 여부 | XLSX |

- 대상 수강생: DROP 제외(하차 보고서는 DROP만).
- 수업일수: 기간 내 `CLASS` 일정 중 휴강 제외 수. **수업일수가 0이면** 출석률은 `null`(화면·파일에 "-")이고 기준 미달 판정에서 뺀다(0으로 나누지 않는다).
- **출석률 계산식 (MUST)**: `출석률 = (수업일수 − 결석 − ⌊(지각 + 조퇴) ÷ 3⌋) ÷ 수업일수 × 100`, 소수점 첫째 자리까지(둘째 자리에서 반올림). 지각·조퇴 3회를 결석 1회로 환산한다. 공결은 출석, **미확인은 결석**으로 계산한다. 순수 함수 `calcAttendanceRate(counts)`, 환산 기준 `LATE_EARLY_PER_ABSENCE = 3`.
- **기준 미달 = 위험 신호 기준 (MUST, 2026-12-15 PM 결정)**: 아래 셋 중 하나라도 해당하면 기준 미달이다. 기준 값은 super_admin이 운영 설정(20번)에서 바꾸며 괄호 안은 기본값이다. 대시보드(15번)·기수 상세(19번)와 같은 함수를 쓰고, 설정값은 인자로 받는다.
  - 출석률이 `attendanceRateMin`(80%) **미만** → `LOW_RATE`
  - 최근 연속 결석이 `consecutiveAbsenceAlert`(3일) **이상** → `CONSECUTIVE_ABSENCE`. 어제까지의 수업 일정을 최근 것부터 거꾸로 세고, 휴강은 건너뛰며, 미확인은 출석률과 같이 결석으로 센다
  - 누적 지각이 `lateCountAlert`(4회) **이상** → `LATE_COUNT`(조퇴는 세지 않는다)
  - 이전의 "주의"(지각·조퇴가 3의 배수 직전) 단계는 없앴다.

## API (admin)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| POST | `/api/reports` | admin+ | `{ type, cohortId, from, to, format: 'PDF' \| 'XLSX', note?, maskPhone? }` (보고서별 허용 형식은 위 표, 그 밖은 400) → 파일 스트림(`Content-Disposition`), `report_exports` 기록 |
| POST | `/api/reports/preview` | admin+ | 서식 미리보기(ADM-20). `ReportPreviewRequest` → **PDF를 inline으로**(`Content-Disposition: inline`). `report_exports`에 기록하지 않는다(2026-12-14 PM 결정) |
| GET | `/api/reports/exports` | admin+ | 내보내기 기록 |

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법". `apps/admin/src/lib/schema/reports/`.

```ts
type ReportType = 'MONTHLY_ATTENDANCE' | 'ATTENDANCE_RATE' | 'DROPOUTS' | 'ROSTER'
type ReportExportFormat = 'PDF' | 'XLSX'   // 1차 API가 받는 형식. DB enum REPORT_FORMATS(DOCX 포함)의 타입과 이름이 겹치지 않게 따로 이름을 붙인다

type ReportRequest = {
  type: ReportType
  cohortId: Id
  from: IsoDate
  to: IsoDate               // from 이상, 최대 366일
  format: ReportExportFormat      // 보고서별 허용 형식은 위 "보고서 4종" 표
  note?: string             // 특이사항, trim 0~1000자
  maskPhone?: boolean       // ROSTER만, 기본 true
}

type ReportPreviewRequest = {   // ReportRequest에서 format만 뺀 모양. 미리보기는 항상 PDF
  type: ReportType
  cohortId: Id
  from: IsoDate
  to: IsoDate
  note?: string
  maskPhone?: boolean
}

type ReportExport = {
  id: Id
  type: ReportType
  cohortId: Id
  cohortName: string
  format: ReportExportFormat
  periodFrom: IsoDate
  periodTo: IsoDate
  exportedBy: AdminRef
  exportedAt: IsoDateTime
}
type ReportExportListQuery = AdminPageQuery & { cohortId?: Id; type?: ReportType }
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `POST /api/reports` | `ReportRequest` (JSON) | **파일**(성공 시 JSON이 아니다). `Content-Type`: PDF `application/pdf`, XLSX `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`. `Content-Disposition: attachment; filename*=UTF-8''<보고서명>_<기수 이름>_<from>_<to>.<확장자>` (예: `개인별 출석률_FE 16기_2026-11-01_2026-11-30.pdf`) | JSON 에러 형식: 400, 400 `UNSUPPORTED_FORMAT` "이 보고서는 선택한 형식으로 내보낼 수 없습니다.", 404 |
| `POST /api/reports/preview` | `ReportPreviewRequest` (JSON) | **PDF 파일**(`application/pdf`, `Content-Disposition: inline`). 수강생 명단(`ROSTER`)은 내보내기 형식이 XLSX뿐이라 **미리보기 전용 PDF 서식**(A4 세로)으로 그린다 | JSON 에러 형식: 400, 404 |
| `GET /api/reports/exports` | `ReportExportListQuery` | `Page<ReportExport>` (최신순) | 400 |

- FE는 `responseType: 'blob'`으로 받고, 실패 응답(blob)은 JSON으로 읽어 `error.message`를 보여 준다.
- 보고서명: 월별 출결 현황, 개인별 출석률, 하차·중도 이탈 현황, 수강생 명단(화면과 같은 이름, 2026-12-16 PM 결정).

## 주의

- PDF에 **한글 폰트를 임베드**해야 한다(기본 폰트는 한글이 깨짐).
- Vercel 함수 실행 시간·메모리 제한 안에서 생성되는지 실제 기수 크기(수십 명 × 한 달)로 확인. 느리면 XLSX 우선 제공 또는 기간 분할.
- 라이브러리: XLSX `exceljs`, PDF `@react-pdf/renderer`(한글 폰트 임베드).

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: admin(`/api/reports`, `/api/reports/preview`, `/api/reports/exports`).
- `POST /api/reports`·`/api/reports/preview`는 성공하면 JSON이 아니라 파일이다. BE가 없어 MSW로 만들 때도 같은 `Content-Type`·`Content-Disposition`으로 작은 파일을 돌려준다. 실패는 JSON `{ error }`다.

## 완료 기준

- [ ] 같은 입력으로 두 형식의 숫자가 일치한다(`buildReportData` 단일 출처).
- [ ] 수업 20일, 결석 1·지각 4·조퇴 2 → 출석률 85.0%. 미확인 1건은 결석으로 계산된다.
- [ ] 기본 설정에서 출석률 79.9%, 연속 결석 3일, 누적 지각 4회는 각각 기준 미달이고, 연속 결석 2일·누적 지각 3회만으로는 아니다. 설정을 바꾸면 판정도 바뀐다.
- [ ] 기간 내 수업일수가 0이면 출석률이 "-"이고 기준 미달로 표시되지 않는다.
- [ ] PDF 한글이 깨지지 않는다.
- [ ] 개강 전 취소가 하차율에 포함되지 않는다.
- [ ] 내보낼 때마다 `report_exports`에 기록된다.
- [ ] 미리보기(`POST /api/reports/preview`)는 PDF를 inline으로 돌려주고 `report_exports`에 기록하지 않는다. 미리보기와 내보내기 파일의 숫자가 같다.

## TBD

없음(2026-12-11 확정). 정부 공식 서식은 납품 시 고객사 서식으로 교체.
