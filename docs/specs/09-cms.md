# 09. CMS (Hero Banner · 뉴스 · 수강생 인터뷰)

> 출처: 콘텐츠 기획서 5.2, 5.5, 6.1, 8장. 데이터: 01번 `banners`, `cms_posts`. 게시판 관리는 10번.

## 범위

- 1차: 배너 CRUD(최대 8장, 드래그 앤 드롭 순서), 뉴스·인터뷰 WYSIWYG 작성, 임시저장·미리보기·게시·비공개, 사용자 화면 목록·상세·메인 최신 글(후기 4개·뉴스 6개, 2026-12-20), 인터뷰 기수 뱃지·뉴스 "NEW" 뱃지(2026-12-15)
- 2~3차(미확정): 로고 변경, GNB·푸터, 섹션 콘텐츠, FAQ, 상세 소개
- 후기: CMS로 관리자가 등록하는 인터뷰가 **공식 후기**다. 별도의 게시 동의 확인 절차는 두지 않는다. 커뮤니티 게시판에 회원이 쓴 후기는 **일반 게시글**로 취급하고 CMS 후기에 포함하지 않는다.

## 배너

- 최대 8개. 9번째 생성 시 409 "배너는 최대 8장까지 등록할 수 있습니다".
- 순서: 드래그 앤 드롭 후 전체 순서를 한 번에 저장(`PUT /api/banners/order { ids: string[] }`, 배열 순서대로 `order` 0..n-1). 마우스 없이 **키보드로도 순서를 바꿀 수 있다**(dnd-kit `KeyboardSensor`, 2026-12-22 PM 결정).
- 삭제 확인창(ADM-13): "배너를 삭제하시겠습니까? 삭제한 배너는 되돌릴 수 없습니다." (2026-12-21 PM 결정)
- 이미지: 12번 명세의 관리자 업로드(`cms/`), **jpg·png·webp, 긴 변 1920px·짧은 변 1080px 이하(세로형 1080×1920 가능, 12번), 10MB 이하**. 해상도는 업로드 후 서버에서 확인. 삭제 시 R2 파일도 삭제.
- 이미지 값(배너 `imageKey`, 썸네일 `thumbnailKey`, 강사 `imageKey`)은 키만 저장(12번 MUST). 뉴스·인터뷰 본문 HTML의 이미지는 12번 `toStorageHtml`/`toDisplayHtml` 규칙을 따른다.
- **글자는 이미지에 넣지 않는다.** 배너마다 문구 3개를 따로 입력받는다 (2026-12-16 PM 결정). 사용자 화면 배치는 아래와 같다 (2026-12-22 PM 결정. 어두운 배경 오른쪽에 정사각형 이미지를 놓던 2026-12-21 결정을 바꿈). 소제목·제목·설명은 단어 중간에서 줄을 바꾸지 않는다(`break-keep`).
  - **공통**: 구역 높이는 500px이고 문구가 더 길면 늘어난다. 이미지는 PC·모바일 모두 배너 최상단 컨테이너의 좌우 끝까지 꽉 채우고(`object-fit: cover`, 이미지에 최대 너비를 두지 않음) 그 위에 문구를 놓는다. 글자 색은 배너의 `textColor`를 따르고(`DARK`는 `text-primary`, `LIGHT`는 `text-inverse`), 이전·다음 버튼과 장 수도 지금 보이는 배너의 색을 쓴다. 분홍 뱃지 안의 소제목은 항상 어두운 글자다(2026-12-23 PM 결정). 이전·다음 버튼(40px)과 장 수는 구역 아래쪽에 둔다. 글자 크기는 1024px부터 제목 48·설명 18, 그 미만은 제목 30·설명 16이고, 설명 위 여백은 1024px부터 16, 그 미만은 14다(2026-12-23 PM 결정, #373).
  - **자동 넘김 (2026-12-23 PM 결정)**: 2장 이상이면 Swiper(`swiper`, web 앱만)로 4초마다 1초 동안 `ease-in-out`으로 넘기고, 마지막 다음은 처음으로 이어진다. 마우스를 올리거나 키보드로 버튼·링크를 고른 동안에는 멈춘다. 보이지 않는 배너는 키보드로 고를 수 없다(`inert`). 1장이면 넘기지 않고 버튼도 숨긴다.
  - **PC(md부터)**: `imageKey` 이미지. 그림이 잘리지 않게 `object-position: 72% 50%`로 맞춘다. 문구 너비는 본문 1200에서 왼쪽 700(좁아지면 본문의 7/12)이고 그림을 덮어도 된다(2026-12-23 PM 결정).
  - **모바일(md 미만)**: `mobileImageKey` 이미지를 가운데 기준으로 채우고 문구는 위쪽에 둔다. 모바일 이미지가 없는 옛 문서는 PC 이미지를 쓴다. **글자와 버튼만** 좌우 여백 16을 포함해 최대 600px로 가운데에 모으고, 배경 이미지는 600px에 가두지 않는다(2026-12-22 PM 확인).
  - **권장 이미지**: PC 1920×500(왼쪽 절반은 비우고 그림은 오른쪽), 모바일 800×500 비율(위쪽 절반은 비우고 그림은 아래쪽 가운데). 어두운 글자에는 밝은 색, 밝은 글자에는 어두운 색 이미지를 쓴다. 권장일 뿐이라 서버는 비율을 검사하지 않는다.
- 배너 목록 화면은 제목 "Hero 배너" 아래에 "메인 홈 맨 위에 순서대로 돌아가며 보입니다."를 보여 준다 (2026-12-26, #451).
- **배너 등록·수정은 모달이 아니라 페이지다 (2026-12-23 PM 결정)**: 등록 `/cms/banners/new`, 수정 `/cms/banners/[id]/edit`. 기수 등록 페이지(ADM-05)와 비슷한 구성이다. 저장하면 목록 `/cms/banners`로 돌아간다. 수정 페이지는 따로 단건 API를 두지 않고 `GET /api/banners`(최대 8장)에서 찾는다.
  - 수정할 때도 이미지 두 장이 모두 있어야 한다 (2026-12-23 PM 결정). 모바일 이미지가 없는 옛 배너를 모바일 이미지 없이 수정하면 400 `VALIDATION_ERROR`이고 `fields.mobileImageKey`는 "모바일 배경 이미지를 올려 주세요."다. `isActive`만 바꾸는 요청은 옛 배너도 받는다(#360).
  - 글자 색은 항상 하나가 골라져 있어 화면에서 비울 수 없으므로 오류 문구를 따로 두지 않는다.
  - 입력 순서: PC 배경 이미지, 모바일 배경 이미지, 대체 텍스트, 글자 색, 소제목, 제목, 설명, 이동 링크, 활성 여부.
  - 이미지 칸마다 올린 이미지를 보여 주고 권장 크기를 안내한다. PC "권장 1920×500. 왼쪽 절반은 비우고 그림은 오른쪽에 두세요.", 모바일 "권장 800×500. 위쪽 절반은 비우고 그림은 아래쪽 가운데에 두세요."
  - **문구가 함께 보이는 미리보기 (2026-12-23 PM 결정. 같은 날의 "미리보기 없음"을 바꿈)**: 소제목·제목·설명을 입력하면 저장하기 전에 두 이미지 위에 바로 보인다. 글자 색도 고른 값을 따른다. 실제 web 배너의 글자 크기·여백·문구 너비·이미지 위치를 그대로 쓰고 전체를 같은 비율로 줄인다.
    - PC 칸(1920×500 화면을 873×228로)과 모바일 칸(375×500 화면을 171×228로)을 같은 비율(약 45%)로 줄여 한 줄에 나란히 놓는다. 두 칸 사이는 24이고 카드 안쪽 너비 1068을 채운다. 이미지 선택 버튼과 권장 크기 안내, 오류 문구는 각 칸 아래에 둔다. 모바일은 휴대폰에서 보이는 모습이라 800×500 이미지의 양옆이 잘린다. 문구가 길면 web처럼 높이가 늘어난다.
    - 안내 문구: "배너 문구를 입력하면 미리보기에 바로 함께 보입니다. 미리보기는 실제 화면을 같은 비율로 줄인 모습입니다."
    - 이전·다음 버튼과 장 수는 넣지 않는다. 이미지가 없으면 "이미지를 선택해 주세요"만 보인다.
    - 관리자 화면 너비와 상관없이 두 모습을 함께 보여 주므로 `md:` 같은 화면 너비 조건을 쓰지 않는다. web 배너의 크기를 바꾸면 미리보기도 함께 고친다.

| 입력 | 필드 | 규칙 | 사용자 화면 |
| --- | --- | --- | --- |
| PC 배경 이미지 | `imageKey` | 필수 | md부터 문구 뒤 배경. `alt`가 있으므로 CSS `background-image`가 아니라 이미지 요소로 그린다 |
| 모바일 배경 이미지 | `mobileImageKey` | 필수 (2026-12-23 PM 결정) | md 미만의 문구 뒤 배경 |
| 대체 텍스트 | `alt` | 필수, 1~100자 | 이미지의 `alt`(PC·모바일 같음) |
| 글자 색 | `textColor` | 필수. `DARK`(어두운 글자, 기본값)·`LIGHT`(밝은 글자). PC·모바일 같음 (2026-12-23 PM 결정) | 제목·설명, 이전·다음 버튼, 장 수의 색 |
| 소제목 | `subtitle` | 필수, 1~50자 | `<p>` |
| 제목 | `title` | 필수, 1~60자(줄바꿈 포함) | `<h2>`. 예: "TO CAMP 16기에서 Frontend 개발자로 성장하세요!" |
| 설명 | `description` | 필수, 1~150자 | `<p>` |
| 이동 링크 | `linkUrl` | **선택**. `https://` 또는 `/`로 시작 | 있으면 배너 전체가 링크, 없으면 눌러도 이동하지 않음 |

- 문구는 평문이다(HTML 없음). **제목만 줄바꿈을 쓸 수 있다**(2026-12-29 PM 결정. 줄바꿈이 없던 2026-12-16 결정을 바꿈). 제목은 여러 줄 입력칸(`TextareaField`)에서 Enter로 줄을 바꾸고, web 배너와 미리보기에 PC·모바일 똑같이 보인다. 줄바꿈도 60자에 1자로 센다. 배너 목록은 줄바꿈을 띄어쓰기로 이어 보여 준다. 소제목과 설명은 한 줄 입력칸이다. 서버는 줄바꿈을 따로 막지 않는다.
- 사용자 화면: `isActive`인 배너를 `order` 순으로, 2장 이상이면 슬라이더.

## 뉴스·인터뷰 상태

| 현재 | 동작 | 다음 |
| --- | --- | --- |
| (없음) | 임시저장 | DRAFT |
| (없음) / DRAFT | 게시 | PUBLISHED (`publishedAt` 처음 1회 설정) |
| PUBLISHED | 비공개 | HIDDEN (`hiddenAt`에 지금 시각) |
| HIDDEN | 다시 게시 | PUBLISHED (`publishedAt` 유지, `hiddenAt` 지움) |
| 모든 상태 | 수정 | 상태 유지 (`publishedAt`·`hiddenAt`도 그대로) |
| 모든 상태 | 삭제 | 문서 삭제 + 본문·썸네일 이미지 R2 삭제 |

- 편집 화면(ADM-15)의 버튼 (2026-12-24 PM 결정)
  - 오른쪽 아래: 새 글은 "등록"·"취소", 수정은 "저장"·"취소". "등록"은 바로 게시하고, "저장"은 공개 상태를 바꾸지 않는다. "취소"는 확인창 없이 목록으로 간다.
  - 제목 줄 오른쪽: 새 글은 "임시저장"·"미리보기", 수정은 "삭제"·"미리보기"·상태 변경("게시" / "비공개 처리" / "다시 게시").
- 목록 화면(ADM-14): "글쓰기"는 필터 줄 오른쪽 끝, 검색창은 상태 필터 옆에 둔다 (2026-12-24 PM 결정)
- 편집 화면(ADM-15) 동작 (2026-12-21 PM 결정)
  - 비공개 글은 `hiddenAt`으로 "비공개 처리 2026-12-12"처럼 비공개로 바꾼 날짜를 보인다. 값이 없으면(이 필드가 생기기 전에 비공개한 글) 날짜를 그리지 않는다.
  - 새 글(`/cms/posts/new`)은 저장하면 그 글의 수정 화면(`/cms/posts/[id]`)으로 바꿔 이동하고, 수정은 그 화면에 그대로 있는다.
  - 삭제 확인창: "글을 삭제하시겠습니까? 삭제한 글은 되돌릴 수 없습니다." 목록(ADM-14)의 삭제도 같다.
  - 저장된 썸네일은 다른 이미지로 바꾸기만 한다. 썸네일만 지우는 버튼은 1차에 두지 않는다(API는 `thumbnailKey: null`을 받는다).
- 미리보기: 저장 전 내용도 미리보기 가능. "미리보기"를 누르면 **브라우저 새 탭**이 열리고, 관리자 메뉴 없이 **창 전체 너비**로 사용자 화면(WEB-05·06 상세)과 같은 모양을 보여 준다 (2026-12-16 PM 결정).
  - 경로는 admin 앱의 `/cms/preview`(admin+). 관리자 공통 레이아웃(사이드바·상단) 밖에 둔다. **사용자 화면과 같은 렌더링 컴포넌트**(`packages/ui`)를 쓴다. web 상세에서 글 카드(제목·뱃지·날짜·썸네일·본문)만 `@repo/ui`로 옮기고, 데이터 조회·목록 링크·404 처리는 web에 둔다 (2026-12-21 PM 결정). 맨 위에 "미리보기 · 아직 게시된 화면이 아닙니다." 줄만 더하고 사이트 헤더·푸터는 넣지 않는다.
  - 서버에 저장하지 않는다(새 API 없음). 지금 편집 중인 제목·본문·기수 뱃지·대표 이미지 주소를 브라우저 안에서 새 탭으로 넘긴다. 예: 같은 출처의 `sessionStorage`에 넣고 `window.open`(새 탭이 열릴 때 복사됨). 에디터 HTML은 게시 화면과 같은 sanitize를 거쳐 그린다.
  - 미리보기의 뱃지와 날짜(2026-12-22 PM 결정): 기수 뱃지는 지금 고른 기수의 `courseCode`와 `number`("FE 16", 04번 `GET /api/cohorts`), 날짜는 `publishedAt`이 있으면 그 날짜, 없으면 오늘, NEW는 상세 응답의 `isNew`(아직 저장하지 않은 새 뉴스는 붙이고 인터뷰는 붙이지 않는다).
  - 편집 화면은 그대로 남아 입력한 내용이 사라지지 않는다. 주소로 직접 들어와 보여 줄 내용이 없으면 "미리볼 내용이 없습니다. 편집 화면에서 미리보기를 눌러 주세요."
- MUST: `contentHtml`은 서버에서 sanitize(허용 태그 목록 방식) 후 저장하고, 홈페이지에서 보여 줄 때 한 번 더 sanitize한다(게시판과 같게 통일, 2026-12-29 PM 결정). admin도 web과 같은 `isomorphic-dompurify`를 쓰고(그 안의 `jsdom`은 루트 pnpm overrides로 `26.1.0`에 고정한다. 31은 Vercel에서 불러와지지 않아 게시판이 500이었다. 올리지 않는다, 2026-12-17 PM 결정, #188. 이 버전이 쓰는 `parse5` 7.3.0은 짝이 맞지 않는 글자에서 오류가 나므로, sanitize 전에 `toWellFormed()`로 바꾼다. 게시판도 같다, 2026-12-29 PM 결정), `style` 허용 값 검사 `filterPostStyle`은 두 앱이 같이 쓰도록 `@repo/ui`에 둔다(2026-12-16). 직접 올린 이미지(`temp/`·`cms/`·`seed/` 키)가 아닌 `<img>`는 지운다.
- 본문 이미지와 `imageKeys`가 다르면 게시판(10번)과 같다: 둘 다에 있는 키만 저장하고 본문에만 있는 `<img>`는 지운다. **이 글이 이미 가진 키가 아닌 `cms/`·`seed/` 키는 400 `INVALID_UPLOAD`**(12번 문구). 썸네일 `thumbnailKey`와 배너 `imageKey`도 같다: 새 이미지(`temp/`)이거나 그 글·배너가 지금 쓰는 키여야 한다. 다른 글의 이미지를 가리키면 삭제할 때 그 파일까지 지워지기 때문이다(2026-12-16).
- 게시물 수 제한 없음.
- 본문 글자 수(태그 제외)와 본문 이미지 수는 게시판과 같은 `@repo/utils`의 `getHtmlTextLength`·`countHtmlImages`로 센다(2026-12-13).
- 카드 `excerpt`는 `@repo/utils`의 `getHtmlText`(태그를 빼고 `&amp;` 같은 문자를 되돌린 텍스트. `getHtmlTextLength`도 이 함수를 쓴다)로 만든다. 문단(`p`·`h2`·`h3`·`li`·`blockquote`·`br`) 사이는 공백 하나로 띄우고 이어진 공백은 하나로 줄인다. 100자는 글자 단위로 세고(이모지가 반으로 잘리지 않게), 넘으면 끝 공백을 지운 뒤 `…`를 붙인다(2026-12-16 PM 결정).
- 이미지: 본문 이미지 **글당 5장**, 썸네일 1장. 모두 jpg·png·webp, **긴 변 1920px·짧은 변 1080px 이하, 10MB 이하**(12번 관리자 업로드). 에디터 툴바 이미지 버튼 옆에 첨부 수 "n/5"를 보이고, 6장째는 "이미지는 5장까지 첨부할 수 있습니다"(게시판과 같음).
- 메인 홈: 후기(인터뷰) **최신순 4개**(`limit=4`, `HOME_INTERVIEW_COUNT`), 뉴스 **최신순 6개**(`limit=6`, `HOME_NEWS_COUNT`) (2026-12-20 PM 결정). 후기는 게시된 인터뷰 전체 중 최신 4개.
- 에디터: Tiptap(게시판과 공용 컴포넌트, `packages/ui`). CMS에서는 게시판 기능(굵게·기울임·목록·링크·이미지·글꼴·글자 크기·글자 색·배경색·정렬, 10번)에 제목(H2·H3)·인용을 더 연다. 에디터 서식이 모두 읽기 화면에 그대로 보여야 하는 규칙(10번 "게시판 규칙")도 같고, CMS sanitize는 `h2`·`h3`·`blockquote`도 허용한다. 이미지 삽입은 12번 관리자 업로드 사용. 제목·인용은 `RichTextEditor`의 `features`에 더하고 기본값은 꺼서 게시판에는 보이지 않게 한다. 저장할 때 본문에 남은 이미지 키를 고르는 `collectImageKeys`는 web에서 `@repo/utils`로 옮겨 같이 쓴다. 게시판의 이미지 주소 검사 `isBoardImageSrc`는 `cms/` 주소를 막으므로 CMS에 그대로 쓰지 않는다 (2026-12-21 PM 결정).

## 카드 뱃지 (2026-12-15 PM 결정)

- 후기(WEB-05)와 뉴스(WEB-06) 목록은 **같은 카드 모양**, 페이지당 **8개**(`CMS_PAGE_SIZE`, 이전 10개).
  - 두 목록과 메인 홈의 후기(WEB-01)는 **카드 컴포넌트 하나**를 같이 쓴다. 모양은 후기 목록 시안을 따른다: 이미지 높이 150, 뱃지는 이미지 위 왼쪽(12px), 제목은 PC 2줄·모바일 3줄까지, 날짜는 카드 아래. 뉴스 시안의 이미지 없는 줄 목록은 쓰지 않는다. 카드와 상세의 제목은 단어 중간에서 줄을 바꾸지 않는다(`break-keep`, 게시판 목록·상세 제목도 같다)(2026-12-21 PM 결정).
- **인터뷰 → 기수 뱃지만.** 관리자가 인터뷰를 쓸 때 기수(`cohortId`)를 **꼭 고른다**(임시저장 포함). 뉴스는 기수를 받지 않는다. 뱃지 문구는 서버가 `<과정 code> <기수 number>`로 만든다(예: 과정 `FE`, 기수 16 → `"FE 16"`).
  - web·admin이 같은 규칙을 쓰도록 `packages/db`의 `getCohortBadges`(`services/cms`) 한 곳에서 만든다. 목록은 카드들의 `cohortId`를 모아 한 번에 조회한다(2026-12-16 PM 결정).
  - 인터뷰의 기수나 그 과정을 찾을 수 없으면 `cohortBadge`는 `null`이다(2026-12-16 PM 결정).
  - 기수 선택 목록은 04번 `GET /api/cohorts`(전체 관리자, 모든 기수)를 그대로 쓴다. 기수는 삭제하지 않으므로 연결이 끊기지 않는다.
- **뉴스 → "NEW" 뱃지만.** 서버 시각 기준 **`publishedAt`(처음 게시한 시각)부터 30일**(`NEWS_NEW_BADGE_DAYS`)이 지나지 않았으면 `isNew: true`. 게시한 적 없는 뉴스(관리자 응답)는 `true`, 인터뷰는 항상 `false`(2026-12-22 PM 결정, 기준을 `createdAt`에서 바꿈). 판단은 서버가 하고(00번 "시간"), 화면은 값을 그대로 그린다. web·admin이 `@repo/db/constants`의 `isNewCmsPost` 하나를 같이 쓴다.
- 뱃지는 카드 타입 `CmsPostCard`에 있으므로 메인 최신 글(WEB-01), 목록·상세(WEB-05·06), 기수 상세 템플릿의 인터뷰 3개(WEB-02, 04번)에 모두 같이 보인다. 관리자 목록(ADM-14)도 기수 뱃지를 보인다.

## API

### web (공개, PUBLISHED만)

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| GET | `/api/banners` | 활성 배너 |
| GET | `/api/cms-posts?type=NEWS|INTERVIEW&page=&q=` | 목록 (`publishedAt` 내림차순, 페이지당 8개, 2026-12-15). 메인 최신 n개는 `limit=n`. `q`는 **제목** 부분 일치 검색(00번 검색어 규칙, 2026-12-14) |
| GET | `/api/cms-posts/[id]` | 상세. DRAFT·HIDDEN이면 404 |

### admin

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| GET/POST | `/api/banners` | admin+ | |
| PATCH/DELETE | `/api/banners/[id]` | admin+ | |
| PUT | `/api/banners/order` | admin+ | 순서 일괄 저장 |
| GET/POST | `/api/cms-posts` | admin+ | POST `CreateCmsPostRequest`(아래) |
| GET | `/api/cms-posts/[id]` | admin+ | 상세(수정 폼, 모든 상태) |
| PATCH | `/api/cms-posts/[id]` | admin+ | 내용 수정 |
| POST | `/api/cms-posts/[id]/publish` · `/hide` | admin+ | 상태 전이 |
| DELETE | `/api/cms-posts/[id]` | admin+ | |

## 입력 오류 문구 (2026-12-16)

서버 400 `fields`와 화면이 같은 문구를 쓴다.

| 입력 | 빈 값 | 길이 초과 |
| --- | --- | --- |
| 배너 PC 배경 이미지 | "PC 배경 이미지를 올려 주세요." | - |
| 배너 모바일 배경 이미지 | "모바일 배경 이미지를 올려 주세요." | - |
| 배너 대체 텍스트 | "대체 텍스트를 입력해 주세요." | "대체 텍스트는 100자 이내로 입력해 주세요." |
| 배너 소제목 | "소제목을 입력해 주세요." | "소제목은 50자 이내로 입력해 주세요." |
| 배너 제목 | "제목을 입력해 주세요." | "제목은 60자 이내로 입력해 주세요." |
| 배너 설명 | "설명을 입력해 주세요." | "설명은 150자 이내로 입력해 주세요." |
| 배너 이동 링크 | (선택) | "링크는 500자 이내로 입력해 주세요." 형식은 "링크는 'https://' 또는 '/'로 시작해야 합니다." |
| 글 제목 | "제목을 입력해 주세요." | "제목은 100자 이내로 입력해 주세요." |
| 글 본문 | "본문을 입력해 주세요."(sanitize 뒤 글자가 없을 때도) | "본문은 20,000자 이내로 입력해 주세요." |
| 글 본문 이미지 | - | "이미지는 5장까지 첨부할 수 있습니다" |

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법". `CmsPostCard`는 web 04번 템플릿도 쓰지만 같은 앱이라 `apps/web/src/lib/schema/cms/`, admin은 `apps/admin/src/lib/schema/cms/`·`banners/`.

### web

```ts
type Banner = {
  mobileImageUrl: PublicUrl   // 모바일 이미지가 없으면 서버가 imageUrl과 같은 값을 준다 (2026-12-22)
  id: Id
  imageUrl: PublicUrl
  alt: string
  subtitle: string
  title: string
  description: string
  linkUrl: string | null    // null이면 눌러도 이동하지 않음
  textColor: 'DARK' | 'LIGHT'  // 값이 없는 옛 문서는 DARK (2026-12-23)
}

type CmsPostType = 'NEWS' | 'INTERVIEW'

type CmsPostCard = {
  id: Id
  type: CmsPostType
  title: string
  thumbnailUrl: PublicUrl | null   // 없으면 화면 기본 이미지
  excerpt: string           // 본문 텍스트 앞 100자(태그 제거, 문단 사이 공백, 문자 되돌림, 넘으면 끝에 …, 2026-12-16)
  publishedAt: IsoDateTime
  cohortBadge: string | null  // INTERVIEW만 '<과정 code> <기수 number>'(예: 'FE 16'), NEWS와 기수를 찾을 수 없는 INTERVIEW는 null (2026-12-15, 2026-12-16)
  isNew: boolean            // NEWS이고 publishedAt부터 30일(NEWS_NEW_BADGE_DAYS) 전이면 true, INTERVIEW는 false (2026-12-22 PM 결정)
}
type CmsPostDetail = CmsPostCard & {
  contentHtml: string       // 표시용 HTML (toDisplayHtml)
}
type CmsPostListQuery = {
  type: CmsPostType
  page?: number
  limit?: number            // 1~8, 기본 8(CMS_PAGE_SIZE, 2026-12-15). 메인 홈은 후기 limit=4(HOME_INTERVIEW_COUNT)·뉴스 limit=6(HOME_NEWS_COUNT)
  q?: string                // 제목 부분 일치(00번 검색어 규칙, optionalQueryText). 게시 중인 글 안에서만 찾는다(2026-12-14)
}
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/banners` | | `Banner[]` (활성, `order` 순) | |
| `GET /api/cms-posts` | `CmsPostListQuery` | `Page<CmsPostCard>` (`publishedAt` 내림차순) | 400 |
| `GET /api/cms-posts/[id]` | | `CmsPostDetail` | 404 (DRAFT·HIDDEN 포함) |

### admin

```ts
type AdminBanner = {
  id: Id
  imageKey: StorageKey
  imageUrl: PublicUrl
  mobileImageKey: StorageKey | null  // 모바일 이미지가 없는 옛 문서만 null (2026-12-23)
  mobileImageUrl: PublicUrl | null
  textColor: 'DARK' | 'LIGHT'
  alt: string
  subtitle: string
  title: string
  description: string
  linkUrl: string | null
  order: number
  isActive: boolean
  createdAt: IsoDateTime
}
type BannerRequest = {
  imageKey: StorageKey      // PC. 새 이미지 'temp/...', 기존 'cms/...'
  mobileImageKey: StorageKey  // 모바일. 규칙은 imageKey와 같음 (2026-12-23)
  textColor: 'DARK' | 'LIGHT'
  alt: string               // trim 1~100자 (BANNER_ALT_MAX_LENGTH)
  subtitle: string          // trim 1~50자 (2026-12-16)
  title: string             // trim 1~60자
  description: string       // trim 1~150자
  linkUrl: string | null    // 'https://...' 또는 '/'로 시작하는 사이트 안 경로, 500자 이하
  isActive: boolean
}
type UpdateBannerRequest = Partial<BannerRequest>
type BannerOrderRequest = { ids: Id[] }   // 모든 배너 id를 빠짐없이, 화면 순서대로

type CmsPostStatus = 'DRAFT' | 'PUBLISHED' | 'HIDDEN'
type AdminCmsPostListItem = {
  id: Id
  type: CmsPostType
  title: string
  status: CmsPostStatus
  thumbnailUrl: PublicUrl | null
  publishedAt: IsoDateTime | null
  updatedAt: IsoDateTime
  author: AdminRef
  cohortBadge: string | null  // web CmsPostCard와 같은 규칙 (2026-12-15)
}
type AdminCmsPostListQuery = AdminPageQuery & {
  type?: CmsPostType
  status?: CmsPostStatus
  q?: string                // 제목 부분 일치
}
type AdminCmsPostDetail = AdminCmsPostListItem & {
  contentHtml: string       // 에디터 로드용 표시 HTML
  imageKeys: StorageKey[]
  thumbnailKey: StorageKey | null
  cohortId: Id | null       // 편집 폼의 기수 선택값. NEWS는 null (2026-12-15)
  isNew: boolean            // 미리보기의 NEW 뱃지. web CmsPostCard와 같은 규칙, 게시한 적 없는 NEWS는 true (2026-12-22 PM 결정)
  hiddenAt: IsoDateTime | null  // 비공개로 바꾼 시각. HIDDEN이 아니거나 기록이 없으면 null (2026-12-21 PM 결정)
}
type CmsPostRequest = {
  type: CmsPostType
  title: string             // trim 1~100자
  contentHtml: string       // 텍스트 1~20,000자, <img> 5개 이하. 서버 sanitize + toStorageHtml
  imageKeys: StorageKey[]   // 0~5개 (CMS_IMAGE_MAX)
  thumbnailKey: StorageKey | null
  cohortId: Id | null       // INTERVIEW는 필수(null이면 "기수를 선택해 주세요."), NEWS는 null만 허용 (2026-12-15)
}
type CreateCmsPostRequest = CmsPostRequest & { action: 'DRAFT' | 'PUBLISH' }
type UpdateCmsPostRequest = CmsPostRequest  // 전체 교체(유형 변경 포함), 상태는 그대로
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `GET /api/banners` | | `AdminBanner[]` (`order` 순) | |
| `POST /api/banners` | `BannerRequest` | 201 `AdminBanner` (맨 뒤 순서) | 400(`INVALID_UPLOAD` 포함), 409 `BANNER_LIMIT` "배너는 최대 8장까지 등록할 수 있습니다" |
| `PATCH /api/banners/[id]` | `UpdateBannerRequest` | `AdminBanner` | 400, 404 |
| `DELETE /api/banners/[id]` | | `Ok` | 404 |
| `PUT /api/banners/order` | `BannerOrderRequest` | `AdminBanner[]` | 400 `ORDER_MISMATCH` "배너 목록이 바뀌었습니다. 새로고침 후 다시 시도해 주세요." |
| `GET /api/cms-posts` | `AdminCmsPostListQuery` | `Page<AdminCmsPostListItem>` (수정일 내림차순) | 400 |
| `GET /api/cms-posts/[id]` | | `AdminCmsPostDetail` | 404 |
| `POST /api/cms-posts` | `CreateCmsPostRequest` | 201 `AdminCmsPostDetail` | 400(`cohortId`: INTERVIEW인데 null이면 "기수를 선택해 주세요.", NEWS인데 값이 있으면 "뉴스에는 기수를 지정할 수 없습니다.", 없는 기수면 "존재하지 않는 기수입니다.", 2026-12-15) |
| `PATCH /api/cms-posts/[id]` | `UpdateCmsPostRequest` | `AdminCmsPostDetail` | 400(POST와 같은 `cohortId` 규칙), 404 |
| `POST /api/cms-posts/[id]/publish` | | `AdminCmsPostDetail` | 404, 409 `INVALID_TRANSITION` "이 상태에서는 할 수 없는 작업입니다." |
| `POST /api/cms-posts/[id]/hide` | | `AdminCmsPostDetail` | 404, 409 `INVALID_TRANSITION` |
| `DELETE /api/cms-posts/[id]` | | `Ok` | 404 |

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: web(공개 `/api/banners`, `/api/cms-posts`), admin(`/api/banners/...`, `/api/cms-posts/...`).
- **이 명세 API 표의 BE(web·admin)는 모두 dev에 있다(#173, #178, 2026-12-16).** 새 FE 작업은 MSW 없이 이 BE 코드에 맞춘다. 이미 있는 web MSW 핸들러(`apps/web/src/mocks/handlers/cms.ts`)는 지우지 않는다.
- 이미지 업로드는 12번 `POST /api/uploads/admin`을 거친다(dev에 있음).
- ADM-15 미리보기의 sanitize는 `sanitizeCmsHtml`(`@repo/ui/html`)을 쓴다. 저장, 미리보기, 홈페이지 상세가 같은 함수를 쓴다(2026-12-29 PM 결정). 다른 사이트 주소의 이미지는 이 함수가 아니라 저장할 때 서버가 지운다.

## 완료 기준

- [ ] 9번째 배너 생성은 409.
- [ ] 배너에 PC 이미지·모바일 이미지·글자 색·소제목·제목·설명·대체 텍스트 중 하나라도 비면 400. 링크는 비워도 저장된다.
- [ ] 저장하지 않은 글도 "미리보기"를 누르면 새 탭에 창 전체로 보이고, 편집 화면의 내용은 그대로다.
- [ ] 순서 저장 후 사용자 화면 슬라이더 순서가 같다.
- [ ] 배너 이미지를 바꾸거나 배너를 지우면 PC·모바일의 옛 이미지가 R2에서 지워진다.
- [ ] 배너 등록·수정 페이지에서 입력한 소제목·제목·설명과 고른 글자 색이 저장하기 전에 PC·모바일 미리보기에 바로 보이고, 글자와 여백이 web 배너와 같은 비율이다.
- [ ] 배너 제목에서 Enter로 줄을 바꾸면 미리보기와 메인 홈 배너에 같은 자리에서 줄이 바뀐다.
- [ ] 키보드만으로 배너 순서를 바꿀 수 있다.
- [ ] HIDDEN·DRAFT 글은 web 목록·상세에서 보이지 않는다(상세는 404).
- [ ] web 뉴스·후기 목록은 페이지당 8개, 글이 없으면 "아직 작성된 글이 없습니다." `limit` 9 이상은 400.
- [ ] 인터뷰를 기수 없이 저장(임시저장 포함)하면 400 `fields.cohortId` "기수를 선택해 주세요." 뉴스에 기수를 보내면 400.
- [ ] 인터뷰 카드 `cohortBadge`는 `"<과정 code> <기수 number>"`(예: "FE 16"), 뉴스와 기수를 찾을 수 없는 인터뷰는 null.
- [ ] 카드 `excerpt`는 문단 사이를 띄우고 `&amp;` 같은 문자를 되돌린다(`<h2>제목</h2><p>A &amp; B</p>` → `제목 A & B`).
- [ ] 뉴스 `isNew`는 `publishedAt`이 서버 시각 기준 30일 안이면 true, 30일이 지나면 false. 관리자 상세에서 게시한 적 없는 뉴스는 true. 인터뷰는 항상 false.
- [ ] web 목록 `q`는 같은 `type`의 게시 중인 글 제목에서만 찾는다(대소문자 무시, 정규식 특수문자는 글자로 취급). DRAFT·HIDDEN 글은 제목이 맞아도 나오지 않는다. 51자 이상은 400.
- [ ] 검색 결과가 없으면 "검색 결과가 없습니다." + "전체 목록 보기"(검색어를 지운 목록).
- [ ] `<script>`, `onerror=` 등이 포함된 HTML은 저장 시 제거된다.
- [ ] 다시 게시해도 `publishedAt`이 바뀌지 않는다.
- [ ] 비공개로 바꾸면 `hiddenAt`이 생기고, 비공개 글을 수정해도 그대로이며, 다시 게시하면 null이다.

## TBD

없음(2026-12-11 확정).
