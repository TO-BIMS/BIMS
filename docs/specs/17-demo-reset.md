# 17. 데모 초기화 (24시간, 1차·후반 적용)

> 출처: 콘텐츠 기획서 9장 "24시간 초기화 기준과 기본 더미 데이터" · 개발 가이드 16장. **1차 기능**이지만 우선순위가 낮아 **프로젝트 후반**에 적용한다. 그 전에는 요청이 없으면 만들지 않는다. `pnpm seed`(개발 DB 시드)를 이 명세의 데이터 목록으로 먼저 만들어 두면 초기화 구현 때 그대로 재사용할 수 있다.

## 초기화 기준 (MUST)

- 하루 1회(예: KST 04:00 = `0 19 * * *` UTC) **시드 상태로 복원**한다. 비우고 끝내지 않는다.
- 방문자가 만든 문서는 삭제, 방문자가 지우거나 고친 시드 문서는 원래 값으로 복원.
- 시드의 날짜는 **초기화 시각(`resetAt`) 기준 상대값**으로 매번 다시 계산해 넣는다(예: `recruitEndAt = resetAt + 90일`).
- **데모 계정은 지우지 않고 원래 상태로 덮어쓴다**: 관리자 데모 3개와 공개 회원 데모 계정(`demo-student`, `member`)의 비밀번호 해시·이메일·이름·역할·활성 상태(`banned: false`/`status: ACTIVE`)·`isDemo`를 시드 값으로 재설정한다. 고정 `_id` 기준이라 같은 문서가 갱신된다.
- **회원 데모 계정도 덮어쓴다**: `demo-student`·`member`(그리고 나머지 시드 회원)는 닉네임(`name`)·프로필 이미지(`image`, 시드 값 없음)·`status: ACTIVE`·`ban` 해제·`isDemo`·비밀번호 해시를 시드 값으로 되돌린다. 방문자가 바꾼 닉네임·이미지, 데모 관리자가 건 차단이 모두 풀린다. 구현은 시드 회원 문서를 계정·세션째 지우고 같은 `_id`로 다시 넣는다(세션도 끊긴다).
- **방문자가 가입한 회원도 모두 지운다**(2026-12-18 PM 결정): 초기화는 회원 `user`·`session`·`account`를 전부 지우고 시드 회원을 다시 넣는다(개인정보처리방침의 "모든 정보는 24시간마다 초기화될 때 삭제"와 맞춤. 시드 회원과 같은 닉네임을 쓰는 방문자가 있어도 실패하지 않음). `pnpm seed`는 지금처럼 시드 회원만 바꾼다(dev의 팀원 계정 유지).
- **방문자가 만든 관리자 계정**(`isDemo`가 아닌 `admin_user`)은 `admin_account`·`admin_session`과 함께 삭제한다.
- `isDemo` 계정은 평소에도 비밀번호·이메일 변경·삭제가 막혀 있다(02번 "데모 계정 보호"). 덮어쓰기는 막히지 않은 경로로 바뀐 값까지 되돌리기 위한 것이다.
- 공개 회원 계정의 비밀번호는 비밀값이 아니라 시드 코드에 상수로 둔다. 접속 정보는 관리자 계정과 함께 이력서와 포트폴리오로 안내하고, 홍보 사이트에는 적지 않는다(2026-12-27 PM 결정). 관리자 데모 계정 3개(super_admin·admin·manager)의 비밀번호는 **이력서와 포트폴리오로만 안내**하고 코드, 기획 문서, 홍보 사이트에 적지 않는다 (2026-12-27 PM 결정). prod에도 비공개 super_admin은 두지 않는다.
- 더미 개인정보는 가짜만: 이메일 `@example.com`, 전화번호 가상 번호, 이름은 흔한 가명.

## 대상 컬렉션

applications, students, invite_codes, assignments, assignment_submissions, team_projects, audit_logs, operation_settings(기본값으로 복원, 역할별 권한 포함), cohort_qr(시드 토큰으로 복원), attendances, schedules, courses, cohorts, banners, cms_posts, board_posts, board_comments, board_reports, inquiries, report_exports, admin_login_failures(비우기만), public_form_rate_limits(비우기만), email_verifications(비우기만), rateLimit(비우기만), 회원 user/session/account(데모 회원 계정 포함 시드에서 복원), admin_user/admin_account/admin_session(데모 3개는 덮어쓰기, 나머지 삭제).

컬렉션은 drop하지 않고 문서만 지운다. 인덱스(특히 Better Auth `user`의 닉네임 unique 인덱스, 01번 "인덱스 요약")가 그대로 남아야 한다.

초기화는 시드 대상 컬렉션과 `admin_login_failures`·`public_form_rate_limits`·`email_verifications`의 인덱스를 코드(Mongoose 스키마)와 똑같이 맞춘다(`syncIndexes`, #205). **운영 Atlas에서 이 컬렉션에 직접 추가한 인덱스는 초기화 때 지워지므로** 필요한 인덱스는 코드에 넣는다. Better Auth 컬렉션(`user` 등)의 인덱스는 지우지 않는다.

대상이 아닌 컬렉션: `job_locks`(실행 잠금, 01번)와 `email_daily_counts`. `email_daily_counts`는 **비우지 않는다**. 초기화 뒤에도 그날 보낸 메일 수를 이어서 세야 Resend 하루 100통(계정 공용)을 넘지 않는다. 지난 날짜 문서는 TTL(7일)로 저절로 지워진다(2026-12-13 확정).

## 시드 데이터 목록 [제안 개수]

| # | 컬렉션 | 내용 | 날짜 규칙 |
| --- | --- | --- | --- |
| 1 | admin_user | SA(`super_admin@example.com`), A, M 데모 각 1 (`isDemo: true`). 비밀번호는 이력서와 포트폴리오로만 안내. 초기화 때 덮어쓰기 | - |
| 2 | user (회원) | 데모 수강생 회원 1(진행 중 기수의 수강생, 로그인 정보 공개, `isDemo: true`), 일반 회원 1(로그인 정보 공개, `isDemo: true`), 게시판 작성자용 13명, 차단 회원 1(`status: BANNED`) | - |
| 3 | courses | 3개 (FE, BE, 1개 추가). 과정마다 썸네일(`seed/courses/` 예시 이미지) (2026-12-20 PM 결정) | - |
| 4 | cohorts | 모든 기수에 `classTime`과 강사진 1~2명(`seed/instructors/` 예시 이미지. 비율이 달라 강사 1명인 기수는 16:9 이미지 `seed/instructors/single-<번호>.webp`, 2명인 기수는 3:4 이미지 `seed/instructors/<번호>.webp`, 2026-12-21), 담당 클래스 매니저(데모 manager)·담당 관리자(데모 admin) 각 1명(2026-12-15). ① 모집 중: capacity 100, 포트폴리오 REQUIRED·자소서 OPTIONAL, `optionsLockedAt` 있음 ② 모집 중: 신청 없음(옵션 잠기지 않음) ③ 진행 중 ④ 모집 예정 ⑤ 종료 ⑥ BE 8기 진행 중 ⑦ AI 2기 진행 중(2026-12-16) | ①② recruitStart = reset−14d, recruitEnd = reset+90d, start = reset+100d / ③ start = reset−28d, end = reset+120d / ④ recruitStart = reset+30d / ⑤ end = reset−30d / ⑥⑦은 아래 "시드 구현 메모" |
| 5 | schedules | ③의 CLASS 09:00~18:00 KST를 **주말 포함 매일**(개강~종료, 언제 스캔해도 판정 결과가 나오도록), 행사·프로젝트 몇 개, 휴강 1일(`canceledAt`), 전체 일정 몇 개, 관리자 연차 1(`LEAVE`). **이번 주에 주요 일정이 3개 이상** 보이게 배치(2026-12-15). **⑤·⑥·⑦의 CLASS는 월~금 개강~종료**(2026-12-15·16 PM 결정). ⑤·⑥·⑦은 공휴일의 CLASS를 휴강(`canceledAt`)으로 넣고 출결 기록을 만들지 않는다. **③은 예외로 공휴일에도 휴강을 넣지 않는다**(언제 스캔해도 판정 결과가 나와야 하므로. 04번 "공휴일", 2026-12-16 PM 결정) | ③·⑤ 기간 전체, 휴강은 reset−7d 근처 |
| 6 | applications | ①에 SUBMITTED 5건·REVIEWING 3건(2026-12-15, 포트폴리오 예시 PDF·자소서 포함), ACCEPTED(확정 대기) 3·CONFIRMED(수강 확정) 2·CANCELED(합격 취소, 연락 없음) 1·REJECTED 2. ③에 초대가 만료된 ACCEPTED 1건(2026-12-26). ③·⑤·⑥·⑦에도 REJECTED 5건씩(지원 내역용, 2026-12-15·16) | createdAt = reset−1~10d |
| 7 | students | 모두 수강을 확정한 사람이라 전화번호·성별이 있다(2026-12-26). ① 2명. ③ 20명: 재적 18(회원 연결), DROPPED(DROP_OUT) 1, DROPPED(PRE_START) 1. ③ 중 2명에게 관리자 메모 1건씩(2026-12-16): "노트북 고장으로 대여 장비 사용 중", "다음 주 중 진로 면담 예정". ⑤ COMPLETED 15명. ⑥·⑦ 12명씩: 회원 연결 10, 계정 연결이 끊긴 재적 1(`userId: null`, 다시 연결 체험용), DROPPED(DROP_OUT) 1(2026-12-16·26) | drop.droppedAt = reset−10d 등 |
| 8 | invite_codes | 모두 `applicationId`에 붙인다(2026-12-26). 확정 대기 신청용 유효 코드 3개(①)와 만료 코드 1개(③), 합격 취소 신청의 무효 코드 1개(①), 수강생의 사용된 코드(①·③·⑥·⑦). 외부 공개 안 함 | 유효: 승인 시각 + 30d / 만료: reset−1d 이전 |
| 9 | attendances | ③의 지난 약 4주 CLASS 일정 전부: 출석 약 85%, 지각 약 8%, 조퇴·결석·공결 섞음, 최근 2~3일 UNCONFIRMED 몇 건. ⑤는 교육 기간 전체를 같은 비율로(UNCONFIRMED 없음, 2026-12-15). ⑥·⑦은 개강일부터 어제까지, 출석 약 95%·지각 약 2%(수업일이 많아 같은 비율이면 전원이 누적 지각 4회를 넘는다, 2026-12-16) | 일정 날짜 기준, checkInAt은 시작 전후 분 단위 랜덤 |
| 10 | banners | 4 (`seed/` 이미지, 문구는 `seed-texts.md` 5절, 2026-12-16) | - |
| 11 | cms_posts | NEWS: PUBLISHED 10, DRAFT 1, HIDDEN 1(`hiddenAt`도 넣는다, 2026-12-21) / INTERVIEW: PUBLISHED 10, DRAFT 1(목록이 페이지당 8개라 2쪽이 되도록, 2026-12-17 PM 결정). **인터뷰는 모두 `cohortId`**(게시 10개는 ⑤ FE 15 4개·⑥ BE 8 3개·⑦ AI 2 2개·③ FE 16 1개로 섞고 임시저장은 ⑤. 글마다의 기수와 주인공은 `seed-texts.md` 4절, 2026-12-23 PM 결정) | publishedAt = 뉴스 reset−3~102d(9일 간격), 인터뷰 reset−3~23d(2일 간격. ⑤ 주인공은 수료한 reset−30d 뒤, 나머지는 첫 팀 프로젝트가 끝난 뒤에 게시되도록, 2026-12-17·23). **`createdAt`은 publishedAt과 같게** |
| 12 | board_posts / comments / reports | 글 15 내외(작성자 다수가 기수 뱃지 보유), 댓글 다수, `authorWithdrawn` 글 1, 숨김 글 1. 신고 4건: 대기 2(글 1·댓글 1), 승인 1(숨김 글), 반려 1(2026-12-16, 사유 원문은 `seed-texts.md` 2절 끝) | createdAt = reset−1~30d. 신고는 reset−2d, 처리 시각은 그 뒤(숨김 글의 숨김 시각 reset−1d 09:00보다 앞서게, #164) |
| 13 | inquiries | 8 내외: APPLY·CURRICULUM·COST·ETC 골고루, OPEN 4·IN_PROGRESS 2·ANSWERED 2 | createdAt = reset−1~7d |
| 14 | report_exports | 2건 | reset−3d, reset−20d |
| 15 | assignments / assignment_submissions | ③·⑤·⑥·⑦에 3차까지(③·⑦은 1·2차 마감 지남·3차 진행 중, ⑤·⑥은 모두 마감). 대부분 제출, 미제출 몇 건, 제출 2~3건에는 예시 PDF (2026-12-15·16) | ③ dueAt = reset−14d, −4d, +7d / ⑤ reset−170d, −110d, −50d / ⑥ −110d, −60d, −12d / ⑦ −70d, −20d, +10d |
| 16 | team_projects | ③에 1차(끝남)·2차(진행 중), ⑤에 1·2차(모두 끝남), ⑥에 1차(끝남)·2차(진행 중), ⑦에 1차(끝남)·2차(예정), 차수마다 3~5팀, 역할·저장소·주제·메모 예시 (2026-12-15) | 1차 reset−18d~−8d, 2차 reset−3d~+18d / ⑤ −150d~−120d, −70d~−35d / ⑥ −90d~−60d, −25d~+20d / ⑦ −50d~−25d, +5d~+45d |
| 17 | audit_logs | 8건 내외(신청 합격, 출결 수정, 계정 생성 등 역할 골고루) (2026-12-15) | createdAt = reset−0~3d |
| 18 | operation_settings | 기본값 1건(80·3·4) (2026-12-15) | - |

## 시드 구현 메모 (`pnpm seed`, PR #10 기준)

- **계정 상수**: 데모 계정 아이디와 회원 비밀번호는 팀 공용 코드 상수 `packages/db/src/seed/data/accounts.ts`에 있다. 관리자 비밀번호는 환경 변수에서 읽는다 (2026-12-27 PM 결정).
  - 관리자: `super_admin@example.com`은 `SEED_SUPER_ADMIN_PASSWORD`, `demo-admin@example.com`·`demo-manager@example.com`은 `SEED_ADMIN_PASSWORD`(같은 비밀번호)
  - MUST: 두 값은 02번 "관리자 비밀번호 규칙"을 지켜야 한다. 하나라도 없거나 규칙에 맞지 않으면 `pnpm seed`와 초기화 모두 **DB를 지우기 전에** 멈춘다. 오류에는 환경 변수 이름만 적고 값은 적지 않는다. 코드에 기본값을 두지 않는다.
  - 저장소 기록에 남은 예전 비밀번호는 다시 쓰지 않는다. 운영과 개발은 같은 값을 써도 된다(2026-12-27 PM 결정).
  - 회원: `demo-student`(FE 16기 수강생), `member`(일반), `author01`~`author13` @example.com, 비밀번호 1종
  - `banned`(차단, 비공개 `isDemo: false`)는 **시드·초기화를 실행할 때마다 무작위 비밀번호**(`crypto.randomBytes`)를 넣는다. 아무도 로그인할 수 없게 하고 저장소에 비밀번호를 남기지 않기 위해서다(2026-12-14 PM 결정). 차단 화면은 데모 관리자가 `member`를 차단해서 확인한다(10번).
- **고정 `_id`**: 문서 `_id`는 라벨 기반 고정값(`seedId`)이라 몇 번 실행해도 중복이 생기지 않는다. 관리자 데모 3개는 `_id` 기준 덮어쓰기(세션 유지), 그 외 `admin_user`는 삭제.
- **초대 코드·QR 토큰은 실행마다 `crypto.randomBytes`로 새로 만든다**(코드만 보고 유효한 값을 계산할 수 없게). 시드·초기화 후에는 출력해 둔 QR과 적어 둔 초대 코드가 바뀐다.
- **개수가 표와 다른 점**
  - 수강생마다 `applicationId`가 필요해 ③·⑤·⑥·⑦ 기수 수강 확정 신청 59건과 불합격 20건, 만료된 확정 대기 1건(③)을 추가했다 → 신청 총 96건(①은 표대로 16건, 2026-12-26).
  - 수강생과 연결할 회원으로 게시판 작성자 13명에 더해 ⑥·⑦ 수강생 회원 20명(`be-student01`~`10`, `ai-student01`~`10`)과 ③·① 수강생 회원 6명(`student01`~`06`, ③ 4명·① 2명, 2026-12-26)을 넣는다 → 회원 총 42명.
  - 초대 코드는 ⑤ 종료 기수 수강생에게는 만들지 않는다.
- **날짜 보충**(표에 없던 값): ③ 모집 reset−90d~−40d / ①② 종료 reset+280d / ④ 모집 마감 reset+120d·개강 +130d·종료 +310d / ⑤ 개강 reset−210d.
- **⑤ 종료 기수에도 수업 일정과 출결을 넣는다**(2026-12-15 PM 결정. 12-11의 "넣지 않는다"를 바꿈). 종료 기수의 기수 상세, 월별 출석률 그래프, 출결 보고서를 데모에서 볼 수 있게 하기 위해서다. 출결이 약 2,000건 늘어난다.
- **⑥ BE 8기·⑦ AI 2기(진행 중)**(2026-12-16 PM 결정): 대시보드의 금일 출결 요약과 기수 카드가 여러 과정의 진행 중 기수로 채워지게 한다. ⑥ 정원 20·모집 reset−220d~−160d·교육 reset−150d~+30d, ⑦ 정원 15·모집 reset−170d~−110d·교육 reset−100d~+80d. ⑦은 신청이 정원보다 많아 접수율이 100%를 넘는 예(17/15, 113%)다.
- **R2 파일**: 포트폴리오 `applications/seed-portfolio-N.pdf` 8개와 과제 `assignments/seed-assignment-N.pdf` 3개는 `pnpm seed`가 예시 PDF를 만들어 dev 비공개 버킷에 올린다(`seedFiles`, `packages/storage/src/seed/run.ts`, 2026-12-16). 배너·강사·과정·뉴스·인터뷰 이미지는 `seed/...` 키만 넣고 `pnpm seed`가 파일을 올리지 않는다. 파일은 dev 공개 버킷에 직접 올려 두었다(2026-12-23). 운영 공개 버킷에도 같은 키로 41장을 올렸다(2026-12-27).
- **문구**: 시드 문구는 `packages/db/src/seed/data/texts.ts` 한 파일에 모았다. 문구가 확정되면 이 파일만 고친다. **배너 문구, 게시판 글 본문·댓글과 뉴스·인터뷰 본문은 `docs/planning/seed-texts.md` 원문을 문장을 바꾸지 않고 옮긴다**(HTML로 옮기는 규칙도 그 문서 1장, 2026-12-16 PM 결정).
- **재사용**: `buildSeed(resetAt)`는 DB에 접근하지 않는 순수 함수라 초기화 때 재사용할 수 있다. 실행은 **Vercel Cron**으로 한다(아래 "실행 방식").

## QR 체험

QR은 시간 제한 없이 상시 표시되고(08번), 데모 기수 ③은 매일 수업이 있으므로 언제 들어와도 스캔 → 판정 → 관리자 화면 반영을 체험할 수 있다. 데모 수강생 회원의 오늘 출결은 초기화 때 비워 둔다.

## 화면

데모 안내 배너(web, qr, admin 모두 표시, 공통 컴포넌트): "프로젝트 소개 보기" 링크와 "데모 사이트입니다. 다음 초기화까지 약 N시간"(2026-12-23 PM 결정. "개인정보 입력 금지"를 뺐다). 링크는 `https://about.bims.kr`을 새 탭으로 열고, 파란 굵은 글씨에 밑줄을 넣는다. PC는 한 줄, 모바일은 링크와 나머지 문구를 두 줄로 두어 배너 높이(PC 38, 모바일 52)를 유지한다. 문구는 항상 보이고 켜고 끄는 값은 두지 않는다(2026-12-18 PM 결정). 홍보 사이트의 랜딩을 완성하기 전에는 링크가 준비 중 화면("프로젝트 소개 페이지를 준비하고 있습니다.")으로 열린다(2026-12-27 PM 결정). N은 다음 04:00까지 남은 시간을 올림한 값이다(실제 실행은 04:00~04:59 사이라 "약"을 붙인다). API를 두지 않고 순수 함수 `getNextDemoResetAt(now)`(`@repo/db/constants`, 매일 04:00 KST = cron `0 19 * * *` UTC)로 계산한다. 이 함수와 배너 문구는 데모 초기화 자동화(이 문서 "초기화 작업") 작업에 포함해 함께 만든다.

## 완료 기준

구현은 #205·#206에서 끝났다. 실제 초기화가 필요한 항목은 납품 때 운영에서 처음 실행한 뒤 확인한다(아래 "실행 방식").

- [ ] `CRON_SECRET`이 없거나 틀린 요청, 운영이 아닌 환경의 요청은 거부되고 데이터가 그대로다.
- [ ] 초기화를 연달아 두 번 실행해도 결과가 같고, 5분 안에 끝난다.
- [ ] 초기화 직후 모든 시드 화면(메인, 과정 상세, 신청 목록, 수강생, 출결, CMS, 게시판, 문의)이 비어 있지 않다.
- [ ] 시드 게시판·뉴스·인터뷰의 본문과 댓글이 `seed-texts.md` 원문과 같고, "본문 예시입니다" 같은 자리 표시 문구가 없다.
- [ ] 방문자가 만든 신청·글·문의는 사라지고, 방문자가 삭제한 시드 글은 돌아온다.
- [ ] 모집 중 기수의 마감일이 항상 초기화일 + 약 90일이다.
- [ ] 관리자 데모 계정으로 바로 로그인된다(비밀번호는 환경 변수 값).
- [ ] 관리자 비밀번호 환경 변수가 없으면 `pnpm seed`와 초기화가 아무것도 지우지 않고 실패한다(2026-12-27).
- [ ] 데모 회원 계정의 닉네임·프로필 이미지·차단 상태·비밀번호가 초기화 후 시드 값으로 돌아온다.
- [ ] 방문자가 바꾼 운영 설정은 기본값으로 돌아오고, 방문자의 감사 로그는 사라진다.
- [ ] 방문자가 만든 관리자 계정은 초기화 후 사라지고, 데모 계정의 이메일·역할·활성 상태·비밀번호는 시드 값으로 돌아온다.

## 실행 방식 (2026-12-18 PM 결정, GitHub Actions에서 Vercel Cron으로 변경)

- 바꾼 이유: 공개 저장소의 GitHub 예약 실행은 60일 동안 활동이 없으면 꺼지고, 기본 브랜치에서만 돌며, `production` Environment의 PM 승인을 매번 기다린다. `.github/workflows/demo-reset.yml`은 만들지 않는다.
- `apps/admin/vercel.json`의 `crons`에 `{ "path": "/api/cron/demo-reset", "schedule": "0 19 * * *" }`(UTC, KST 04:00)를 넣는다. 예약은 **운영 배포에서만** 돈다. 무료 요금제(Hobby)는 하루 1회까지이고, **04:00~04:59 사이**에 실행된다.
- `GET /api/cron/demo-reset`(admin 앱)

  | 조건 | 응답 |
  | --- | --- |
  | `CRON_SECRET`이 없거나 `Authorization: Bearer <CRON_SECRET>`와 다름 | 401 `UNAUTHENTICATED` (아무것도 바꾸지 않음) |
  | 운영 환경이 아님(`VERCEL_ENV !== 'production'`) | 403 `FORBIDDEN` (아무것도 바꾸지 않음) |
  | 이미 실행 중 | 409 `CONFLICT` "초기화가 이미 실행 중입니다." |
  | 관리자 비밀번호 환경 변수가 없거나 규칙에 맞지 않음 | 500 (DB와 파일을 바꾸지 않고 Sentry에 남김, 2026-12-27) |
  | 성공 | 200 `{ ok: true }`(`okSchema`) |

- 하는 일(한 번의 요청에서 차례로): `buildSeed(resetAt)` 결과로 운영 DB를 다시 깔고, 데모 계정을 원래 상태로 덮어쓰고, R2 방문자 업로드를 지운 뒤 예시 PDF를 다시 올린다.
- R2: 방문자가 올린 `board/`, `profile/`, `cms/`, `applications/` 객체를 지운 뒤, 예시 PDF(`seedFiles`)를 비공개 버킷에 다시 올린다(포트폴리오 예시는 승인·불합격 때 지워지므로 매번 올린다).
- **5분 안에 끝나야 한다**(무료 요금제의 함수 실행 한도 300초. `maxDuration = 300`을 코드에 적는다). 300초를 넘겨 강제로 끊기면 Sentry가 아니라 Vercel 로그에 504로만 남는다.
- Vercel은 실패해도 다시 실행하지 않고, 드물게 같은 예약을 두 번 부르거나 빠뜨릴 수 있다. 그래서 **다시 실행하면 언제나 정상 상태로 돌아와야 하고**, 두 번 불려도 겹쳐 실행되지 않아야 한다(2026-12-18 PM 결정).
  - 잠금: `job_locks`(01번)에 만료 시각(시작 + 6분)이 있는 잠금을 잡고, 끝나면 성공·실패와 관계없이 푼다. 강제로 끊겨도 만료 뒤에는 다시 실행할 수 있다.
  - 재시도: 실행 중에 방문자가 만든 문서와 부딪혀 DB 채우기가 실패하면 같은 요청에서 **한 번만** 다시 한다. 또 실패하면 500이다.
  - 순서는 DB, R2다. R2가 실패하면 DB는 복원된 채로 500이다.
- 실패하면 500으로 응답하고 Sentry에 남긴다(Discord 알림은 두지 않는다).
- **자동 초기화는 납품할 때 켠다.** 개발 환경(dev)에는 필요 없다. `CRON_SECRET`을 등록하기 전에는 예약이 불러도 401로 끝난다. 납품 때 PM이 할 일:
  1. 운영 R2 키로 파일 목록 조회와 삭제가 되는지 확인한다(방문자 파일을 찾아 지우는 데 필요).
  2. Vercel의 admin 프로젝트 환경 변수(Production)에 `CRON_SECRET`을 등록한다(16자 이상 무작위 값). Vercel이 예약 요청에 이 값을 붙이므로 GitHub Environment가 아니라 **Vercel에 넣는 예외**다.
  3. GitHub production Environment의 secret에 `SEED_SUPER_ADMIN_PASSWORD`와 `SEED_ADMIN_PASSWORD`가 있는지 확인한다(2026-12-27).
  4. 운영에 배포한다(등록한 값은 새 배포부터 쓰인다). 배너가 있는 web·qr도 이때 함께 나가므로 **배포 전에 2번과 3번을 끝낸다**.
  5. Vercel의 Cron Jobs 화면에 예약이 보이는지 확인하고, 한 번 실행해 결과와 걸린 시간을 확인한다.
- Atlas Scheduled Trigger와 `bims_seed` DB는 쓰지 않는다. 시드 정의는 `buildSeed` 하나뿐이다.

## TBD

없음(2026-12-18 확정). 시드 개수·문구는 현재 시드(PR #10) 값으로 확정하고, 문구는 `packages/db/src/seed/data/texts.ts`에서 고친다.
