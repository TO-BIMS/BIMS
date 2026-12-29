# 10. 커뮤니티 · 마이페이지 · 차단 · 탈퇴

> 출처: 콘텐츠 기획서 5.6, 6.1(게시판 관리), 9장. 데이터: 01번 `board_posts`, `board_comments`, `board_reports`, `user`, `students`.

## 범위

- 1차: 게시글·댓글 CRUD(읽기 공개, 쓰기 회원), 기수 뱃지, 관리자 숨김·삭제, 차단·해제, 마이페이지(프로필 이미지, 닉네임, 뱃지, 로그아웃. 로그아웃 버튼은 헤더가 아니라 마이페이지에만 둔다 (2026-12-20 PM 결정)), 회원 탈퇴, **글·댓글 신고와 관리자 처리**(2차에서 1차로 옮김, 2026-12-16 PM 결정)
- 제외: 차단 해제 요청 창구(이메일·Discord 안내만)

## 기수 뱃지

- **부여 대상 (MUST, 2026-12-11 확정)**: 초대 링크에서 수강을 확정한 **수강생에게만** 준다. 아래 셋 중 하나라도 해당하면 뱃지 목록은 `[]`이고, 화면에 뱃지 UI(빈 칸·"기수 없음" 안내 포함)를 그리지 않는다.
  - 연결된 수강생이 없는 회원(실제 수강생이 아닌 회원)
  - 차단 중인 회원(`status: BANNED`이고 차단 기간이 남음). 차단이 풀리거나 만료되면 다시 보인다
  - 탈퇴한 회원
- 조회 시 계산: 위에 해당하지 않으면 회원 `userId`와 연결된 `students` 중 `status != DROPPED`인 기수의 뱃지 문구 목록(예: "FE 16", 기수 시작일 오름차순).
- 계산은 한 함수 `getMemberBadges`로만 한다. 글·댓글 작성자, `GET /api/me`, 관리자 화면이 모두 이 함수를 쓴다. user 문서 목록을 받아 `Map<userId, string[]>`를 돌려준다. 위치와 회원 조회 헬퍼(`memberUsers`·`findMemberUsers`·`toObjectId`)는 `packages/db/src/services/members/`.
- 차단 판정은 `isBannedMember(user, now)`(`@repo/db/constants`, `member-ban.ts`) 하나로 한다. 만료된 차단은 ACTIVE로 본다. 차단 중인 회원도 `GET·PATCH /api/me`와 탈퇴는 할 수 있다(권한 "회원").
- **표기 (MUST)**: 프로젝트의 모든 기수 뱃지는 영문과 숫자만 쓴다. `"<과정 code> <기수 number>"`(예: "FE 16")이고 "기"를 붙이지 않는다 (2026-12-26 PM 결정). 기수 이름(`cohorts.name`)은 관리자가 직접 쓰는 값이라 뱃지에 쓰거나 잘라서 만들지 않는다. 문구는 09번의 `getCohortBadges` 한 곳에서 만들고 `getMemberBadges`도 이 함수를 쓴다. 제목·문장·표의 글자·선택 상자에 쓰는 기수 이름("FE 16기")은 뱃지가 아니므로 그대로 둔다. 시안의 뱃지에 "기"가 있어도 이 규칙을 따른다.
- 저장하지 않는다. 목록 조회 시 N+1을 피하도록 작성자 id를 모아 한 번에 조회.

## 작성자 표시

| 상태 | 표시 |
| --- | --- |
| 정상, 수강생 | 닉네임 + 기수 뱃지 |
| 정상, 수강생 아님 | 닉네임만 (뱃지 없음) |
| 차단 중 | 닉네임만 (뱃지 없음). 차단 상태는 따로 표시하지 않는다 |
| 탈퇴 (`authorWithdrawn`) | "탈퇴한 사용자", 뱃지 없음 (글·댓글 모두) |

- 프로필 원(글 상세·댓글): 이미지가 있으면 이미지, 없으면 닉네임 첫 글자, 탈퇴한 사용자는 "?". 글 목록에는 프로필 원을 두지 않는다. 회원이 이미지를 바꾸거나 지우면 게시글·댓글도 다시 불러온다(2026-12-22 PM 결정, #327).
- MUST: 뱃지는 **기수 뱃지 한 종류뿐**이다(2026-12-11 확정). "회원"·"정지"·"탈퇴" 같은 다른 태그는 만들지 않는다. 차단 여부를 알리는 표시(태그·취소선 등)는 두지 않는다(작성자 정보에 차단 상태를 담지 않는다). 차단 중에는 뱃지만 사라진다.

## 차단

- `user.status = BANNED`, `ban { reason, bannedBy, bannedAt, expiresAt? }`.
- MUST: `isDemo` 회원도 차단·해제할 수 있다(데모 계정 보호 대상이 아니다). 차단 화면 체험 흐름: 데모 관리자가 `member@example.com`을 차단한 뒤 그 계정으로 로그인해 확인한다. 차단 상태는 다음 초기화 때 풀린다(17번).
- `banned@example.com`은 비공개 시드 계정(`isDemo: false`)이다. 관리자 회원 목록의 차단 상태 표시용이다. 비밀번호는 시드마다 무작위라 로그인할 수 없다(17번, 2026-12-14).
- 차단된 회원: 글·댓글 작성·수정 403, 읽기와 로그인은 가능, 화면 상단 안내 배너: "커뮤니티 이용이 제한된 계정입니다. 글과 댓글을 작성할 수 없습니다. 문의는 이메일 또는 Discord로 해 주세요." `expiresAt`이 있으면 `YYYY-MM-DD`(KST)까지로 표시. 만료일이 없으면 "해제 시까지".
- `expiresAt`이 지나면 서버가 요청 시 ACTIVE로 간주(조회 시 계산, 확정).

## 게시판 규칙 (확정 2026-12-10)

- 카테고리 없음. 목록은 최신순(`createdAt` desc). 조회수·좋아요 없음.
- 길이: 제목 1~100자(앞뒤 공백 제거 후), 본문은 텍스트 기준 1~2,000자(HTML 태그 제외, 2026-12-18 PM 결정, 1만 자에서 줄임), 댓글 1~500자. 화면과 서버가 같은 Zod 스키마(`apps/web/src/lib/schema/board/`의 `post-schemas.ts`·`comment-schemas.ts`·`post-form-schemas.ts`, 00번 "API 스키마")를 쓴다. 본문 글자 수(태그 제외)는 `@repo/utils`의 `getHtmlTextLength` 하나로 센다(web·admin 공용, 2026-12-13).
- 대댓글 없음. 댓글은 작성순(`createdAt` asc).
- **댓글 수** (2026-12-11 확정): 목록의 각 글 제목 옆과 상세의 댓글 영역 제목에 댓글 수를 보여 준다(예: 목록 `글 제목 [3]`, 상세 `댓글 3`). 0개면 목록에는 표시하지 않고, 상세에는 `댓글 0`으로 보여 준다.
  - 사용자 화면의 댓글 수는 **숨김·삭제된 댓글을 뺀** 수다. 상세에 보이는 댓글 개수와 항상 같아야 한다.
  - DB에 저장하지 않고 조회할 때 계산한다(`board_comments`를 `postId`별로 집계, 숨김·삭제 제외). 목록은 한 페이지 10개 글의 `postId`로 한 번에 집계한다(글마다 따로 조회하지 않는다).
- 이미지: 글당 최대 5장(`imageKeys.length <= 5`), 장당 5MB, jpg·png·webp·gif. 업로드 발급(12번 `POST /api/uploads/member`)과 글 저장(`POST·PATCH /api/board/posts`) 양쪽에서 검사한다. 본문 이미지 수는 `@repo/utils`의 `countHtmlImages`로 센다(web·admin 공용, 2026-12-13). 한도를 넘으면 400 `VALIDATION_ERROR`, 화면 문구 "이미지는 5장까지 첨부할 수 있습니다" / "5MB 이하 이미지만 올릴 수 있습니다".
- 상수: `BOARD_IMAGE_MAX = 5`는 web만 쓰므로 `apps/web/src/lib/constants/`. 장당 용량·형식·오류 문구는 업로드 서버(`@repo/storage`)와 같이 쓰므로 `@repo/db/constants`의 `MEMBER_IMAGE_*`를 쓴다(00번 공용 상수, 2026-12-13). web의 `BOARD_IMAGE_*` 이름은 값을 이 상수에서 가져온다.
- HTML 정리(sanitize): 서버 저장 때와 화면 표시 때 모두 한다. 짝이 맞지 않는 글자는 sanitize 전에 바꾼다(09번, 2026-12-29 PM 결정). **`class` 속성은 `<span class="deleted-image">`(12번 삭제 이미지 안내)만 남기고 나머지는 모두 지운다**(2026-12-13 확정, `apps/web/src/lib/utils/html/sanitize-post-html.ts`).
- 에디터: Tiptap. 게시판은 굵게·기울임·목록(번호·글머리)·링크·이미지 + **글꼴·글자 크기(10~72px)·글자 색·배경색·정렬**을 연다(2026-12-13 확정). 에디터 컴포넌트는 web·admin 공용이라 `packages/ui`에 두고, 기능 범위는 props로 정한다(CMS는 09번).
- MUST: **에디터에서 적용한 서식은 모두 읽기 화면에 그대로 보여야 한다.** 서식은 태그(`strong`, `em`, `ul`, `ol`, `li`, `a`)와 인라인 `style`(글꼴·크기·색·배경색·정렬)로 저장된다. sanitize는 이 태그와 `style`을 남기되, `style` 값은 **에디터 선택지(`packages/ui`의 `rich-text-style-options`)에 있는 값만** 남긴다(이전 팔레트 색 예외 없음. `LEGACY_COLORS`는 2026-12-13 삭제)(`url()` 같은 위험한 값 차단). 서버 저장과 화면 표시가 같은 허용 목록을 쓴다.
- 에디터에 서식을 새로 추가하면, sanitize 허용 태그·`style` 목록을 **같은 PR에서 함께** 고친다. 둘 중 하나만 바꾸면 작성 화면과 읽기 화면이 달라진다.

## 신고 (2026-12-16 PM 결정)

- 활성 회원은 **남의 글과 댓글**을 신고할 수 있다. 글 상세(WEB-08)의 글과 댓글마다 "신고" 버튼을 둔다. 내 글·댓글에는 버튼이 없다. 비로그인 사용자가 누르면 로그인 화면으로 보냈다가 돌아온다. 차단 중인 회원은 신고할 수 없다(글·댓글 쓰기와 같은 403 `BANNED`).
- "신고" → 모달에서 사유를 적는다: 필수, 1~300자(앞뒤 공백 제거), 글자 수 "0/300". 사유 종류는 고르지 않는다. 성공하면 "신고가 접수되었습니다."를 보여 준다. 접수하기 전에 모달을 닫아도 적던 사유는 글·댓글마다 남는다(FE 가이드 3.7 "작성하던 내용 보존", 2026-12-25 PM 결정).
- 같은 회원은 같은 글·댓글을 **한 번만** 신고할 수 있다(처리된 뒤에도). 두 번째는 409.
- 신고해도 관리자가 승인하기 전까지 글·댓글은 그대로 보인다. 신고 수나 신고한 사람은 사용자 화면에 보이지 않는다.
- 관리자는 게시판 관리(ADM-16)의 **"신고" 탭**에서 대상 글·댓글, 작성자, 신고한 회원, 신고 시각, 상태를 보고, 신고 검토 페이지에서 신고 사유까지 확인한 뒤 **승인** 또는 **반려**한다. 전체 관리자(manager 포함). 탭은 주소 쿼리 `?tab=posts|comments|reports`(기본 `posts`)로 연다. 대기 중인 신고는 대시보드 "처리 대기"의 "게시판 신고" 항목(15번)에 건수로 보이고, 누르면 `/cms/board?tab=reports`로 이동한다(2026-12-16 PM 결정).
- 게시판 관리(ADM-16)의 삭제 확인창: 게시글 "게시글을 삭제하시겠습니까? 삭제한 게시글은 되돌릴 수 없습니다." 댓글 "댓글을 삭제하시겠습니까? 삭제한 댓글은 되돌릴 수 없습니다." (2026-12-21 PM 결정)

| 처리 | 결과 |
| --- | --- |
| 승인 | 상태 `APPROVED`, 대상 글·댓글을 **숨김** 처리(이미 숨김·삭제면 상태만 바꿈). 같은 대상의 대기 중인 다른 신고도 함께 승인된다 |
| 반려 | 그 신고만 `REJECTED`. 글·댓글은 그대로 |

- 신고 검토 페이지는 아래 "게시판 관리 화면"을 따른다.
- 처리한 신고는 다시 바꿀 수 없다(409). 잘못 승인했으면 게시글·댓글 탭에서 숨김을 해제한다(신고 상태는 그대로). 삭제와 회원 차단은 승인과 별개로 관리자가 직접 한다.
- 신고한 회원에게 결과를 알리지 않는다(메일·알림 없음).
- 신고한 회원이 탈퇴하면 `reporterId = null`로 바꾸고 "탈퇴한 사용자"로 표시한다. 신고 기록은 남긴다.

## 게시판 관리 화면 (ADM-16, 2026-12-24 PM 결정)

- 목록의 "관리" 칸에는 **버튼 하나만** 둔다. 게시글·댓글 탭은 "상세 보기", 신고 탭은 "검토하기"(이미 처리한 신고도 같음)다. 둘 다 모달이 아니라 **페이지**로 이동한다. 숨김·숨김 해제·삭제·회원 차단은 상세 페이지에, 승인·반려는 신고 검토 페이지에 둔다.
- 목록의 글자 칸은 한 줄로 보여 주고 넘치면 말줄임(…)한다. 칸 사이는 24px 이상 띄운다.
  - 게시글: 제목 5 : 작성자 1.5 : 작성일 1.5 : 상태 1 : 관리 1 비율.
  - 댓글: 댓글 내용 5 : 작성자 1.5 : 작성일 1.5 : 상태 1 : 관리 1 비율. 달린 글은 목록에 두지 않고 상세 페이지에서만 보여 준다.
  - 신고: 신고 대상 4 : 작성자 1 : 신고자 1 : 신고 시각 1 : 상태 1 : 관리 1 비율. 신고 사유는 목록에 두지 않고 신고 검토 페이지에서만 보여 준다(2026-12-24 PM 결정). 신고한 회원의 칸 이름은 "신고자"이고 닉네임만 보여 준다(이메일은 신고 검토 페이지에서 확인).
- 모달 위에 다른 모달을 띄우지 않는다. 상세를 페이지로 바꾼 이유다(겹친 모달에서 Esc를 누르면 모두 닫힌다).

**상세 페이지** `/cms/board/detail/[id]`

- `[id]`는 항상 글 id다. 공통 레이아웃 안에 두고(사이드바 있음) 같은 창에서 연다. 권한은 `BOARD`다.
- 게시글 탭은 `/cms/board/detail/[글 id]`, 댓글 탭은 `/cms/board/detail/[글 id]?commentId=[댓글 id]`로 연다.

| 영역 | 게시글로 들어온 때 | 댓글로 들어온 때 |
| --- | --- | --- |
| 맨 위 | "목록으로" 링크, 그 아래 제목 "게시글 상세" | "목록으로" 링크, 그 아래 제목 "댓글 상세" |
| 상단 정보 | 제목, 작성자(닉네임·이메일), 작성 시각, 댓글 수, 지금 상태(게시 / 숨김) | 달린 글 제목, 작성자(닉네임·이메일), 작성 시각, 지금 상태. 댓글 내용은 하단에서 강조하므로 넣지 않는다 |
| 상단 버튼 | 숨김 또는 숨김 해제, 삭제, 회원 차단. 대상은 게시글 | 같은 버튼. 대상은 그 댓글 |
| 하단 | 글 제목, 본문, 댓글 목록(숨긴 댓글은 "숨김" 표시) | 같음. 들어온 댓글을 강조한다 |

- "목록으로"는 들어온 탭으로 돌아가고 검색어·상태·페이지를 유지한다. 주소로 바로 들어왔으면 게시글 탭(댓글이면 댓글 탭)으로 간다.
- 하단 본문의 맨 위에는 글 제목을 화면 제목과 같은 크기와 모양으로 둔다. 상단 정보에 제목이 있어도 둔다(2026-12-24 PM 결정).
- 하단 댓글 목록에는 처리 버튼을 두지 않는다.
- 삭제하면 목록으로 돌아간다. 숨김·숨김 해제·차단은 이 페이지에 그대로 있고 상태만 바뀐다.
- 삭제는 위 삭제 확인창을, 회원 차단은 회원 차단 모달을 연다. 삭제 확인창의 취소는 `ModalCancelButton`을 쓴다(FE 가이드 3.7).
- 탈퇴했거나 이미 차단 중인 작성자에게는 "회원 차단"을 두지 않는다. 차단 API는 `MEMBERS` 권한을 확인하므로, 그 권한이 없는 관리자에게도 보이지 않는다(21번).
- 데이터는 이미 있는 `GET /api/board/posts/[id]`(숨김 글과 숨긴 댓글 포함) 하나를 쓴다. 없거나 삭제된 글, 그 글에 없는 `commentId`는 공통 404 화면이다.
- 본문 HTML은 화면에 넣기 전에 sanitize한다("게시판 규칙"의 HTML 정리). 홈페이지의 글 화면으로 연결하지 않는 이유는 숨긴 글이 404가 되기 때문이다.

**신고 검토 페이지** `/cms/board/reports/[id]` (2026-12-24 PM 결정, 모달을 바꿈)

- `[id]`는 신고 id다. 상세 페이지처럼 공통 레이아웃 안에 두고 같은 창에서 연다. 권한은 `BOARD`다.
- 맨 위: "목록으로" 링크(신고 탭으로 돌아가고 조건 유지), 그 아래 제목 "신고 검토".
- 상단: 신고 대상(종류, 지금 상태, 작성자, 글이면 제목, 댓글이면 달린 글 제목)과 신고 내용(신고한 회원, 신고 시각, 사유 전체). 댓글 내용은 하단에서 강조하므로 넣지 않는다.
- 버튼: 대기 중이면 승인·반려. 안내 "승인하면 글·댓글이 사용자 화면에서 숨겨지고, 같은 대상의 대기 중인 다른 신고도 함께 승인됩니다. 반려하면 이 신고만 반려됩니다." 처리한 신고는 버튼 대신 처리자와 처리 시각을 보여 준다. 처리한 뒤에도 이 페이지에 그대로 있는다.
- 하단: 상세 페이지와 같은 글 제목, 본문, 댓글 목록. 댓글 신고면 그 댓글을 강조한다.
- 신고 대상이 삭제됐으면(`targetState: 'DELETED'`) 하단에 본문 대신 "삭제된 글 또는 댓글입니다."를 보여 준다. 승인·반려는 할 수 있다.
- 데이터는 신고 한 건 `GET /api/board/reports/[id]`(새 API)와 본문 `GET /api/board/posts/[id]`다. 없는 신고는 공통 404 화면이다.

## 회원 관리 화면 (ADM-17, 2026-12-24 PM 결정)

- 목록 칸과 비율: 닉네임 2.5 : 이메일 2.5 : 기수 1 : 차단 일 1 : 차단 만료 1 : 상태 1 : 관리 1.
  - "차단 일"은 관리자가 차단한 날짜(`ban.bannedAt`), "차단 만료"는 `ban.expiresAt`이다. `YYYY-MM-DD`(KST)로만 보여 주고 뒤에 "까지"를 붙이지 않는다. 만료일이 없으면 "해제 시까지", 차단 중이 아니면 두 칸 모두 "-"다.
  - `MemberListItem.createdAt`은 가입일이므로 "차단 일"에 쓰지 않는다.
- 목록의 "관리" 칸에는 게시판 관리 목록과 같은 모양의 **버튼 하나**를 둔다. 활성 회원은 "회원 차단", 차단 중인 회원은 "차단 해제"다. 상태 칸은 "활성 / 차단"이다. 글자만 있는 링크 모양을 쓰지 않는다.
- "회원 차단"은 게시판 관리와 같은 회원 차단 모달(사유, 만료일)을 연다. 사유가 필수라 이 모달이 확인창을 겸하고, 확인창을 따로 더 띄우지 않는다. 모달을 닫아도 작성하던 내용은 회원마다 남는다(FE 가이드 3.7 "작성하던 내용 보존", 2026-12-25 PM 결정).
- "차단 해제"는 확인창(제목 "차단 해제")을 연다. 닉네임, 이메일, 사유(전체, 길면 줄바꿈), 차단 일자, 만료일을 항목별로 보여 주고(날짜 표시는 목록과 같다), 그 아래에 "차단을 해제하면 바로 커뮤니티 글 · 댓글을 쓸 수 있습니다." 안내를 둔다. 버튼은 [차단 해제] [취소]

## 회원 탈퇴 (MUST, 순서대로)

- MUST: `isDemo` 회원(공개 데모 계정)은 탈퇴(`DELETE /api/me`)·이메일 변경·비밀번호 변경이 불가하다 → 403 `DEMO_ACCOUNT_LOCKED`(탈퇴는 이 검사가 비밀번호 확인 400보다 먼저, 2026-12-13)(02번 "데모 계정 보호"). 닉네임·프로필 이미지 변경은 허용한다(확정. 다음 초기화 때 시드 값으로 돌아간다). 닉네임 변경도 가입과 같은 규칙(02번 "닉네임 규칙", 대소문자 구분 없는 중복 검사)을 쓴다.

1. 회원이 작성한 글·댓글: `authorId = null`, `authorWithdrawn = true`. 문서는 남긴다. 회원이 한 신고는 `reporterId = null`로 바꾼다(2026-12-16).
2. 회원의 프로필 이미지와 그 회원 글에 첨부된 `board/` 이미지 R2 삭제, `user.image = null`. 탈퇴한 작성자의 글은 본문 이미지를 모두 "삭제된 이미지" 안내로 렌더링한다(`seed/` 이미지는 R2에서 지우지 않지만 화면은 같은 안내, #74).
3. 연결된 수강생: `userId`, `linkedAt` 제거(수강생·출결 기록은 유지).
4. `user.withdrawnAt = now`, 세션 전부 폐기, 로그인 불가. **같은 이메일 재가입 허용**: `user.email`을 `withdrawn+<userId>@deleted.local`로, `user.name`(닉네임)을 `withdrawn-<userId>`로 바꿔 원래 이메일·닉네임을 비운다(`null`은 닉네임 unique 인덱스에서 서로 충돌하므로 쓰지 않는다. 화면에는 "탈퇴한 사용자"로 표시). `account`의 비밀번호 해시도 삭제한다(`account` 문서는 남기고 `password` 필드만 `$unset`, #74). **차단 기록도 지운다**: `status = 'ACTIVE'`, `ban`은 `$unset`(2026-12-16 PM 결정).
5. 화면은 마이페이지 자리에 "탈퇴가 완료되었습니다" 카드와 "홈으로" 버튼을 보여 준다. "홈으로"는 홈을 새로 연다(2026-12-22 PM 결정).

## API (web)

| 메서드 | 경로 | 인증 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/board/posts?page=&q=` | 없음 | 숨김·삭제 제외, 페이지당 10개. 항목마다 `commentCount`. `q`는 **제목·작성자 닉네임** 부분 일치 검색(00번 검색어 규칙, 2026-12-14) |
| GET | `/api/board/posts/[id]` | 없음 | 글 상세 + `commentCount`. 숨김·삭제면 404 |
| GET | `/api/board/posts/[id]/comments` | 없음 | 댓글 목록(숨김·삭제 제외, 작성순, 페이지 없음). 글이 숨김·삭제면 404 |
| POST | `/api/board/posts` | 활성 회원 | `{ title, contentHtml, imageKeys[] }` sanitize. 본문 이미지는 12번 `toStorageHtml`로 키로 바꿔 저장. 회원당 10분 5개 (2026-12-28 PM 결정) |
| PATCH/DELETE | `/api/board/posts/[id]` | 작성자(활성) | 수정 시 빠진 이미지 R2 삭제, 삭제는 soft + 이미지 삭제 |
| POST | `/api/board/posts/[id]/comments` | 활성 회원 | 회원당 10분 10개 (2026-12-28 PM 결정) |
| PATCH/DELETE | `/api/board/comments/[id]` | 작성자(활성) | |
| POST | `/api/board/posts/[id]/reports` · `/api/board/comments/[id]/reports` | 활성 회원 | 글·댓글 신고 (2026-12-16 PM 결정) |
| GET | `/api/me` | 회원 | `{ email, nickname, image, badges[], status, ban? }` — **phone, gender 없음** |
| PATCH | `/api/me` | 회원 | `{ nickname?, image? }`. `image`는 공개 버킷 `profile/` 키(URL 아님). 이미지 교체 시 이전 파일 삭제 |
| DELETE | `/api/me` | 회원 | 탈퇴. `{ password }` **비밀번호 재확인 필수**, 틀리면 400 "비밀번호가 올바르지 않습니다." |

## API (admin)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/board/posts` | 전체 관리자 | 숨김 포함 |
| POST | `/api/board/posts/[id]/hide` · `/unhide` | 전체 관리자 | |
| DELETE | `/api/board/posts/[id]` | 전체 관리자 | soft 삭제 + 이미지 삭제 |
| GET | `/api/board/posts/[id]` | 전체 관리자 | 숨김 포함 상세 + 댓글 전체(숨김 포함, 삭제 제외) |
| GET | `/api/board/comments` | 전체 관리자 | 모든 글의 댓글 목록(숨김 포함, 삭제 제외). **삭제된 글에 달린 댓글도 뺀다**(관리자도 그 글을 열 수 없음) (2026-12-16 PM 결정, #164). ADM-16 "댓글" 탭 (2026-12-16 PM 결정) |
| POST | `/api/board/comments/[id]/hide` · `/unhide` | 전체 관리자 | |
| DELETE | `/api/board/comments/[id]` | 전체 관리자 | soft 삭제 |
| GET | `/api/board/reports` | 전체 관리자 | 신고 목록 (2026-12-16 PM 결정) |
| GET | `/api/board/reports/[id]` | 전체 관리자 | 신고 한 건. 신고 검토 페이지 (2026-12-24 PM 결정) |
| POST | `/api/board/reports/[id]/approve` · `/reject` | 전체 관리자 | 신고 승인(대상 숨김)·반려 (2026-12-16 PM 결정) |
| GET | `/api/members` | 전체 관리자 | 회원 목록(탈퇴 제외) |
| POST | `/api/members/[id]/ban` | 전체 관리자 | `{ reason, expiresAt? }` |
| POST | `/api/members/[id]/unban` | 전체 관리자 | |

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법"을 따른다. web 스키마는 `apps/web/src/lib/schema/board/`·`me/`, admin 스키마는 `apps/admin/src/lib/schema/board/`·`members/`에 둔다(한 앱 전용).

### 공통 타입 (web)

```ts
type BoardAuthor = {
  nickname: string | null   // 탈퇴면 null → 화면 "탈퇴한 사용자"
  image: PublicUrl | null   // 프로필 이미지. 없거나 탈퇴면 null. 차단 중이어도 그대로 보낸다(2026-12-22 PM 결정, #327)
  badges: string[]          // getMemberBadges(위 "기수 뱃지"). 수강생이 아니거나 차단 중이거나 탈퇴면 []
  withdrawn: boolean
}

type PostListQuery = PageQuery & {
  q?: string                // 제목·작성자 닉네임 부분 일치(00번 검색어 규칙, optionalQueryText). 탈퇴 회원의 글은 닉네임으로 찾지 않는다(내부 닉네임 withdrawn-…가 걸리지 않게, 제목으로는 찾힘)(2026-12-14)
}
// 게시판 검색 조건(제목·닉네임 부분 일치, 탈퇴 회원 닉네임 제외)은 admin·web이 같이 쓰는 서버 로직이라
// packages/db/src/services/board/build-board-post-search.ts의 buildBoardPostSearch(q) 한 곳에 둔다(2026-12-14 PM 결정, #130). 정규식 escape는 @repo/utils의 escapeRegex.
// 관리자 댓글 검색(내용·닉네임)은 같은 폴더 build-board-comment-search.ts의 buildBoardCommentSearch(q). 닉네임으로 회원 찾기는 두 함수가 같이 쓴다(#164).

type PostListItem = {
  id: Id
  title: string
  author: BoardAuthor
  commentCount: number      // 숨김·삭제 댓글 제외
  createdAt: IsoDateTime
  updatedAt: IsoDateTime    // createdAt과 다르면 화면에 "(수정됨)". 작성자가 수정할 때만 바뀐다(관리자 숨김·탈퇴 처리로는 바뀌지 않음)
}

type PostDetail = PostListItem & {
  contentHtml: string       // 표시용 HTML. 이미지 src는 PublicUrl(toDisplayHtml), 삭제된 이미지는 안내 자리로 바뀐 상태
  imageKeys: StorageKey[]   // 수정 화면에서 그대로 다시 보낸다
  isMine: boolean           // 로그인 회원이 작성자면 true. 비로그인·탈퇴 작성자는 false
}

type BoardComment = {
  id: Id
  content: string           // 평문. 화면은 텍스트로 출력(HTML로 넣지 않는다), 줄바꿈 유지
  author: BoardAuthor
  isMine: boolean
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
}
```

### 요청·응답 (web)

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/board/posts` | `PostListQuery` | `Page<PostListItem>` (limit 10, 최신순. 스키마 이름 `postPageSchema`) | 400 |
| `GET /api/board/posts/[id]` | | `PostDetail` | 404 |
| `GET /api/board/posts/[id]/comments` | | `BoardComment[]` | 404 |
| `POST /api/board/posts` | `CreatePostRequest` | 201 `{ id: Id }` | 400, 401, 403, 429 "글은 10분에 5개까지 쓸 수 있습니다. N분 후 다시 시도해 주세요." |
| `PATCH /api/board/posts/[id]` | `UpdatePostRequest` | `{ id: Id }` | 400, 401, 403, 404 |
| `DELETE /api/board/posts/[id]` | | `Ok` | 401, 403, 404 |
| `POST /api/board/posts/[id]/comments` | `CommentRequest` | 201 `BoardComment` | 400, 401, 403, 404, 429 "댓글은 10분에 10개까지 쓸 수 있습니다. N분 후 다시 시도해 주세요." |
| `PATCH /api/board/comments/[id]` | `CommentRequest` | `BoardComment` | 400, 401, 403, 404 |
| `DELETE /api/board/comments/[id]` | | `Ok` | 401, 403, 404 |
| `POST /api/board/posts/[id]/reports` · `POST /api/board/comments/[id]/reports` | `BoardReportRequest` | 201 `Ok` | 400, 401, 403, 404, 409 |
| `GET /api/me` | | `Me` | 401 |
| `PATCH /api/me` | `UpdateMeRequest` | `Me` | 400, 401, 409 |
| `DELETE /api/me` | `WithdrawRequest` | `Ok` | 400, 401, 403 |

```ts
type CreatePostRequest = {
  title: string             // trim 후 1~100자
  contentHtml: string       // HTML 태그를 뺀 텍스트 1~2,000자, <img> 5개 이하. 서버가 sanitize + toStorageHtml
  imageKeys: StorageKey[]   // 0~5개. 새 이미지 'temp/...', 기존 이미지 'board/...'. 본문 <img>와 같은 목록.
                            // 다르면 둘 다에 있는 키만 저장하고 본문에만 있는 <img>는 지운다. 이 글의 것이 아닌 board/·seed/ 키는 400 INVALID_UPLOAD.
                            // 이 검사는 temp/ 이동 전에 한다(2026-12-13 PM 결정, #74)
}
type UpdatePostRequest = CreatePostRequest  // 전체 교체. 빠진 board/ 키는 서버가 R2에서 삭제

type CommentRequest = { content: string }   // trim 후 1~500자

type BoardReportRequest = { reason: string } // trim 후 1~300자 (BOARD_REPORT_REASON_MAX). 실패 문구: 빈 값 "신고 사유를 입력해 주세요.", 길이 "신고 사유는 300자 이내로 입력해 주세요."

type Me = {
  id: Id
  email: string
  nickname: string
  image: PublicUrl | null   // 프로필 이미지
  badges: string[]          // BoardAuthor.badges와 같은 규칙(차단 중이면 []). []이면 마이페이지에 뱃지 영역을 그리지 않는다
  status: 'ACTIVE' | 'BANNED'   // 차단 만료가 지났으면 ACTIVE
  ban: { expiresAt: IsoDateTime | null } | null  // BANNED일 때만. null이면 "해제 시까지"
  isDemo: boolean           // true면 탈퇴 진입을 숨긴다(회원 비밀번호·이메일 변경 화면은 1차에 없음)
}
// phone, gender, 차단 사유는 Me에 없다

type UpdateMeRequest = {
  nickname?: string         // web nicknameSchema (2~12자, 한글·영문·숫자)
  image?: StorageKey | null // 새 이미지 'temp/...', null이면 프로필 이미지 삭제
}
type WithdrawRequest = { password: string }  // 1자 이상(형식 검사 없음)
```

에러 코드와 문구:

| 상황 | HTTP · code | message |
| --- | --- | --- |
| 비로그인 쓰기 | 401 `UNAUTHENTICATED` | "로그인이 필요합니다." |
| 차단된 회원의 쓰기 | 403 `BANNED` | "커뮤니티 이용이 제한된 계정입니다." |
| 남의 글·댓글 수정·삭제 | 403 `FORBIDDEN` | "권한이 없습니다." |
| 없음·숨김·삭제된 글·댓글 | 404 `NOT_FOUND` | "삭제되었거나 존재하지 않는 글입니다." |
| 내 글·댓글 신고 | 400 `CANNOT_REPORT_OWN` | "내가 쓴 글이나 댓글은 신고할 수 없습니다." |
| 같은 대상을 다시 신고 | 409 `ALREADY_REPORTED` | "이미 신고했습니다." |
| 닉네임 중복 | 409 `NICKNAME_TAKEN` | "이미 사용 중인 닉네임입니다." |
| 탈퇴 비밀번호 틀림 | 400 `INVALID_PASSWORD` | "비밀번호가 올바르지 않습니다." |
| 데모 계정 탈퇴 | 403 `DEMO_ACCOUNT_LOCKED` | 02번 문구 |
| 길이·이미지 수 초과 | 400 `VALIDATION_ERROR` | 필드별 메시지(`fields.title` 등), 이미지 문구는 위 "게시판 규칙" |
| sanitize 뒤 본문 글자가 0자 | 400 `VALIDATION_ERROR` | `fields.contentHtml` "본문을 입력해 주세요." |
| 저장 단계에서 이미지 키가 없거나 만료됨(12번) | 400 `INVALID_UPLOAD` | "파일 업로드가 만료되었습니다. 다시 올려 주세요." |

### 요청·응답 (admin)

```ts
type AdminBoardAuthor = {
  userId: Id | null         // 탈퇴면 null
  nickname: string | null
  email: string | null      // 관리자만. 탈퇴면 null
  badges: string[]          // getMemberBadges, web과 같은 규칙
  withdrawn: boolean
  status: 'ACTIVE' | 'BANNED' | null  // 탈퇴면 null
}

type AdminPostListItem = {
  id: Id
  title: string
  author: AdminBoardAuthor
  commentCount: number      // 삭제 제외, 숨김 포함
  hiddenAt: IsoDateTime | null
  createdAt: IsoDateTime
}
type AdminPostListQuery = AdminPageQuery & {
  visibility?: 'ALL' | 'VISIBLE' | 'HIDDEN'  // 기본 ALL
  q?: string                // 제목·작성자 닉네임 부분 일치
}

type AdminBoardComment = {
  id: Id
  content: string
  author: AdminBoardAuthor
  hiddenAt: IsoDateTime | null
  createdAt: IsoDateTime
}
type AdminPostDetail = AdminPostListItem & {
  contentHtml: string       // 표시용 HTML (web PostDetail과 같음)
  updatedAt: IsoDateTime
  comments: AdminBoardComment[]  // 작성순, 숨김 포함, 삭제 제외
}

type AdminCommentListItem = AdminBoardComment & { post: { id: Id; title: string } }
type AdminCommentListQuery = AdminPageQuery & {
  visibility?: 'ALL' | 'VISIBLE' | 'HIDDEN'  // 기본 ALL
  q?: string                // 댓글 내용·작성자 닉네임 부분 일치. ADM-16 댓글 탭 검색창 (2026-12-16 PM 결정, #164)
}                           // 삭제된 댓글과 삭제된 글에 달린 댓글은 결과에 없다

type BoardReportStatus = 'PENDING' | 'APPROVED' | 'REJECTED'  // 화면: 대기 / 승인 / 반려
type AdminBoardReport = {
  id: Id
  targetType: 'POST' | 'COMMENT'
  post: { id: Id; title: string }   // 댓글 신고면 그 댓글이 달린 글
  comment: { id: Id; content: string } | null  // 글 신고면 null
  targetAuthor: AdminBoardAuthor
  targetState: 'VISIBLE' | 'HIDDEN' | 'DELETED'  // 지금 상태. 대상이 삭제됐거나 댓글 신고인데 그 글이 삭제됐으면 DELETED, 그 밖에는 숨김 여부 (2026-12-16 PM 결정, #164)
  reporter: AdminBoardAuthor        // 신고한 회원. 탈퇴했으면 withdrawn: true
  reason: string
  status: BoardReportStatus
  handledBy: AdminRef | null
  handledAt: IsoDateTime | null
  createdAt: IsoDateTime            // 신고 시각
}
type AdminBoardReportListQuery = AdminPageQuery & {
  status?: BoardReportStatus        // 생략하면 전체
  targetType?: 'POST' | 'COMMENT'   // 생략하면 전체
}

type MemberListItem = {
  id: Id
  email: string
  nickname: string
  badges: string[]          // getMemberBadges (차단 중이면 [])
  status: 'ACTIVE' | 'BANNED'
  ban: { reason: string; bannedAt: IsoDateTime; expiresAt: IsoDateTime | null } | null
  isDemo: boolean
  createdAt: IsoDateTime    // 가입일
}
type MemberListQuery = AdminPageQuery & {
  status?: 'ACTIVE' | 'BANNED'
  q?: string                // 이메일·닉네임 부분 일치
}

type BanRequest = {
  reason: string            // trim 후 1~200자. 실패 문구: 빈 값 "이용 제한 사유를 입력해 주세요.", 길이 "이용 제한 사유는 200자 이내로 입력해 주세요." (2026-12-16 PM 결정)
  expiresAt?: IsoDate       // 이 날짜(KST) 23:59:59까지 차단. 오늘(KST)부터 가능, 지난 날짜는 400 fields.expiresAt "오늘 이후 날짜를 선택해 주세요." 생략하면 "해제 시까지"
}
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/board/posts` | `AdminPostListQuery` | `Page<AdminPostListItem>` | 400, 401, 403 |
| `GET /api/board/posts/[id]` | | `AdminPostDetail` | 404 |
| `POST /api/board/posts/[id]/hide` · `/unhide` | | `Ok` | 404 |
| `DELETE /api/board/posts/[id]` | | `Ok` | 404 |
| `GET /api/board/comments` | `AdminCommentListQuery` | `Page<AdminCommentListItem>` (최신순) | 400 |
| `POST /api/board/comments/[id]/hide` · `/unhide` | | `Ok` | 404 |
| `DELETE /api/board/comments/[id]` | | `Ok` | 404 |
| `GET /api/board/reports` | `AdminBoardReportListQuery` | `Page<AdminBoardReport>` (신고 시각 최신순) | 400 |
| `GET /api/board/reports/[id]` | | `AdminBoardReport` | 404 |
| `POST /api/board/reports/[id]/approve` · `/reject` | | `AdminBoardReport` | 404, 409 `ALREADY_HANDLED` "이미 처리한 신고입니다." |
| `GET /api/members` | `MemberListQuery` | `Page<MemberListItem>` | 400 |
| `POST /api/members/[id]/ban` | `BanRequest` | `Ok` | 400, 404, 409 `CONFLICT` "이미 이용이 제한된 회원입니다." |
| `POST /api/members/[id]/unban` | | `Ok` | 404, 409 `CONFLICT` "이용이 제한된 회원이 아닙니다." (만료된 차단은 "차단 아님"으로 본다) |

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: web(`/api/board/...`, `/api/me`), admin(`/api/board/...`, `/api/members/...`).
- 이 명세 API 표의 BE(web 게시판·`/api/me` GET·PATCH·DELETE, admin 게시판 관리·회원 목록·차단·해제)는 2026-12-14 기준 모두 dev에 있다. 새 FE 작업은 MSW 없이 이 BE 코드에 맞춘다. **web 글·댓글 신고 API, 관리자 댓글·신고 목록(`GET /api/board/comments`·`/reports`), 신고 승인·반려도 모두 dev에 있다(#167, #177, 2026-12-16).** 이미 있는 web MSW 핸들러(`apps/web/src/mocks/handlers/board.ts`·`me.ts`)는 지우지 않는다.

## 완료 기준

- [ ] 한 회원이 10분 안에 6번째 글이나 11번째 댓글을 쓰면 429이고, 화면에 서버 문구가 보인다. 다른 회원은 막히지 않는다. 수정과 삭제는 세지 않는다.
- [ ] 비로그인은 읽기만, 쓰기 API는 401.
- [ ] 비로그인 사용자에게는 댓글 입력창 대신 "로그인 후 댓글을 작성할 수 있습니다" + 로그인 버튼.
- [ ] 글 목록은 페이지당 10개, 글이 없으면 "아직 작성된 글이 없습니다."
- [ ] 목록 `q`는 숨김·삭제를 뺀 글의 제목 또는 작성자 닉네임과 부분 일치하는 글만 돌려준다(대소문자 무시, 정규식 특수문자는 글자로 취급). `q=withdrawn`으로 탈퇴 회원의 글이 닉네임 때문에 나오지 않는다. 51자 이상은 400.
- [ ] 검색 결과가 없으면 "검색 결과가 없습니다." + "전체 목록 보기"(검색어를 지운 목록).
- [ ] 목록과 상세의 댓글 수가 같고, 숨김·삭제된 댓글은 세지 않는다. 댓글 0개인 글은 목록에 숫자가 없고 상세에는 "댓글 0".
- [ ] 목록 조회 한 번에 댓글 수 집계 쿼리는 한 번만 실행된다(글마다 조회하지 않음).
- [ ] 차단된 회원의 글쓰기는 403, 읽기는 가능.
- [ ] 탈퇴 후 그 회원의 글·댓글은 "탈퇴한 사용자"로 보이고 이미지 파일은 R2에 없다.
- [ ] DROP된 기수 뱃지는 표시되지 않는다.
- [ ] 기수 이름이 "FE 16기 (정규)"여도 뱃지는 "FE 16"이다.
- [ ] 마이페이지는 열 때마다 서버에서 회원 정보를 새로 조회한다. 다른 화면에서 이동해 와도 60초 캐시의 옛 값이 보이지 않는다(2026-12-29 PM 결정).
- [ ] 수강생이 아닌 회원, 차단 중인 회원, 탈퇴한 회원의 글·댓글·마이페이지에는 뱃지 UI가 없다. 차단이 끝나면 뱃지가 다시 보인다.
- [ ] `/api/me` 응답에 전화번호·성별이 없다.
- [ ] 탈퇴 후 같은 이메일·같은 닉네임으로 새로 가입할 수 있고, 예전 글은 계속 "탈퇴한 사용자"로 보인다.
- [ ] 비밀번호를 틀리면 탈퇴되지 않는다.
- [ ] 차단 중인 회원이 탈퇴하면 그 `user` 문서에 `ban`이 없고 `status`는 ACTIVE다.
- [ ] `isDemo` 회원이 탈퇴·비밀번호 변경·이메일 변경을 시도하면 403 `DEMO_ACCOUNT_LOCKED`.
- [ ] 관리자가 `isDemo` 회원(`member@example.com`)을 차단하면 성공하고, 그 계정으로 로그인하면 차단 안내 배너가 보인다.
- [ ] 6번째 이미지를 첨부하면(업로드 발급·글 저장 모두) 400.
- [ ] 501자 댓글은 400, 500자는 저장된다.
- [ ] 작성자 정보에 차단 상태·이메일이 없다(web). 기수가 없는 회원의 글에는 뱃지가 없다.
- [ ] 댓글 `content`에 HTML을 넣어도 화면에 태그가 글자로 보인다(실행되지 않는다).
- [ ] 내 글·댓글에는 "신고" 버튼이 없고, API로 직접 신고해도 400.
- [ ] 같은 글을 두 번 신고하면 409. 사유가 비었거나 301자면 400.
- [ ] 신고를 승인하면 글·댓글이 사용자 화면에서 사라지고, 같은 대상의 대기 중인 신고도 승인으로 바뀐다. 반려하면 글·댓글은 그대로 보인다.
- [ ] 이미 처리한 신고를 다시 승인·반려하면 409.
- [ ] ADM-16 세 탭의 "관리" 칸에는 버튼이 하나("상세 보기", 신고 탭은 "검토하기")만 있다. 버튼은 같은 창에서 상세 페이지나 신고 검토 페이지로 이동하고, "목록으로"를 누르면 보던 탭과 조건으로 돌아온다.
- [ ] 댓글 탭에서 들어가면 상단에 그 댓글의 정보와 버튼이 나오고, 하단 댓글 목록에서 그 댓글이 강조된다.
- [ ] 숨긴 글도 상세 페이지에서 본문과 댓글이 보인다. `BOARD` 권한이 없으면 열 수 없고, `MEMBERS` 권한이 없으면 "회원 차단"이 보이지 않는다.
- [ ] ADM-17의 "차단 해제"는 확인창에서 한 번 더 확인해야 실행된다.
- [ ] 사용자 API 응답에 신고 수와 신고한 회원 정보가 없다.
- [ ] web 응답이 위 API 스키마의 Zod 파싱을 통과한다(필드 누락·추가 없음).

## TBD

없음(2026-12-10 확정).
