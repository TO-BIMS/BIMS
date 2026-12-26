# 18. 홍보 사이트 T/O · 기획 페이지

> 출처: 콘텐츠 기획서 11장(홍보 홈페이지 T/O) · 화면설계서 브리프 ABT-00~04. 제작 순서는 프로젝트 마지막.

## 범위

- apps/about, 주소 **about.bims.kr**(web `bims.kr`의 서브도메인). 인증 없음, DB 없음. bims.kr 도메인의 로그인 쿠키가 전송되지만 읽지 않는다. 모든 페이지는 빌드 때 정적으로 만든다(SSG).
- 페이지: `/`(랜딩), `/planning`(기획 목록), `/planning/[doc]`(문서 상세).
- 공통 헤더: 로고, 소개(`/`), 기획(`/planning`), 데모 바로가기(web 주소), GitHub. 현재 메뉴 강조, 모바일은 햄버거 메뉴.

## 랜딩 문구

- 팀 소개와 FAQ·문의 원문은 `docs/planning/about-texts.md`(2026-12-14). 문장을 바꾸지 않는다. 랜딩 안 상수로 옮겨 쓴다(빌드 때 읽는 기획 문서 목록에는 넣지 않는다).

## 기획 문서

| doc | 원본 | 표시 |
| --- | --- | --- |
| `conventions` | `docs/planning/dev-guide.md` | 마크다운 렌더링 + 목차 + PDF |
| `content-plan` | `docs/planning/content-plan.md` | 마크다운 렌더링 + 목차 + PDF |
| `wireframe` | Figma 화면설계서 | Figma 임베드(iframe) + 대표 화면 캡처 + Figma 링크 |

- 문서 목록·순서·메타데이터(제목, 한 줄 설명, 버전, 수정일, 원본 경로, PDF 경로)는 apps/about 안의 상수 하나로 관리한다. 공유 패키지에 두지 않는다.
- 원본은 저장소의 `docs/planning/*.md`를 빌드 때 `fs`로 읽는다(Server Component + `generateStaticParams`). 사본을 apps/about에 복사해 두지 않는다. 문서를 고치면 재배포로 반영된다.
  - Vercel 프로젝트 Root Directory가 `apps/about`이므로 "Include files outside the root directory in the Build Step"이 켜져 있어야 `../../docs`를 읽을 수 있다.
- 마크다운 렌더링: `react-markdown` + `remark-gfm`(표). 제목에는 `rehype-slug`로 id를 붙여 목차 링크로 쓴다. HTML 원문 렌더링(`rehype-raw`)은 쓰지 않는다.
- 목차: 본문의 h2·h3에서 만든다. 데스크톱은 왼쪽 고정, 모바일은 상단 접이식. 현재 보고 있는 제목 강조.
- PDF: 기획 문서 PDF를 `apps/about/public/planning/`에 두고 내려받기 링크로 연결한다.
- 없는 `doc`은 404(`dynamicParams = false`).
- 공개 전 확인: 기획 문서에 비밀값(키, 비밀번호, 내부 주소)이 없어야 한다. 데모 계정 정보는 랜딩의 데모 안내에만 두고, 관리자 비밀번호는 거기에도 적지 않는다(17번, 2026-12-27 PM 결정).

## 완료 기준

- [ ] 헤더의 "기획"을 누르면 `/planning`에 문서 카드 3개가 작업 순서대로 보인다.
- [ ] `/planning/content-plan`에서 표가 깨지지 않고, 목차를 누르면 해당 제목으로 이동한다.
- [ ] `docs/planning/content-plan.md`를 고치고 다시 빌드하면 홍보 사이트 본문에도 반영된다.
- [ ] `/planning/unknown`은 404.
- [ ] 랜딩의 기획 문서 미리보기 카드를 누르면 해당 문서 상세로 간다.
- [ ] T/O에서 신청 화면으로 가는 버튼을 누르면 `trackEvent('apply_click')`를 보낸다.

## TBD

없음(2026-12-11 확정). Figma 파일은 "링크가 있는 모든 사용자 보기 가능"으로 공개해 임베드한다. 대표 화면 캡처는 web·qr·admin 각 2~3개를 홍보 사이트 작업 때 PM이 고른다.
