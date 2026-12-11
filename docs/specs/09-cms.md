# 09. CMS (Hero Banner · 뉴스 · 수강생 인터뷰)

> 출처: 콘텐츠 기획서 5.2, 5.5, 6.1, 8장. 데이터: 01번 `banners`, `cms_posts`. 게시판 관리는 10번.

## 범위

- 1차: 배너 CRUD(최대 8장, 드래그 앤 드롭 순서), 뉴스·인터뷰 WYSIWYG 작성, 임시저장·미리보기·게시·비공개, 사용자 화면 목록·상세·메인 최신 4개
- 2~3차(미확정): 로고 변경, GNB·푸터, 섹션 콘텐츠, FAQ, 상세 소개
- 후기: CMS로 관리자가 등록하는 인터뷰가 **공식 후기**다. 별도의 게시 동의 확인 절차는 두지 않는다. 커뮤니티 게시판에 회원이 쓴 후기는 **일반 게시글**로 취급하고 CMS 후기에 포함하지 않는다.

## 배너

- 최대 8개. 9번째 생성 시 409 "배너는 최대 8장까지 등록할 수 있습니다".
- 순서: 드래그 앤 드롭 후 전체 순서를 한 번에 저장(`PUT /api/banners/order { ids: string[] }`, 배열 순서대로 `order` 0..n-1).
- 이미지: 12번 명세의 관리자 업로드(`cms/`), **jpg·png·webp, FHD(1920×1080) 이하, 10MB 이하**. 해상도는 업로드 후 서버에서 확인. 삭제 시 R2 파일도 삭제.
- 이미지 값(배너 `imageKey`, 썸네일 `thumbnailKey`, 강사 `imageKey`)은 키만 저장(12번 MUST). 뉴스·인터뷰 본문 HTML의 이미지는 12번 `toStorageHtml`/`toDisplayHtml` 규칙을 따른다.
- 입력: 대체 텍스트(`alt`) **필수**(1~100자), 링크(`linkUrl`) **선택**. 링크가 없는 배너는 눌러도 이동하지 않는다.
- 사용자 화면: `isActive`인 배너를 `order` 순으로, 2장 이상이면 슬라이더.

## 뉴스·인터뷰 상태

| 현재 | 동작 | 다음 |
| --- | --- | --- |
| (없음) | 임시저장 | DRAFT |
| (없음) / DRAFT | 게시 | PUBLISHED (`publishedAt` 처음 1회 설정) |
| PUBLISHED | 비공개 | HIDDEN |
| HIDDEN | 다시 게시 | PUBLISHED (`publishedAt` 유지) |
| 모든 상태 | 수정 | 상태 유지 |
| 모든 상태 | 삭제 | 문서 삭제 + 본문·썸네일 이미지 R2 삭제 |

- 미리보기: 저장 전 내용도 미리보기 가능. admin에서 **사용자 화면과 같은 렌더링 컴포넌트**(`packages/ui`)로 보여 준다.
- MUST: `contentHtml`은 서버에서 sanitize(허용 태그 목록 방식) 후 저장.
- 게시물 수 제한 없음.
- 이미지: 본문 이미지 **글당 5장**, 썸네일 1장. 모두 jpg·png·webp, **FHD(1920×1080) 이하, 10MB 이하**(12번 관리자 업로드).
- 메인 홈: 뉴스·후기(인터뷰) 각각 **최신순 4개**(`limit=4`). 후기는 게시된 인터뷰 전체 중 최신 4개.
- 에디터: Tiptap(게시판과 공용 컴포넌트, `packages/ui`). CMS에서는 게시판 기능(굵게·기울임·목록·링크·이미지)에 제목(H2·H3)·인용을 더 연다. 이미지 삽입은 12번 관리자 업로드 사용.

## API

### web (공개, PUBLISHED만)

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| GET | `/api/banners` | 활성 배너 |
| GET | `/api/cms-posts?type=NEWS|INTERVIEW&page=` | 목록 (`publishedAt` 내림차순, 페이지당 10개). 메인 최신 n개는 `limit=n` |
| GET | `/api/cms-posts/[id]` | 상세. DRAFT·HIDDEN이면 404 |

### admin

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET/POST | `/api/banners` | admin+ | |
| PATCH/DELETE | `/api/banners/[id]` | admin+ | |
| PUT | `/api/banners/order` | admin+ | 순서 일괄 저장 |
| GET/POST | `/api/cms-posts` | admin+ | POST `{ type, title, contentHtml, thumbnailKey?, action: 'DRAFT' | 'PUBLISH' }` |
| PATCH | `/api/cms-posts/[id]` | admin+ | 내용 수정 |
| POST | `/api/cms-posts/[id]/publish` · `/hide` | admin+ | 상태 전이 |
| DELETE | `/api/cms-posts/[id]` | admin+ | |

## 완료 기준

- [ ] 9번째 배너 생성은 409.
- [ ] 순서 저장 후 사용자 화면 슬라이더 순서가 같다.
- [ ] HIDDEN·DRAFT 글은 web 목록·상세에서 보이지 않는다(상세는 404).
- [ ] web 목록은 페이지당 10개, 글이 없으면 "아직 작성된 글이 없습니다."
- [ ] `<script>`, `onerror=` 등이 포함된 HTML은 저장 시 제거된다.
- [ ] 다시 게시해도 `publishedAt`이 바뀌지 않는다.

## TBD

없음(2026-12-11 확정).
