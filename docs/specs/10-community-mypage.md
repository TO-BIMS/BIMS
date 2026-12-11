# 10. 커뮤니티 · 마이페이지 · 밴 · 탈퇴

> 출처: 콘텐츠 기획서 5.6, 6.1(게시판 관리), 9장. 데이터: 01번 `board_posts`, `board_comments`, `user`, `students`.

## 범위

- 1차: 게시글·댓글 CRUD(읽기 공개, 쓰기 회원), 기수 뱃지, 관리자 숨김·삭제, 밴·해제, 마이페이지(프로필 이미지, 닉네임, 뱃지), 회원 탈퇴
- 2차: 신고 접수·처리
- 제외: 밴 해제 요청 창구(이메일·Discord 안내만)

## 기수 뱃지

- 조회 시 계산: 작성자 `userId`와 연동된 `students` 중 `status != DROPPED`인 기수 이름 목록(예: "FE 16기").
- 저장하지 않는다. 목록 조회 시 N+1을 피하도록 작성자 id를 모아 한 번에 조회.

## 작성자 표시

| 상태 | 표시 |
| --- | --- |
| 정상 | 닉네임 + 뱃지 |
| 탈퇴 (`authorWithdrawn`) | "탈퇴한 사용자", 뱃지 없음 (글·댓글 모두) |

## 밴

- `user.status = BANNED`, `ban { reason, bannedBy, bannedAt, expiresAt? }`.
- MUST: `isDemo` 회원도 밴·해제할 수 있다(데모 계정 보호 대상이 아니다). 밴 화면 체험 흐름: 데모 관리자가 `member@example.com`을 밴한 뒤 그 계정으로 로그인해 확인한다. 밴 상태는 다음 초기화 때 풀린다(17번).
- `banned@example.com`은 비공개 시드 계정(`isDemo: false`)이다. 관리자 회원 목록의 밴 상태 표시용이다.
- 밴된 회원: 글·댓글 작성·수정 403, 읽기와 로그인은 가능, 화면 상단 안내 배너: "커뮤니티 이용이 제한된 계정입니다. 글과 댓글을 작성할 수 없습니다. 문의는 이메일 또는 Discord로 해 주세요." `expiresAt`이 있으면 `YYYY.MM.DD`(KST)까지로 표시. 만료일이 없으면 "해제 시까지".
- `expiresAt`이 지나면 서버가 요청 시 ACTIVE로 간주(조회 시 계산, 확정).

## 게시판 규칙 (확정 2026-12-10)

- 카테고리 없음. 목록은 최신순(`createdAt` desc). 조회수·좋아요 없음.
- 길이: 제목 1~100자(앞뒤 공백 제거 후), 본문은 텍스트 기준 1~10,000자(HTML 태그 제외), 댓글 1~500자. 화면과 서버가 같은 Zod 스키마(`apps/web/src/lib/schema/board/`, 스키마마다 파일 하나, 00번 "API 스키마")를 쓴다.
- 대댓글 없음. 댓글은 작성순(`createdAt` asc).
- **댓글 수** (2026-12-11 확정): 목록의 각 글 제목 옆과 상세의 댓글 영역 제목에 댓글 수를 보여 준다(예: 목록 `글 제목 [3]`, 상세 `댓글 3`). 0개면 목록에는 표시하지 않고, 상세에는 `댓글 0`으로 보여 준다.
  - 사용자 화면의 댓글 수는 **숨김·삭제된 댓글을 뺀** 수다. 상세에 보이는 댓글 개수와 항상 같아야 한다.
  - DB에 저장하지 않고 조회할 때 계산한다(`board_comments`를 `postId`별로 집계, 숨김·삭제 제외). 목록은 한 페이지 10개 글의 `postId`로 한 번에 집계한다(글마다 따로 조회하지 않는다).
- 이미지: 글당 최대 5장(`imageKeys.length <= 5`), 장당 5MB, jpg·png·webp·gif. 업로드 발급(12번 `POST /api/uploads/member`)과 글 저장(`POST·PATCH /api/board/posts`) 양쪽에서 검사한다. 한도를 넘으면 400 `VALIDATION_ERROR`, 화면 문구 "이미지는 5장까지 첨부할 수 있습니다" / "5MB 이하 이미지만 올릴 수 있습니다".
- 상수: `BOARD_IMAGE_MAX = 5`, `MEMBER_IMAGE_MAX_MB = 5`. web만 쓰는 값이라 00번 배치 규칙에 따라 `apps/web/src/lib/constants/`에 둔다(공용 상수 아님).
- 에디터: Tiptap. 게시판은 굵게·기울임·목록·링크·이미지만 연다. 에디터 컴포넌트는 web·admin 공용이라 `packages/ui`에 두고, 기능 범위는 props로 정한다(CMS는 09번).

## 회원 탈퇴 (MUST, 순서대로)

- MUST: `isDemo` 회원(공개 데모 계정)은 탈퇴(`DELETE /api/me`)·이메일 변경·비밀번호 변경이 불가하다 → 403 `DEMO_ACCOUNT_LOCKED`(02번 "데모 계정 보호"). 닉네임·프로필 이미지 변경은 허용한다(확정. 다음 초기화 때 시드 값으로 돌아간다).

1. 회원이 작성한 글·댓글: `authorId = null`, `authorWithdrawn = true`. 문서는 남긴다.
2. 회원의 프로필 이미지와 그 회원 글에 첨부된 `board/` 이미지 R2 삭제. 본문의 해당 이미지 자리는 "삭제된 이미지" 안내로 렌더링.
3. 연동된 수강생: `userId`, `linkedAt` 제거(수강생·출결 기록은 유지).
4. `user.withdrawnAt = now`, 세션 전부 폐기, 로그인 불가. **같은 이메일 재가입 허용**: `user.email`을 `withdrawn+<userId>@deleted.local`로, `user.name`(닉네임)을 `withdrawn-<userId>`로 바꿔 원래 이메일·닉네임을 비운다(`null`은 닉네임 unique 인덱스에서 서로 충돌하므로 쓰지 않는다. 화면에는 "탈퇴한 사용자"로 표시). `account`의 비밀번호 해시도 삭제한다.
5. 화면은 홈으로 이동하고 "탈퇴가 완료되었습니다" 안내.

## API (web)

| 메서드 | 경로 | 인증 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/board/posts?page=` | 없음 | 숨김·삭제 제외, 페이지당 10개. 항목마다 `commentCount` |
| GET | `/api/board/posts/[id]` | 없음 | 댓글 포함(숨김·삭제 제외) + `commentCount` |
| POST | `/api/board/posts` | 활성 회원 | `{ title, contentHtml, imageKeys[] }` sanitize. 본문 이미지는 12번 `toStorageHtml`로 키로 바꿔 저장 |
| PATCH/DELETE | `/api/board/posts/[id]` | 작성자(활성) | 수정 시 빠진 이미지 R2 삭제, 삭제는 soft + 이미지 삭제 |
| POST | `/api/board/posts/[id]/comments` | 활성 회원 | |
| PATCH/DELETE | `/api/board/comments/[id]` | 작성자(활성) | |
| GET | `/api/me` | 회원 | `{ email, nickname, image, badges[], status, ban? }` — **phone, gender 없음** |
| PATCH | `/api/me` | 회원 | `{ nickname?, image? }`. `image`는 공개 버킷 `profile/` 키(URL 아님). 이미지 교체 시 이전 파일 삭제 |
| DELETE | `/api/me` | 회원 | 탈퇴. `{ password }` **비밀번호 재확인 필수**, 틀리면 400 "비밀번호가 올바르지 않습니다." |

## API (admin)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET | `/api/board/posts` | 전체 관리자 | 숨김 포함 |
| POST | `/api/board/posts/[id]/hide` · `/unhide` | 전체 관리자 | |
| DELETE | `/api/board/posts/[id]` | 전체 관리자 | soft 삭제 + 이미지 삭제 |
| POST | `/api/board/comments/[id]/hide` · DELETE | 전체 관리자 | |
| POST | `/api/members/[id]/ban` | 전체 관리자 | `{ reason, expiresAt? }` |
| POST | `/api/members/[id]/unban` | 전체 관리자 | |

## 완료 기준

- [ ] 비로그인은 읽기만, 쓰기 API는 401.
- [ ] 비로그인 사용자에게는 댓글 입력창 대신 "로그인 후 댓글을 작성할 수 있습니다" + 로그인 버튼.
- [ ] 글 목록은 페이지당 10개, 글이 없으면 "아직 작성된 글이 없습니다."
- [ ] 목록과 상세의 댓글 수가 같고, 숨김·삭제된 댓글은 세지 않는다. 댓글 0개인 글은 목록에 숫자가 없고 상세에는 "댓글 0".
- [ ] 목록 조회 한 번에 댓글 수 집계 쿼리는 한 번만 실행된다(글마다 조회하지 않음).
- [ ] 밴된 회원의 글쓰기는 403, 읽기는 가능.
- [ ] 탈퇴 후 그 회원의 글·댓글은 "탈퇴한 사용자"로 보이고 이미지 파일은 R2에 없다.
- [ ] DROP된 기수 뱃지는 표시되지 않는다.
- [ ] `/api/me` 응답에 전화번호·성별이 없다.
- [ ] 탈퇴 후 같은 이메일·같은 닉네임으로 새로 가입할 수 있고, 예전 글은 계속 "탈퇴한 사용자"로 보인다.
- [ ] 비밀번호를 틀리면 탈퇴되지 않는다.
- [ ] `isDemo` 회원이 탈퇴·비밀번호 변경·이메일 변경을 시도하면 403 `DEMO_ACCOUNT_LOCKED`.
- [ ] 관리자가 `isDemo` 회원(`member@example.com`)을 밴하면 성공하고, 그 계정으로 로그인하면 밴 안내 배너가 보인다.
- [ ] 6번째 이미지를 첨부하면(업로드 발급·글 저장 모두) 400.
- [ ] 501자 댓글은 400, 500자는 저장된다.

## TBD

없음(2026-12-10 확정).
