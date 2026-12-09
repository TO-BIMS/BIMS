# 17. 데모 초기화 (24시간, 1차·후반 적용)

> 출처: 콘텐츠 기획서 9장 "24시간 초기화 기준과 기본 더미 데이터" · 개발 가이드 16장. **1차 기능**이지만 우선순위가 낮아 **프로젝트 후반**에 적용한다. 그 전에는 요청이 없으면 만들지 않는다. `pnpm seed`(개발 DB 시드)를 이 명세의 데이터 목록으로 먼저 만들어 두면 초기화 구현 때 그대로 재사용할 수 있다 [제안].

## 초기화 기준 (MUST)

- 하루 1회(예: KST 04:00 = `0 19 * * *` UTC) **시드 상태로 복원**한다. 비우고 끝내지 않는다.
- 방문자가 만든 문서는 삭제, 방문자가 지우거나 고친 시드 문서는 원래 값으로 복원.
- 시드의 날짜는 **초기화 시각(`resetAt`) 기준 상대값**으로 매번 다시 계산해 넣는다(예: `recruitEndAt = resetAt + 90일`).
- 관리자 데모 계정은 초기화 대상이 아니다. `isDemo` 계정은 역할과 관계없이 비밀번호 변경·삭제 불가(02번).
- 더미 개인정보는 가짜만: 이메일 `@example.com`, 전화번호 가상 번호, 이름은 흔한 가명.

## 방식: MongoDB Atlas Scheduled Trigger

- prod Atlas 프로젝트에 시드 보관용 DB `bims_seed`를 둔다. 문서의 날짜는 "상대값"으로 저장(예: `{ $rel: 'reset+90d' }`)하거나, Function이 생성 규칙으로 만든다 [제안: 생성 규칙 함수가 단순].
- Atlas Function이 운영 DB(`bims`)의 대상 컬렉션을 비우고 시드를 다시 넣는다.
- R2: 방문자가 올린 `board/`, `profile/`, `cms/`, `applications/` 객체 삭제 후, 공개 버킷 `seed/`의 예시 파일을 정식 경로로 다시 복사(포트폴리오 예시는 승인·불합격 시 삭제되므로 매번 공개 버킷 `seed/` → 비공개 버킷 `applications/`로 복사). 실행 방법 TBD(예: 트리거 함수가 보호된 API 호출).

## 대상 컬렉션

applications, students, invite_codes, cohort_qr(시드 토큰으로 복원), attendances, schedules, courses, cohorts, banners, cms_posts, board_posts, board_comments, inquiries, report_exports, admin_login_failures(비우기만), rateLimit(비우기만), 회원 user/session/account(데모 회원 계정 포함 시드에서 복원).

## 시드 데이터 목록 [제안 개수]

| # | 컬렉션 | 내용 | 날짜 규칙 |
| --- | --- | --- | --- |
| 1 | admin_user | SA, A, M 데모 각 1 (`isDemo: true`). 초기화 대상 아님 | - |
| 2 | user (회원) | 데모 수강생 회원 1(진행 중 기수 연동, 로그인 정보 공개), 일반 회원 1, 게시판 작성자용 10명 내외, 밴 회원 1(`status: BANNED`) | - |
| 3 | courses | 3개 (FE, BE, 1개 추가) | - |
| 4 | cohorts | 모든 기수에 `classTime`과 강사진 1~2명(`seed/instructors/` 예시 이미지). ① 모집 중: capacity 100, 포트폴리오 REQUIRED·자소서 OPTIONAL, `optionsLockedAt` 있음 ② 모집 중: 신청 없음(옵션 잠기지 않음) ③ 진행 중 ④ 모집 예정 ⑤ 종료 | ①② recruitStart = reset−14d, recruitEnd = reset+90d, start = reset+100d / ③ start = reset−28d, end = reset+120d / ④ recruitStart = reset+30d / ⑤ end = reset−30d |
| 5 | schedules | ③의 CLASS 09:00~18:00 KST를 **주말 포함 매일**(개강~종료, 언제 스캔해도 판정 결과가 나오도록), 특강·프로젝트 몇 개, 휴강 1일(`canceledAt`), 공통 일정 1~2 | ③ 기간 전체, 휴강은 reset−7d 근처 |
| 6 | applications | ①에 SUBMITTED 8건(포트폴리오 `seed/`→`applications/` 복사, 자소서 포함), ACCEPTED 2·REJECTED 2 | createdAt = reset−1~10d |
| 7 | students | ③ 20명: 인증(userId 연결) 다수, 미인증 3(유효 코드), 만료 코드 1, DROPPED(DROP_OUT) 1, DROPPED(PRE_START) 1. ⑤ COMPLETED 15명 | drop.droppedAt = reset−10d 등 |
| 8 | invite_codes | 미인증 수강생용 유효 코드 3개(외부 공개 안 함, 코드 상태 표시용), 만료 코드 1, 사용된 코드(인증 수강생들) | 유효: expiresAt = reset+30d / 만료: reset−1d |
| 9 | attendances | ③의 지난 약 4주 CLASS 일정 전부: 출석 약 85%, 지각 약 8%, 조퇴·결석·공결 섞음, 최근 2~3일 UNCONFIRMED 몇 건 | 일정 날짜 기준, checkInAt은 시작 전후 분 단위 랜덤 |
| 10 | banners | 3~4 (`seed/` 이미지) | - |
| 11 | cms_posts | NEWS: PUBLISHED 6, DRAFT 1, HIDDEN 1 / INTERVIEW: PUBLISHED 4, DRAFT 1 | publishedAt = reset−3~60d |
| 12 | board_posts / comments | 글 15 내외(작성자 다수가 기수 뱃지 보유), 댓글 다수, `authorWithdrawn` 글 1, 숨김 글 1 | createdAt = reset−1~30d |
| 13 | inquiries | 8 내외: APPLY·CURRICULUM·COST·ETC 골고루, OPEN 4·IN_PROGRESS 2·ANSWERED 2 | createdAt = reset−1~7d |
| 14 | report_exports | 2건 | reset−3d, reset−20d |

## QR 체험

QR은 시간 제한 없이 상시 표시되고(08번), 데모 기수 ③은 매일 수업이 있으므로 언제 들어와도 스캔 → 판정 → 관리자 화면 반영을 체험할 수 있다. 데모 수강생 회원의 오늘 출결은 초기화 때 비워 둔다.

## 화면

데모 안내 배너(web, qr, admin 모두 표시, 공통 컴포넌트): "개인정보 입력 금지"(1차부터), "다음 초기화까지 N시간"(초기화 적용 시점부터, 서버가 다음 초기화 시각을 응답) [제안].

## 완료 기준

- [ ] 초기화 직후 모든 시드 화면(메인, 과정 상세, 신청 목록, 수강생, 출결, CMS, 게시판, 문의)이 비어 있지 않다.
- [ ] 방문자가 만든 신청·글·문의는 사라지고, 방문자가 삭제한 시드 글은 돌아온다.
- [ ] 모집 중 기수의 마감일이 항상 초기화일 + 약 90일이다.
- [ ] 관리자 데모 계정으로 바로 로그인된다(비밀번호 그대로).

## TBD

시드 개수·문구 확정, R2 정리 실행 방법, 데모 회원 계정 로그인 정보 공개 범위.
