# 20. 감사 로그 · 운영 설정

> 출처: 콘텐츠 기획서 6.12, 6.13 (2026-12-15 PM 결정). 화면: ADM-23 감사 로그(`/audit-logs`), ADM-24 운영 설정(`/settings`)(경로 2026-12-16 PM 결정), ADM-03 시스템 블록. 데이터: 01번 `audit_logs`, `operation_settings`.
> 두 화면 모두 **super_admin만** 조회·사용한다. 사이드바 메뉴도 super_admin에게만 보인다.

## 범위

- 1차: 관리자의 **변경 작업** 기록, 대시보드 최근 기록, 전체 목록 화면 / 위험 신호 기준 설정
- 만들지 않음: 단순 조회 기록, 로그인 기록, 기록 수정·삭제, 변경 전후 값 비교, 기수별 설정

## 감사 로그

- 관리자 API의 쓰기(POST·PATCH·PUT·DELETE)가 **성공하면** 요청 하나에 기록 하나를 남긴다. 실패한 요청은 남기지 않는다(처리 도중 오류가 나 일부만 바뀐 경우도 같다, 2026-12-16). 이미 숨긴 글을 다시 숨기는 것처럼 바뀐 값이 없어도 성공했으면 남긴다.
- 헬퍼 `recordAudit(admin, { action, targetId?, summary })`(`apps/admin/src/lib/server/audit/`) 하나로 남긴다. `admin`은 `requireAdmin()`의 결과 그대로다. **Route Handler에서 작업이 성공한 뒤** `await`로 부른다(트랜잭션이 있으면 커밋 뒤). `targetId`는 대상 문서가 하나가 아닌 작업(배너 순서 변경, 보고서 내보내기 등)에서만 생략한다 (2026-12-16).
- **기록에 실패해도 원래 작업은 성공**으로 응답하고(`recordAudit`는 에러를 던지지 않는다) Sentry에만 알린다. Sentry에는 `action`과 에러 이름만 보낸다(`summary`·에러 객체는 이름이 들어갈 수 있어 보내지 않음, 2026-12-16).
- `summary`는 사람이 읽는 한 문장이다(예: "FE 16기 신청 합격 처리", "출결 1건 수정 (조하준)", "관리자 계정 1개 생성 (홍길동)"). **이메일·전화번호·비밀번호·자소서·상담 내용·관리자 메모 내용은 넣지 않는다.** 이름은 수강생·관리자만 넣을 수 있다.
- 문구를 정한 `summary` (2026-12-16). 회원 닉네임과 글·배너 제목은 넣지 않는다.

  | 작업 | `summary` |
  | --- | --- |
  | 관리자 계정 생성 / 비밀번호 변경 / 삭제 | "관리자 계정 1개 생성 (홍길동)" / "관리자 계정 1개 비밀번호 변경 (홍길동)" / "관리자 계정 1개 삭제 (홍길동)" |
  | 역할만 / 활성만 / 둘 다 변경 | "관리자 계정 1개 역할 변경 (홍길동)" / "관리자 계정 1개 활성화 (홍길동)"(또는 "비활성화") / "관리자 계정 1개 역할·활성 변경 (홍길동)" |
  | 글 / 댓글 | "게시글 1건 숨김"·"게시글 1건 숨김 해제"·"게시글 1건 삭제" / "댓글 1건 …"(같은 형식) |
  | 신고 승인 / 반려 (#164) | "게시글 신고 1건 승인"·"게시글 신고 1건 반려" / "댓글 신고 1건 …"(같은 형식). 함께 숨기거나 함께 승인된 것은 따로 남기지 않는다 |
  | 배너 (#73) | "배너 1개 등록" / "배너 1개 수정" / "배너 1개 삭제" / 활성만 바꾸면 "배너 1개 활성화"·"배너 1개 비활성화" / "배너 순서 변경"(`targetId` 없음) |
  | 뉴스 (#73) | 생성은 "뉴스 1건 임시저장" 또는 "뉴스 1건 게시" / "뉴스 1건 수정" / 게시·다시 게시 "뉴스 1건 게시" / "뉴스 1건 비공개" / "뉴스 1건 삭제" |
  | 인터뷰 (#73) | "인터뷰 1건 …"(뉴스와 같은 형식) |
  | 과정 (#68) | "과정 1개 생성" / "과정 1개 수정" / "과정 1개 삭제" |
  | 기수 (#68) | "FE 16기 기수 생성" / "FE 16기 기수 수정"(기수 이름) |
  | 일정 (#68) | "일정 N건 등록" / "일정 N건 수정" / "일정 N건 삭제"(반복 일정은 바뀐 개수) |
  | 신청 (#69) | "FE 16기 신청 검토 시작" / "FE 16기 신청 합격 처리" / "FE 16기 신청 불합격 처리"(시드와 같은 형식)(기수 이름. 지원자 이름은 넣지 않는다) |
  | 문의 (#75) | "문의 1건 상태 변경" / "문의 1건 답변 발송". 문의자 이름은 넣지 않는다 |
  | 회원 밴 / 해제 | "회원 1명 이용 제한" / "회원 1명 이용 제한 해제" |
  | 운영 설정 저장 | "운영 설정 변경" |

  괄호 안은 대상 관리자의 이름이다. 삭제는 지우기 전 이름을 쓴다("(삭제됨)"을 붙이지 않음).

- 기록한 관리자의 이름과 역할은 그 시점 값을 함께 저장한다(나중에 바뀌어도 기록은 그대로).
- 수정·삭제 API는 만들지 않는다. 데모는 24시간 초기화 때 시드 값으로 돌아간다(17번).

| `action` | 남기는 작업 | 명세 |
| --- | --- | --- |
| `ADMIN_USER` | 관리자 계정 생성, 역할·활성 변경, 비밀번호 변경, 삭제 | 02 |
| `COURSE` | 과정 생성·수정·삭제 | 04 |
| `COHORT` | 기수 생성·수정 | 04 |
| `SCHEDULE` | 일정 생성·수정·삭제 | 04 |
| `APPLICATION` | 검토 시작, 승인, 불합격 | 05 |
| `STUDENT` | 정보·상태 변경, 하차, 복귀, 초대 재발송, 연동 해제, 관리자 메모 추가·삭제 | 06, 07 |
| `ATTENDANCE` | 출결 수정 | 08 |
| `CMS` | 배너·뉴스·인터뷰 생성·수정·상태 변경·삭제·순서 변경 | 09 |
| `BOARD` | 글·댓글 숨김, 숨김 해제, 삭제, 신고 승인·반려 | 10 |
| `MEMBER` | 회원 밴·해제 | 10 |
| `INQUIRY` | 상태 변경, 답변 보내기 | 11 |
| `REPORT` | 보고서 내보내기(미리보기는 제외) | 14 |
| `ASSIGNMENT` | 과제 생성·수정·삭제, 제출 체크·해제 | 19 |
| `TEAM_PROJECT` | 차수·팀 생성·수정·삭제 | 19 |
| `SETTINGS` | 운영 설정 변경 | 20 |

- 화면의 작업 종류 이름(2026-12-16): 위 표 순서대로 관리자 계정 / 과정 / 기수 / 일정 / 신청 / 수강생 / 출결 / 콘텐츠 / 게시판 / 회원 / 문의 / 보고서 / 수업 과제 / 팀 프로젝트 / 운영 설정.
- 이미 dev에 있는 쓰기 API(관리자 계정 `/api/admin-users`, 게시판 `/api/board`, 회원 `/api/members`)에는 `recordAudit`를 넣었다(#148, 2026-12-16). 새 쓰기 API는 만드는 이슈에서 함께 넣는다.

업로드 주소 발급(`/api/uploads/admin`)과 로그인·로그아웃은 남기지 않는다. Better Auth admin 경로(`/api/auth/admin/*`) 직접 호출은 기록하지 않고 #175에서 막는다(2026-12-16 PM 결정).

## 운영 설정

- 부트캠프마다 기준이 다르므로 super_admin이 화면에서 바꾼다. 저장하면 대시보드, 기수 상세, 보고서에 **바로** 적용된다(위험 신호는 조회할 때 계산하므로 다시 계산할 데이터가 없다).
- 문서는 하나뿐이다(`key: 'default'`). 문서가 없으면 기본값을 쓴다. 기본값은 `DEFAULT_OPERATION_SETTINGS`(`@repo/db/constants`).
- 다른 기능은 `getOperationSettings()`(`apps/admin/src/lib/server/settings/`)로만 읽는다. 계산 함수에는 값을 인자로 넘긴다(순수 함수 유지).

| 값 | 기본 | 범위 | 뜻 |
| --- | --- | --- | --- |
| `attendanceRateMin` | 80 | 1~100 정수 | 출석률이 이 값(%) **미만**이면 위험 신호. 이 값 이상이면 수료 기준 충족 |
| `consecutiveAbsenceAlert` | 3 | 1~30 정수 | 연속 결석이 이 일수 **이상**이면 위험 신호 |
| `lateCountAlert` | 4 | 1~100 정수 | 누적 지각이 이 횟수 **이상**이면 위험 신호 |

- 화면 문구(2026-12-16): 범위를 벗어나면 입력칸 아래 "1~100 사이의 정수를 입력해 주세요."(연속 결석은 "1~30"). 서버의 400 `fields`도 같은 문구다(`operationSettingsSchema`에 넣음, 2026-12-16). 저장하면 "운영 설정을 저장했습니다."
- 지각·조퇴 3회를 결석 1회로 보는 환산(14번 `LATE_EARLY_PER_ABSENCE`)은 설정 대상이 아니다.
- 데모에서는 super_admin 계정이 공개라 방문자도 바꿀 수 있다. 24시간 초기화 때 기본값으로 돌아간다(17번).

## API (admin)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/audit-logs` | super_admin | 감사 로그 목록 |
| GET | `/api/settings` | super_admin | 운영 설정 |
| PUT | `/api/settings` | super_admin | 운영 설정 저장(전체 교체) |

대시보드의 최근 기록은 15번 `GET /api/dashboard/system`.

## API 스키마 (확정 2026-12-15)

00번 "스키마 표기법". `apps/admin/src/lib/schema/audit-logs/`, `apps/admin/src/lib/schema/settings/`. `AuditAction`은 위 표의 값이고 enum은 `@repo/db/constants`(`AUDIT_ACTIONS`).

```ts
type AuditLog = {
  id: Id
  actor: { id: Id; name: string; role: AdminRole }  // 기록 시점의 이름·역할
  action: AuditAction
  summary: string
  createdAt: IsoDateTime
}
type AuditLogListQuery = AdminPageQuery & { action?: AuditAction }

type OperationSettings = {
  attendanceRateMin: number
  consecutiveAbsenceAlert: number
  lateCountAlert: number
}
type UpdateOperationSettingsRequest = OperationSettings  // 범위는 위 표
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/audit-logs` | `AuditLogListQuery` | `Page<AuditLog>` (최신순) | 400, 403 |
| `GET /api/settings` | | `OperationSettings` | 403 |
| `PUT /api/settings` | `UpdateOperationSettingsRequest` | `OperationSettings` | 400, 403 |

- 다른 역할이 봐야 하는 기준 값은 기수 상세의 `criteria`(19번)와 대시보드 `GET /api/dashboard/cohorts`의 `criteria`(15번)로 준다. `/api/settings`를 열지 않는다.

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: admin(`/api/audit-logs`, `/api/settings`).

## 완료 기준

- [ ] admin·manager가 `/api/audit-logs`, `/api/settings`를 부르면 403이고, 메뉴도 보이지 않는다.
- [ ] 출결을 수정하면 `ATTENDANCE` 기록이 하나 생긴다. 400·409로 실패한 요청은 기록이 없다.
- [ ] 감사 로그 저장이 실패해도 원래 요청은 성공한다.
- [ ] 관리자 이름을 바꿔도 예전 기록의 이름은 그대로다.
- [ ] 연속 결석 기준을 3에서 2로 바꾸면 연속 결석 2일 수강생이 대시보드·기수 상세·보고서에 바로 위험 신호로 나온다.
- [ ] 설정 문서가 없어도 기본값(80·3·4)으로 동작한다. 범위를 벗어난 값은 400.

## TBD

없음(2026-12-15).
