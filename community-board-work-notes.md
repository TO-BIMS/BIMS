# 커뮤니티 게시판 작업 정리 (2026-12-10)

브랜치 `ahnkc-feat/community` · 기준 명세 `docs/specs/10-community-mypage.md` · 커밋 전

## 한 줄 요약

web에 커뮤니티 게시판(목록·상세·작성·수정·삭제, 댓글)을 MockAPI로 만들고, web·admin이 같이 쓸 Tiptap 에디터를 `packages/ui`에 만들었다.

## 무엇을 만들었나

### 게시판 (apps/web)

| 항목        | 내용                                                                                                |
| ----------- | --------------------------------------------------------------------------------------------------- |
| 라우트      | `/board` 목록 · `/board/[id]` 상세(서버 prefetch, 없으면 404) · `/board/write` · `/board/[id]/edit` |
| 글·댓글     | 글 CRUD, 댓글 CRUD(1~500자), 목록 10개씩, 수정됨 표시                                               |
| 길이 제한   | 제목 1~100자, 본문 텍스트 1~10,000자, 이미지 5장                                                    |
| 비로그인    | 글쓰기 버튼 → 로그인 안내 창(이동 없음), 상세 제목 위에 댓글 로그인 안내                            |
| 정지 회원   | 상단 배너(기한 / 해제 시까지), 작성·수정·삭제 불가                                                  |
| 수정·삭제   | 작성자이면서 활성 회원만. 남의 글 수정 주소로 들어오면 목록으로                                     |
| 작성자 태그 | 최소 1개. 기수 → 없으면 `회원`. 탈퇴는 `탈퇴`(회색)만, 정지는 `정지`(빨강)만 + 닉네임 취소선        |
| 나가기 경고 | 작성·수정 중 링크 이동·새로고침·취소 때 확인 창 (뒤로 가기 버튼은 못 막음)                          |
| 취소 버튼   | 수정 → 그 글 상세, 작성 → 목록                                                                      |
| 이미지      | jpg/png/webp/gif, 장당 5MB. 압축한 data URL로 본문에 넣음. 붙여넣은 외부 이미지는 막음              |
| sanitize    | DOMPurify. 허용 태그만, `style`은 에디터 선택지 값만, 이미지는 직접 올린 것만                       |
| 글 삭제     | 그 글의 댓글도 함께 삭제 (MockAPI 전용)                                                             |

### 공용 에디터 (packages/ui `RichTextEditor`)

- Tiptap v3. 쓸 기능을 `features`로 켠다(기본: 굵게·기울임·목록·링크·이미지).
- 툴바 묶음
  - 글자 꾸미기: 굵게(A) · 기울임(I) · 글자 색(팔레트 40색) · 글자 배경색(형광펜 팔레트 24색)
  - 글자 모양: 글꼴 21종 · 크기 10~72px
  - 문단: 왼쪽·가운데·오른쪽 정렬 · 글머리 목록 · 번호 목록
  - 삽입: 링크(http·https·mailto) · 이미지
- 붙여넣기 이미지 검사: `isImageSrcAllowed`, `onImageRejected` 속성
- 서식 선택지는 `lib/rich-text-style-options.ts` 한 곳에 두고 에디터와 sanitize가 같이 쓴다.
- Storybook 스토리: Board · Basic · TextOnly · Invalid

## 파일 위치 (apps/web/src)

| 폴더                      | 내용                                                                                                         |
| ------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `api/board/`              | MockAPI 요청 함수(글·댓글 CRUD, 댓글 수 맞추기, 삭제 시 댓글 정리, 데이터 변환)                              |
| `api/core/`               | `mockApiInstance`(에러를 `ApiError`로 변환), `isNotFoundError`                                               |
| `hooks/board/`            | TanStack Query 훅(조회·생성·수정·삭제)                                                                       |
| `hooks/auth/`             | `useCurrentUser` (가짜 사용자 읽기)                                                                          |
| `hooks/form/`             | `useUnsavedChanges` (나가기 경고)                                                                            |
| `components/pages/board/` | 화면 컴포넌트                                                                                                |
| `lib/schema/board/`       | Zod 스키마(글·댓글)                                                                                          |
| `lib/utils/`              | `html`(sanitize·style 필터), `image`(검사·압축·주소 규칙), `board`(작성자 태그·수정됨), `date`, `pagination` |
| `lib/constants/board.ts`  | 길이·이미지·태그 상수와 안내 문구                                                                            |
| `mocks/current-user.ts`   | 가짜 현재 사용자 (ACTIVE / 정지(기한) / 정지(무기한) / GUEST)                                                |

## 검증

- Vitest 11개 파일, 45개 통과 · `pnpm typecheck`, `pnpm lint` 통과(web, ui)
- 브라우저 확인: 목록·상세·404, 비로그인 안내 창, 정지 배너, 에디터 서식·팔레트·큰 글자, 외부 이미지 차단, 작성자 태그
- 브라우저 확인 못 함: 나가기 경고·취소 버튼(회원 상태 변경 필요), 글 삭제 시 댓글 삭제(실데이터 삭제)

## 명세와 다른 점 (PR "기획과 다른 점"에 적을 것, PM 확인 필요)

- 에디터 서식 추가: 명세는 굵게·기울임·목록·링크·이미지만. 글꼴·크기·색·배경색·정렬을 추가했다.
- 작성자 태그: 명세는 기수 없으면·탈퇴면 뱃지 없음. `회원`·`탈퇴`·`정지` 태그를 추가했고 작성자 정보에 `banned` 필드를 넣었다.
- Zod 스키마 위치: 명세의 `lib/schema/board.ts` 대신 `lib/schema/board/` 아래 파일별로 분리했다.
- 본문 줄 높이만 비율 값(`leading-[1.625]`) 사용: px로 고정하면 큰 글자가 툴바를 덮는다.

## 실서버로 바꿀 때 할 일 (코드에 `// SPEC:` 주석)

- 삭제를 soft 삭제로 바꾸고, 글 삭제 시 댓글 정리 함수(`delete-post-comments`)를 지운다.
- sanitize를 저장 전(Route Handler)에도 호출한다.
- 이미지를 R2 업로드로 바꾸고 `compressImage`, `MOCK_IMAGE_MAX_CHARS`를 지우고, `isBoardImageSrc`를 R2 주소 검사로 바꾼다.
- 작성자 정보와 뱃지는 서버가 세션·수강생 정보로 계산한다(`toMockAuthorFields` 삭제).
- `mocks/current-user.ts`를 Better Auth 세션으로 교체한다.

## 남은 확인 사항

- `mocks/current-user.ts`가 지금 `ACTIVE_USER`. PR에 어떤 상태로 올릴지 정하기.
- 개발 서버를 다시 켜서 상세 화면 하이드레이션 오류(예전 글자 크기 목록 캐시)가 사라졌는지 확인하기.
- MockAPI 데이터를 고쳤다: 태그 없던 작성자 24건에 기수 태그, 탈퇴·정지 예시 4건(글 id 1·2, 댓글 id 85·49).
- 명세 10번 수정안을 PM과 확정하기.
