<div class="cover" markdown="1">

<p class="eyebrow">이스트캠프 FE 16기 · 파이널 팀 프로젝트</p>

# BIMS 팀 개발 가이드

<p class="subtitle">Git 협업 · 자동 검사 · 배포 · 구조 · 백엔드 규칙</p>

<p class="meta">v3.8 · 2026-12-14 · 기술 스택 확정 반영(Tiptap·Recharts·exceljs·@react-pdf/renderer), 이미지 한도, 보고서 형식 PDF·Excel, 관리자 비밀번호는 super_admin만 변경, 닉네임 대소문자 무시, Resend 도메인 인증 완료 · 데모 초기화 Vercel Cron(2026-12-18 변경), GA4 이벤트 6개·속성 설정 확정, Sentry IP·위치 미기록, pnpm minimumReleaseAge, 배포 기준 세부, dev 병합 방식 Merge commit, Sentry admin 포함·dataCollection, 배포 대상 앱 판단 기준, 화살표 함수 지향, 커스텀 훅 위치(hooks/<관심사>), 관심사 폴더·named export·barrel 규칙, FE 요청 함수 위치, 콘텐츠 기획서 v1.0 기준 · 도메인 bims.kr, 홍보 사이트 앱 about, 앱별 Secret·Variable 분리, R2 버킷 4개·이미지 주소 cdn.bims.kr·DNS 관리 Cloudflare, 회원 비밀번호·닉네임 규칙·관리자 세션 12시간, Better Auth 로컬 쿠키 규칙, 데모 계정 정책(관리자 계정은 공개 데모 3개뿐·데모 계정 보호)·`pnpm seed` 사용 규칙, Draft PR Preview 배포</p>

<div class="cover-box" markdown="1">

**처음이라면 이것만 읽으세요**

1. **1부 시작하기**: 개발환경을 세팅하고 하루 작업 흐름을 익혀요.
2. **부록 A 용어 사전**: 모르는 단어가 나오면 여기서 찾아요.
3. 나머지는 해당 작업을 할 때 펼쳐 보면 돼요.

</div>

<div class="cover-box" markdown="1">

**이 문서를 읽는 법**

각 규칙은 **What**(무엇인가) · **Why**(왜 이렇게 하나) · **How**(어떻게 하나)로 정리했어요. How만 따라 해도 작업은 할 수 있지만, Why를 알면 규칙이 훨씬 덜 귀찮게 느껴져요. 장마다 맨 위의 **핵심 규칙** 상자만 읽어도 지켜야 할 것은 다 알 수 있어요.

</div>

</div>

<div class="toc" markdown="1">

## 목차

| | 장 | 내용 |
| --- | --- | --- |
| **0부** | 0. 프로젝트 한눈에 보기 | 앱 구성, 주소, 데이터 흐름 |
| **1부 시작하기** | 1. 개발환경 세팅 | pnpm, Node, 에디터 |
| | 2. 하루 작업 흐름 | Issue부터 병합까지 8단계 |
| **2부 협업 규칙** | 3. Git 브랜치 전략 | main · dev · Feature, 병합 방식, 보호 규칙 |
| | 4. Pull Request와 리뷰 | Draft PR, 템플릿, console.log, 리뷰 |
| | 5. 일정관리와 알림 | GitHub Issues, Discord |
| **3부 품질과 배포** | 6. 자동 검사와 테스트 | Husky, CI, 테스트 방침 |
| | 7. 배포 환경 | Preview · Staging · Production · Storybook |
| **4부 구조와 기술** | 8. 모노레포 구조 | 폴더, import 규칙, 포트 |
| | 9. 기술 스택 | 라이브러리별 역할 |
| | 10. 앱 내부 구조와 코드 스타일 | 폴더, ESLint, Prettier·import 순서, Tailwind px 규칙 |
| **5부 백엔드 규칙** | 11. DB와 환경 | 개발·운영 DB, 회원과 수강생 데이터 |
| | 12. 로그인 | web ↔ qr 공유, admin 분리 |
| | 13. 파일 업로드와 삭제 | R2, 회원 업로드와 신청 첨부, 삭제 시점 |
| | 14. 이메일 발송 | 메일 6종, 환경별 동작, 개발 중 링크 확인 |
| | 15. QR 출결 | 모의 구현 흐름 |
| | 16. 데모 운영 | 24시간 초기화 (1차, 후반 적용) |
| **6부 운영** | 17. 분석 · 에러 · 개인정보 | GA4, Sentry, 약관·동의 |
| | 18. 자주 겪는 문제 | FAQ |
| **부록** | A. 용어 사전 | |
| | B. PM 설정 참고 | 저장소, CI/CD, Secrets, DB·스토리지 |

</div>

<div class="part" markdown="1">
<p class="part-no">0부</p>

## 0. 프로젝트 한눈에 보기

</div>

BIMS는 부트캠프 운영(모집 → 신청 → 선발 → 수강생 관리 → 출결 → 보고)을 하나로 관리하는 시스템이고, T/O는 이 프로젝트를 소개하는 홍보 사이트예요. 저장소 하나(모노레포)에 아래 5개 앱이 들어 있어요.

| 앱 | 폴더 | 누가 쓰나 | 주소 (예시) | 로컬 포트 |
| --- | --- | --- | --- | --- |
| BIMS 사용자 홈페이지 (데모 부트캠프 **T/O Camp**) | `apps/web` | 방문자, 회원, 수강생 | bims.kr | 3000 |
| BIMS 관리자 시스템 | `apps/admin` | super_admin, admin, manager | admin.bims.kr | 3001 |
| QR 출결 페이지 | `apps/qr` | 수강생 | qr.bims.kr | 3002 |
| 홍보 사이트 T/O | `apps/about` | 방문자 | about.bims.kr | 3003 |
| Storybook | `apps/storybook` | 팀, 디자이너 | storybook.bims.kr | 6006 |

<p class="note">BIMS는 제품 이름, T/O Camp는 사용자 홈페이지와 메일에 보이는 데모 부트캠프 이름이에요. 도메인은 호스팅KR에서 구매한 **bims.kr**로 확정했어요. 사용자 홈페이지가 bims.kr이고, 나머지 앱은 모두 그 서브도메인이에요. 도메인 등록은 호스팅KR, DNS 관리는 Cloudflare예요(R2 이미지 주소 cdn.bims.kr 연결 때문). DNS 레코드 추가는 Cloudflare에서 해요.</p>

<div class="callout info" markdown="1">

**세 앱이 같은 DB를 써요**

web, admin, qr은 같은 MongoDB를 쓰고, 화면만 나뉘어 있어요. 예를 들어 수강생이 qr에서 QR을 스캔하면 출결 기록이 DB에 쌓이고, 관리자는 admin에서 그 기록을 바로 봐요. 로그인은 web과 qr이 공유하고, admin은 관리자 전용 로그인을 따로 써요.

</div>

<div class="callout info" markdown="1">

**QR 페이지는 앱이 아니라 웹페이지예요**

`qr.bims.kr`은 BIMS 홈페이지의 서브도메인 웹페이지예요. 실제 납품에서는 모든 국비 부트캠프가 고용노동부가 제공하는 QR 출결 앱을 써야 해서, 이 페이지는 "QR 스캔 → 출결이 관리자 화면에 자동 반영"되는 흐름을 보여 주기 위한 **모의 구현(mock)**이에요.

</div>

<div class="part" markdown="1">
<p class="part-no">1부 · 시작하기</p>

## 1. 개발환경 세팅

</div>

<div class="rules" markdown="1">

**핵심 규칙**

- 패키지 매니저는 **pnpm만** 써요. `npm install`은 막혀 있어요.
- Node.js 버전은 `.nvmrc`를 따라요.
- `package.json`을 바꿨다면 `pnpm-lock.yaml`도 같이 커밋해요.

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">pnpm</p>

**What** npm, yarn 같은 패키지 설치 도구예요. 명령어도 거의 같아요.

**Why** npm은 `package.json`에 적지 않은 패키지도 우연히 import되는 경우가 있어요("유령 의존성"). 그러면 내 PC에선 되다가 어느 날 갑자기 빌드가 깨져요. pnpm은 적어 둔 패키지만 쓸 수 있게 막아서 이런 실수를 설치 단계에서 알려 줘요. 설치가 빠르고 PC 용량도 아껴요.

**How** `npm install -g pnpm`으로 한 번 설치해요. nvm을 쓴다면 저장소 폴더에서 `nvm use`를 실행하면 Node 버전이 맞춰져요. 실수로 `npm install`을 쳤다면 `pnpm install`로 다시 하면 돼요.

</div>

### 처음 세팅 순서

```
git clone <저장소 주소>
pnpm install     # 패키지 설치 + Husky 자동 설치
pnpm dev         # 전체 앱 개발 서버 실행
```

로컬 환경 변수는 각 앱의 `.env.example`을 복사해 `.env.local`을 만들고, PM에게 받은 **development 값**만 넣어요. `.env` 파일은 절대 커밋하지 않아요.

### 자주 쓰는 명령어

| 하고 싶은 일 | 명령어 |
| --- | --- |
| 특정 앱에 패키지 설치 | `pnpm --filter web add axios` |
| 개발용 패키지 설치 | `pnpm --filter web add -D 패키지명` |
| 패키지 삭제 | `pnpm --filter web remove 패키지명` |
| 전체 앱 개발 서버 | `pnpm dev` |
| 특정 앱만 개발 서버 | `pnpm --filter admin dev` |
| Lint 검사 | `pnpm lint` |
| 테스트 | `pnpm test` |
| Storybook 실행 | `pnpm --filter storybook dev` |
| 개발 DB에 테스트 데이터 채우기 (development 클러스터 전용) | `pnpm seed` |

`--filter`가 왜 붙는지는 8장에서 설명해요.

<div class="wwh" markdown="1">

<p class="wwh-title">lockfile (pnpm-lock.yaml)</p>

**What** 설치된 모든 패키지의 정확한 버전이 적힌 파일이에요.

**Why** 팀원 모두와 CI가 완전히 같은 버전으로 설치하게 해 줘요. "내 PC에선 되는데?"가 줄어요.

**How** 패키지를 추가·삭제했다면 `package.json`과 `pnpm-lock.yaml`을 같이 커밋해요. `package-lock.json`이나 `yarn.lock`이 생기면 지워요. lockfile은 손으로 고치지 말고, 충돌이 나면 `pnpm install`을 다시 실행해요.

**공개된 지 하루가 안 된 버전은 설치되지 않아요.** 공급망 공격을 막기 위한 pnpm 설정(`minimumReleaseAge`)이 켜져 있어서, 방금 나온 최신 버전은 설치가 거부돼요. 이럴 땐 바로 아래 버전을 쓰고, 하루 뒤에 올리면 돼요.

</div>

<div class="callout tip" markdown="1">

**에디터 설정** · VS Code에 ESLint 확장을 설치하세요. 코드를 쓰는 순간 규칙 위반이 빨간 줄로 보여서 CI에서 실패하는 일이 크게 줄어요.

</div>

## 2. 하루 작업 흐름

기능 하나를 만들어 팀 코드에 합치기까지의 흐름이에요. 이 순서만 기억하면 나머지 규칙은 자연스럽게 따라와요.

<div class="flow">① Issue 확인 → ② 브랜치 생성 → ③ 개발·커밋 → ④ push (Husky) → ⑤ Draft PR → ⑥ CI 확인 → ⑦ 리뷰 요청 → ⑧ 병합</div>

| 단계 | 할 일 | 명령어 / 버튼 |
| --- | --- | --- |
| ① Issue 확인 | GitHub Projects에서 내가 맡은 Issue와 번호를 확인해요. | 예: #12 |
| ② 브랜치 생성 | 최신 dev에서 내 기능 브랜치를 만들어요. | `git switch dev` → `git pull` → `git switch -c somang-feat/login` |
| ③ 개발·커밋 | 자유롭게 개발해요. 디버깅용 `console.log`도 이 단계에선 괜찮아요. | `git add .` → `git commit -m "..."` |
| ④ push | Husky가 ESLint·테스트를 자동으로 돌려요. 실패하면 고친 뒤 다시 push해요. | `git push -u origin 브랜치명` |
| ⑤ Draft PR | 기능이 끝나고 `console.log`를 정리했으면 dev 대상으로 Draft PR을 열어요. Draft로 열면 Preview도 배포돼요. 리뷰 요청 전에 Preview 주소에서 화면을 직접 확인해요. | "Create draft pull request" |
| ⑥ CI 확인 | 검사가 모두 초록색인지, Preview 링크에서 화면이 잘 나오는지 확인해요. | PR 하단 Checks, 봇 댓글 |
| ⑦ 리뷰 요청 | 리뷰어를 지정하고 "Ready for review"를 눌러요. Discord로 알림이 가요. | Reviewers → "Ready for review" |
| ⑧ 병합 | 승인(Approve)을 받으면 작성자 본인이 Merge commit으로 병합해요. | "Create a merge commit" |

<div class="callout warn" markdown="1">

**퇴근 전 꼭 하기** · 작업이 덜 끝났어도 퇴근 전에는 내 브랜치를 push해 주세요. 커밋 메시지는 `wip: 로그인 폼 작업중`처럼 써도 괜찮아요. PC가 고장 나도 작업이 남고, 팀원이 진행 상황을 볼 수 있어요.

</div>

### Claude Code로 작업할 때

<div class="rules" markdown="1">

**핵심 규칙**

- 저장소 맨 위의 `CLAUDE.md`(→ `AGENTS.md`)는 Claude Code가 세션마다 자동으로 읽어요. 기능 명세(`docs/specs/`)는 자동으로 읽히지 않아요.
- **새 기능, 백엔드 API, 데이터 구조처럼 중요한 작업은 명세 파일을 직접 짚어서** 시키세요. 경로 앞에 `@`를 붙이면 파일이 첨부돼요.
- 기획이 바뀌면 `docs/planning/`과 관련 `docs/specs/`를 **같은 PR에서** 함께 고쳐요.

</div>

#### 문서별로 Claude Code가 읽는 방식

| 위치 | 역할 | Claude Code가 읽는 방식 |
| --- | --- | --- |
| `CLAUDE.md`, `AGENTS.md` | 모든 작업의 공통 규칙, 명세 색인 | **매 세션 자동으로** 읽어요. CLAUDE.md 첫 줄이 `@AGENTS.md`라 함께 들어가요 |
| `docs/conventions/` | 코드 스타일(ESLint, Prettier, Tailwind px) | **핵심만 자동**이에요. 요약은 AGENTS.md에 있어 항상 적용되고, `.tsx`·`.css`를 다룰 때 `.claude/rules/tailwind.md`가 붙어요. 파일 전체는 필요할 때 읽어요 |
| `docs/specs/` | 기능별 구현 기준 (planning을 바탕으로 작성) | **안내만 자동**이에요. 경로 규칙과 명세 색인이 "이 명세를 읽어라"라고 알려 줘요. 중요한 작업은 `@` 경로로 직접 호출해요 |
| `docs/planning/` | 콘텐츠 기획서·개발 가이드 원본 (사람용) | **개발할 때는 읽지 않아요.** 기획이 바뀔 때 기준 문서로 쓰고, 바뀐 내용은 관련 `docs/specs/`에 반영해요 |

- `docs/specs/`는 기획서가 바뀌어도 자동으로 다시 만들어지지 않아요. 기획서를 고친 같은 변경(PR)에서 관련 명세도 함께 고쳐요.
- 이 문서들은 Claude가 참고하는 **맥락**이고 강제 장치가 아니에요. 코드 스타일을 실제로 지키게 하는 건 Prettier(저장할 때 정렬)와 ESLint(Husky·CI에서 검사)예요.
- 무엇이 읽혀 있는지는 Claude Code에서 `/context`로 확인해요. 처음 세팅한 뒤 CLAUDE.md와 AGENTS.md가 보이는지 한 번 확인해요.

#### 요청 예시

| 상황 | 이렇게 요청해요 |
| --- | --- |
| 새 기능·API | `@docs/specs/08-attendance-qr.md 기준으로 스캔 API 만들어줘` |
| 여러 기능에 걸친 작업 | `@docs/specs/05-applications.md @docs/specs/06-invite-linking.md 기준으로 승인부터 수강 확정까지 이어서 만들어줘` |
| 작은 수정 | 명세 언급 없이 요청해도 돼요. 해당 경로의 규칙(`.claude/rules/`)과 CLAUDE.md의 명세 색인이 안내해요 |
| 명세에 없는 결정 | Claude Code가 `TBD`를 만나면 멈추고 물어봐요. 팀이 정한 뒤 명세를 먼저 고쳐요 |

- Claude Code의 첫 응답에 "어떤 명세를 읽었는지"가 적혀 있는지 확인해요. 없으면 위처럼 `@` 경로를 붙여 다시 요청해요.
- 큰 작업은 계획(plan mode)부터 받아 보고, 계획이 명세와 맞는지 확인한 뒤 진행해요.

<div class="part" markdown="1">
<p class="part-no">2부 · 협업 규칙</p>

## 3. Git 브랜치 전략

</div>

<div class="rules" markdown="1">

**핵심 규칙**

- 브랜치는 항상 **dev에서** 만들고, 이름은 `<작업자>-<작업종류>/<무엇을>`이에요.
- main, dev에는 직접 push할 수 없어요. **PR로만** 합쳐요.
- dev ← Feature는 **작성자가 Merge commit**, main ← dev도 **PM이 Merge commit**.

</div>

| 브랜치 | 역할 | 배포되는 곳 |
| --- | --- | --- |
| main | 실제 서비스 코드. PM만 병합해요. | Production |
| dev | 팀 공용 개발 브랜치. 모든 기능이 여기에 먼저 모여요. | web Staging, Storybook |
| Feature | 각자 기능을 만드는 브랜치. 항상 dev에서 만들어요. | Preview (PR마다 임시) |

<div class="flow">Feature 브랜치 ──PR──▶ dev (web Staging) ──PR (PM)──▶ main (Production)</div>

<div class="wwh" markdown="1">

<p class="wwh-title">브랜치를 세 단계로 나누는 이유</p>

**What** 코드를 "만드는 곳(Feature) → 모아서 확인하는 곳(dev) → 서비스하는 곳(main)"으로 나눠요.

**Why** 한 사람의 실수가 바로 실제 서비스에 나가지 않도록 두 번 걸러 주는 관문이에요.

**How** dev로의 병합은 PR 작성자 본인이, main으로의 병합은 하루 1회 PM이 해요.

</div>

### 브랜치 이름

```
<작업자>-<작업종류>/<무엇을>
somang-feat/login     # 로그인 기능 추가
somang-fix/header     # 헤더 버그 수정
```

이름만 보고 "누가, 어떤 종류의 작업을, 무엇에 대해" 하는지 알 수 있어요. 작업 종류는 `feat`(기능), `fix`(버그 수정)를 주로 써요.

### 병합 방식

<div class="wwh" markdown="1">

<p class="wwh-title">Merge commit (dev ← Feature)</p>

**What** 내 브랜치의 커밋을 그대로 dev에 합치고, "병합했다"는 커밋을 1개 남겨요.

**Why** 내 커밋이 dev에 그대로 들어가서, 병합한 뒤에도 같은 브랜치에서 `git pull origin dev`로 최신 dev를 받아 바로 이어서 작업할 수 있어요. Squash merge는 내 커밋이 dev에 "다른 커밋"으로 들어가서, 같은 브랜치를 계속 쓰면 기록이 갈라지고 pull할 때마다 불필요한 병합 커밋이나 충돌이 생겨요. 그래서 쓰지 않아요.

**How** PR 병합 버튼에서 "Create a merge commit"을 눌러요(dev에서 허용된 유일한 방식). main ← dev도 PM이 Merge commit으로 병합해요. 내 커밋이 dev 기록에 그대로 남으니 커밋 메시지는 무엇을 했는지 알아보기 쉽게 써요.

</div>

### 보호 규칙

GitHub가 자동으로 지켜 주는 규칙이에요. "왜 병합 버튼이 안 눌리지?" 할 때 확인해 보세요.

| 규칙 | 의미 |
| --- | --- |
| 승인 1명 이상 (dev) | 작성자 외 팀원 1명 이상이 Approve해야 병합돼요. PM이 올린 PR도 마찬가지예요. |
| 필수 검사 통과 | CI 검사가 모두 성공해야 병합돼요 (6장). |
| 승인 후 새 커밋 → 승인 취소 | 승인 뒤 코드를 바꾸면 다시 승인받아야 해요. 리뷰어가 보지 않은 코드가 들어가는 걸 막아요. |
| 최신 dev 기준으로 맞추기 | 내 브랜치가 뒤처져 있으면 "Update branch"를 눌러 맞춰요. |
| 병합 후 브랜치 자동 삭제 | GitHub의 원격 브랜치만 지워져요. 같은 브랜치에서 이어서 작업하면 다음 push 때 다시 만들어져요. |

## 4. Pull Request와 리뷰

<div class="rules" markdown="1">

**핵심 규칙**

- PR은 **Draft로 먼저** 열고, CI 통과를 확인한 뒤 "Ready for review"를 눌러요.
- PR 본문에 `Closes #이슈번호`를 꼭 적어요.
- dev로 PR을 열기 전에 `console.log`를 지워요(`console.warn`, `console.error`는 허용).

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">Draft PR</p>

**What** "아직 리뷰 준비 중"이라고 표시된 PR이에요. CI와 Preview는 돌지만 병합은 할 수 없어요.

**Why** 검사에 실패한 코드를 리뷰어가 먼저 보면 리뷰어의 시간이 낭비돼요. Draft로 열고 CI 통과를 내가 먼저 확인하면, 리뷰어는 "검사를 통과한 코드"만 보게 돼요.

**How**

1. 초록 버튼 옆 화살표 → "Create draft pull request" (CLI: `gh pr create --draft`)
   Draft로 열면 Preview도 배포돼요. 리뷰 요청 전에 Preview 주소에서 화면을 직접 확인해요.
2. 검사 결과와 봇 댓글의 Preview 링크를 확인해요. 실패하면 같은 브랜치에 고친 커밋을 push해요.
3. 모두 통과하면 Reviewers에서 리뷰어를 지정하고 "Ready for review"를 눌러요.

</div>

<div class="callout tip" markdown="1">

**CI가 실패해도 괜찮아요** · CI 실패는 "실수가 dev에 들어가기 전에 걸러졌다"는 좋은 신호예요. 그래서 CI 실패는 Discord로 알리지 않아요. PR 화면에서 확인하고 고치면 돼요.

</div>

### PR 템플릿

| 항목 | 구분 | 작성 방법 |
| --- | --- | --- |
| 관련 Issue | 필수 | `Closes #12`. 병합되면 Issue가 자동으로 닫혀요. |
| 변경사항 | 필수 | 무엇을, 왜 바꿨는지 짧게. |
| Preview 확인 | 필수 | Preview 링크에서 기능이 동작하는 걸 직접 보고 체크. |
| 스크린샷 | 선택 | 화면이 바뀌었다면 첨부하면 리뷰가 쉬워요. |
| 리뷰어에게 | 선택 | 특히 봐 줬으면 하는 부분, 고민한 점. |
| 개인정보 변경 | 해당 시 | 새 개인정보를 수집하면 적어 주세요(17장, 처리방침 수정 필요). |

<div class="wwh" markdown="1">

<p class="wwh-title">console.log 정리</p>

**What** Feature 브랜치에서는 자유롭게 쓰고, dev로 PR을 열기 전에 지워요.

**Why** dev는 실제 서비스 직전 단계(Staging)라서 실제 서비스와 같은 상태여야 해요. 사용자 브라우저 콘솔에 디버깅 로그가 찍히면 안 돼요.

**How** 깜빡해도 CI의 ESLint가 찾아서 병합을 막아 줘요. 로컬에서 `pnpm lint`를 실행하면 파일명과 줄 번호가 나와요.

</div>

### 리뷰할 때

- Discord에서 멘션을 받으면 PR을 열어 코드와 Preview 링크를 같이 확인해요.
- 문제가 없으면 **Approve**, 고칠 점이 있으면 **Request changes**와 코멘트를 남겨요.
- 수정 요청을 받은 작성자는 고친 뒤 "Re-request review"를 눌러요.
- 리뷰는 "틀린 것 찾기"보다 "같이 더 좋게 만들기"예요. "여기는 이렇게 하면 어떨까요?" 같은 질문형 코멘트도 좋아요.

<div class="callout warn" markdown="1">

**Request changes 알림은 Discord로 오지 않아요** · 수정 요청은 GitHub 알림(이메일·웹)으로만 와요. 리뷰를 요청해 둔 PR은 GitHub 알림도 꼭 확인해 주세요.

</div>

## 5. 일정관리와 알림

### GitHub Issues와 Roadmap

<div class="wwh" markdown="1">

<p class="wwh-title">Issue와 Timeline</p>

**What** 작업 하나하나를 GitHub Issue로 등록하고, GitHub Projects의 Roadmap 화면에서 일정을 막대그래프처럼 봐요.

**Why** 누가 무엇을 언제까지 하는지 한눈에 보이고, PR과 Issue가 자동으로 연결돼서 진행 상황을 따로 보고할 일이 줄어요.

**How**

1. 작업을 시작할 때 Issue의 담당자(Assignee)가 나인지, 시작일·종료일이 있는지 확인해요.
2. PR 본문에 `Closes #이슈번호`를 적어요.
3. PR이 dev에 병합되면 Issue가 자동으로 닫히고 Roadmap에도 완료로 표시돼요.

</div>

```
## 관련 Issue
Closes #12

## 변경사항
- 로그인 폼 UI 구현
- 이메일 형식 검사 추가
```

Issue가 여러 개면 `Closes #12`, `Closes #15`처럼 각각 적어요. 연결만 하고 닫지 않으려면 `Related #12`를 써요.

### Discord 알림

알림이 너무 많으면 아무도 안 봐요. 꼭 필요한 순간만 골라 두 채널로 나눠 보내요. 나를 멘션(@)한 알림은 바로 확인하고, 나머지는 흐름 파악용이에요.

| 채널 | 알림 | 누구에게 |
| --- | --- | --- |
| Pull-Request | Ready for review | 지정된 리뷰어 @멘션 → 리뷰해 주세요 |
| Pull-Request | Approve | PR 작성자 @멘션 → 병합하세요 |
| Pull-Request | Merge | PR 작성자에게 병합 완료 알림 |
| 배포 | web Staging · Storybook · 각 앱 Production 성공/실패 | 팀 전체 (성공 시 주소 포함) |

알림이 오지 않는 것: Draft PR 생성, PR 댓글, CI 실패, Preview 배포. GitHub 화면에서 확인해요.

<div class="callout tip" markdown="1">

**처음 한 번만** · 멘션을 받으려면 Discord ID를 PM에게 알려 주세요. Discord 설정 → 고급 → **개발자 모드**를 켠 뒤 내 프로필을 우클릭하면 "ID 복사"가 나와요.

</div>

<div class="part" markdown="1">
<p class="part-no">3부 · 품질과 배포</p>

## 6. 자동 검사와 테스트

</div>

<div class="rules" markdown="1">

**핵심 규칙**

- 코드는 **push할 때(Husky)**와 **PR을 올릴 때(CI)** 두 번 검사돼요.
- CI가 모두 통과해야 병합할 수 있어요.
- 단위 테스트는 4개 앱 모두, **E2E는 web만** 적용해요.

</div>

| | 로컬 검사 (Husky) | CI 검사 (GitHub Actions) |
| --- | --- | --- |
| 언제 | `git push` 직전 | PR 생성·커밋 push 때마다 |
| 목적 | 빠르게 미리 알려 주기 | 병합해도 되는지 최종 판정 |
| 범위 | 내가 바꾼 부분 위주 | 전체 |
| console.log | 경고만 (WIP push 가능) | 실패 (`CI=true`에서 error, 10장) |

<div class="wwh" markdown="1">

<p class="wwh-title">로컬 검사 (Husky pre-push)</p>

**What** push 직전에 내 PC에서 자동으로 검사를 돌려요. `pnpm install` 때 자동으로 설치돼요.

**Why** PR을 올리고 몇 분 기다렸다가 CI 실패를 보는 것보다, push할 때 바로 알면 훨씬 빨리 고쳐요.

**How** 실패하면 push가 멈추니 원인을 고친 뒤 다시 push해요. 검사 항목은 ESLint(`console.log`·안 쓴 변수는 경고만), Vitest(바뀐 파일 관련 테스트만), Storybook 빌드(공통 컴포넌트나 스토리를 바꿨을 때만)예요.

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">CI 검사 (병합 조건)</p>

**What** PR을 올리면 GitHub가 깨끗한 환경에서 전체 코드를 검사해요. 모두 통과해야 병합 버튼이 열려요.

**Why** 내 PC에만 있는 파일·설정 때문에 우연히 통과했을 수 있고, 그사이 dev에 합쳐진 팀원 코드와 만나면 깨질 수 있어요. 병합을 실제로 막을 수 있는 건 CI뿐이에요.

**How** PR 화면 아래 "Checks"에서 결과를 봐요. 빨간 X → "Details"로 들어가면 실패한 위치가 나와요.

</div>

### 브랜치별 검사

| 검사 | 하는 일 | dev PR | main PR |
| --- | --- | --- | --- |
| ESLint | 코드 규칙, console.log | ✔ | ✔ |
| TSC | 타입 오류 | ✔ | ✔ |
| Vitest | 단위 테스트 (4개 앱) | ✔ | ✔ |
| Storybook 빌드 | 스토리가 깨지지 않았는지 (빌드만) | ✔ | ✔ |
| Playwright | 브라우저로 web 흐름 확인 (E2E) | ✘ | ✔ |

Storybook 빌드는 공통 컴포넌트나 스토리가 바뀌지 않았으면 자동으로 건너뛰어요. E2E는 시간과 비용이 커서, 병합이 잦은 dev에서는 빼고 하루 1회 PM이 main으로 병합할 때만 web Staging을 대상으로 돌려요.

### 테스트 방침

| 테스트 | 대상 | 방침 |
| --- | --- | --- |
| 단위 테스트 (Vitest) | web, admin, qr, about 4개 앱 | 커버리지 목표는 정하지 않아요. 개발 최종 단계에 기능별로 꼭 필요한 항목을 골라 테스트 파일을 추가해요. |
| E2E (Playwright) | **web만** | 실제 사용자와 맞닿는 곳이 수강신청 홈페이지라서예요. 모든 앱에 적용하기엔 시간 부담이 커요. |

<div class="callout info" markdown="1">

**테스트는 아직 비어 있어요** · 초기에는 파이프라인 확인용 "더미 테스트"만 있어요(`// TODO` 표시). 실제 테스트는 기능 구현이 어느 정도 끝난 뒤 작성해요.

</div>

## 7. 배포 환경

<div class="rules" markdown="1">

**핵심 규칙**

- 배포는 모두 GitHub Actions가 자동으로 해요. 직접 배포 명령을 치지 않아요.
- **Staging은 web에만** 있어요. 나머지 앱은 Preview로 확인해요.
- Vercel 무료 플랜은 **하루 100회** 배포 한도가 있어요. 커밋은 모아서 push해요.

</div>

| 환경 | 언제 배포되나 | 용도 | 주소 |
| --- | --- | --- | --- |
| Preview | dev로 PR을 열거나 push할 때 (Draft 포함, 바뀐 앱만. 같은 PR의 이전 배포는 취소) | 리뷰어가 기능을 직접 눌러 보는 임시 사이트. PR이 닫히면 삭제 | PR 봇 댓글 |
| Staging | dev에 병합될 때 (web만) | 사용자 홈페이지 최종 확인, E2E 대상 | dev.bims.kr |
| Production | main에 병합될 때 (하루 1회, 바뀐 앱만) | 실제 서비스(데모) | 앱별 주소 (0장) |
| Storybook | dev에 병합될 때 | 공통 컴포넌트 카탈로그 | storybook.bims.kr |

**"바뀐 앱"의 기준** · 배포 결과가 달라지는 파일이 바뀐 앱만 배포해요(`.github/scripts/affected-apps.sh`). 문서·지침(`docs/`, `*.md`, `.claude/`), CI 설정(`.github/`), 테스트·스토리 파일, ESLint·Vitest·Playwright 설정, `e2e/`, `.vscode/`, `.husky/`, `packages/eslint-config/`, Prettier·git 설정 파일(`.prettierrc`, `.gitignore` 등)은 바뀌어도 배포하지 않아요. `packages/`가 바뀌면 그 패키지를 쓰는 앱만 배포해요(`packages/typescript-config`는 모든 앱이 쓰므로 모든 앱). 루트의 `package.json`·`pnpm-lock.yaml`·`turbo.json`이나 위 목록에 없는 루트 파일이 바뀌면 안전하게 모든 앱을 배포해요. Storybook은 `apps/storybook/`, `packages/ui/`(스토리 포함), `packages/tailwind-config/`가 바뀔 때 배포해요.

### 앱별 배포

| 앱 | PR (dev ← Feature) | dev 병합 시 | main 병합 시 |
| --- | --- | --- | --- |
| web | Preview | **Staging 배포** | Production |
| admin | Preview | 배포 없음 | Production |
| qr | Preview | 배포 없음 | Production |
| about | Preview | 배포 없음 | Production |
| storybook | 빌드 검사만 | 상시 운영 배포 | 배포 없음 |

<div class="callout info" markdown="1">

**왜 web에만 Staging이 있나요?** · 홈페이지는 고객사의 회원이 쓰는 서비스예요. 실무라고 가정하고, 바로 운영에 올리지 않고 Staging에서 QA/QC를 거친 뒤 반영해요. 관리자 시스템은 개발을 모두 마친 뒤 고객사에 납품하는 제품이라 Preview로 충분해요(2026-12-28 PM 결정). qr과 about도 관리 부담을 줄이려고 Staging을 두지 않았어요.

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">Preview</p>

**What** 내 PR의 코드로만 만든 임시 웹사이트예요.

**Why** 리뷰어가 코드를 내려받아 실행하지 않아도 링크 하나로 실제 화면을 볼 수 있어요.

**How** PR을 열면(Draft PR 포함) 몇 분 뒤 봇이 Preview 링크 댓글을 달고, push할 때마다 같은 댓글이 새 링크로 갱신돼요. 같은 PR에 연달아 push하면 이전 배포는 취소되고 마지막 커밋만 배포돼요(Vercel 하루 배포 한도 절약). 단위 테스트 결과와 Coverage도 봇 댓글로 볼 수 있어요. Preview에서는 web ↔ qr 로그인 공유와 이메일 발송이 동작하지 않아요(12장, 14장).

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">Storybook</p>

**What** 공통 UI 컴포넌트를 하나씩 띄우고 Variants(색·크기)를 토글로 바꿔 보는 사이트예요.

**Why** 디자이너가 "디자인한 화면과 구현이 같은지" 직접 확인하는 협업 창구예요.

**How** `packages/ui`에 컴포넌트를 만들면 같은 폴더에 `컴포넌트명.stories.tsx`를 함께 작성해요. 로컬에서는 `pnpm --filter storybook dev`, dev에 병합되면 고정 주소가 자동 갱신돼요.

</div>

<div class="part" markdown="1">
<p class="part-no">4부 · 구조와 기술</p>

## 8. 모노레포 구조

</div>

<div class="rules" markdown="1">

**핵심 규칙**

- 앱 → 패키지 import만 허용. **앱끼리, 패키지 → 앱 import는 금지**예요.
- 두 개 이상의 앱에서 쓰는 코드는 `packages`로 옮겨요.
- 라이브러리는 쓰는 앱에만 설치해요(`pnpm --filter 앱 add`).

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">모노레포 (pnpm workspace + Turborepo)</p>

**What** 5개 앱과 공통 패키지를 저장소 하나에서 함께 관리해요.

**Why** 공통 컴포넌트(`@repo/ui`)와 ESLint·TypeScript 설정을 한 번만 만들어 모든 앱이 같이 써요. Turborepo가 "바뀐 앱만" 골라 검사·빌드해서 시간이 절약돼요.

**How** 특정 앱에서 명령을 실행할 때는 `--filter 앱이름`을 붙여요. 예: `pnpm --filter admin dev`

</div>

### 폴더

| 폴더 | 역할 |
| --- | --- |
| `apps/web` | BIMS 사용자 홈페이지 |
| `apps/admin` | BIMS 관리자 시스템 |
| `apps/qr` | QR 출결 페이지 (표시·스캔, 모의 구현) |
| `apps/about` | 홍보 사이트 T/O |
| `apps/storybook` | Storybook |
| `packages/ui` | 공통 UI 컴포넌트 (+ `*.stories.tsx`) |
| `packages/tailwind-config` | Tailwind v4 공용 진입 CSS와 px 확장 설정 (`@repo/tailwind-config`) |
| `packages/db` | DB 연결, Mongoose 모델, 공용 Zod 스키마 (서버 전용) |
| `packages/auth` | Better Auth 회원 로그인 공통 설정·회원 권한 헬퍼 (web, qr이 사용, 서버 전용) |
| `packages/api` | Route Handler 공통 처리: 응답 헬퍼, `ApiError`, `createRouteHandler`, 공개 폼 보호 (`@repo/api`, 서버 전용) |
| `packages/utils` | 여러 앱이 쓰는 순수 유틸 함수 (`@repo/utils`, 예: `getClientIp`) |
| `packages/storage` | R2 업로드·저장·삭제 헬퍼 (`@repo/storage`, 서버 전용. 앱은 `src/lib/storage`에서 다시 export) |
| `packages/email` | 메일 발송(Resend)·템플릿(React Email)·notify 6종 (`@repo/email`, 서버 전용. 앱은 `src/lib/email`에서 다시 export) |
| `packages/eslint-config` | 공통 ESLint 설정 |
| `packages/typescript-config` | 공통 tsconfig |

루트에는 `pnpm-workspace.yaml`, `turbo.json`, `package.json`(공통 스크립트·도구)이 있어요.

### import 규칙

| 규칙 | 이유 / 예시 |
| --- | --- |
| apps → packages OK | `import { Button } from '@repo/ui'` |
| packages → apps 금지 | 공통 패키지가 특정 앱에 묶이면 다른 앱에서 못 써요. |
| 앱끼리 금지 | admin에서 web 코드를 가져오지 마세요. 같이 쓸 코드는 `packages`로. |
| 패키지 내부 경로 금지 | `@repo/ui/src/...` ✘ → `@repo/ui` ✔ |
| 라이브러리는 쓰는 앱에 | 루트에는 turbo, husky 같은 공통 도구만 설치해요. |
| 컴포넌트 위치 | 한 앱에서만 쓰면 그 앱 안에, 2개 이상이면 `packages/ui`. |
| ESLint·tsconfig 변경 | 앱에서 덮어쓰지 말고 공통 설정 패키지에서 PM과 상의 후 수정. |

## 9. 기술 스택

"이 라이브러리는 무엇을 맡는가"를 알면 코드를 어디에 써야 할지 헷갈리지 않아요.

| 분류 | 기술 | 맡는 일 |
| --- | --- | --- |
| 프레임워크 | Next.js (App Router), TypeScript | 화면과 API를 함께 만들기, 타입으로 실수 방지 |
| 스타일 | TailwindCSS, tailwind-merge, clsx, CVA | 클래스로 스타일 작성, 조건부 클래스, 컴포넌트 Variants |
| 상태·통신 | TanStack Query, Zustand, Axios | 서버 데이터 캐싱, 화면 상태, API 요청 |
| 폼 | React Hook Form + Zod | 폼 입력과 검증 (`@hookform/resolvers`) |
| 에디터 | Tiptap (`@repo/ui`의 `RichTextEditor`) | 게시판 글쓰기, 뉴스·인터뷰 작성. 서식은 읽기 화면에 그대로 보여요 |
| 차트 | Recharts | admin 기수 상세의 월별 출석률 |
| 보고서 파일 | exceljs, @react-pdf/renderer | Excel·PDF 보고서 만들기 (Word는 2차) |
| 드래그 앤 드롭 | `@dnd-kit/core` + `@dnd-kit/sortable` + `@dnd-kit/utilities`. 1.0 전인 `@dnd-kit/react`는 쓰지 않는다 (2026-12-22 PM 결정) | Hero Banner(ADM-13)·강사(ADM-05) 순서 변경 |
| 슬라이더 | `swiper` (web 앱만, 2026-12-23 PM 결정) | 메인 Hero Banner(WEB-01) 자동 넘김 |
| 애니메이션 | Motion | `import { motion } from "motion/react"` |
| 데이터 | MongoDB Atlas + Mongoose | 데이터 저장과 모델 정의 |
| 인증 | Better Auth | 로그인·회원가입·세션 (세션은 DB, 쿠키는 HttpOnly·Secure) |
| 파일 | Cloudflare R2 | 이미지·포트폴리오 파일 저장 (S3 호환). SDK `@aws-sdk/client-s3`·`@aws-sdk/s3-request-presigner`, 이미지 크기 확인 `image-size` (`@repo/storage`) |
| 이메일 | Resend (+ React Email) | 신청 완료·합격·불합격·문의 답변 메일 (14장) |
| 운영 | GA4 + GTM, Sentry | 방문 분석, 실제 사용자 에러 수집 (17장) |
| 개발 도구 | MSW, Storybook, Vitest, Playwright | 가짜 API(BE가 아직 없는 API만), 컴포넌트 카탈로그, 단위·E2E 테스트 |

<div class="wwh" markdown="1">

<p class="wwh-title">TanStack Query vs Zustand (가장 헷갈리는 부분)</p>

**What** 둘 다 "상태 관리"지만 맡는 데이터가 달라요. 서버에서 온 데이터는 TanStack Query, 화면에서만 쓰는 상태는 Zustand예요.

**Why** API 응답을 Zustand에 복사해 두면 서버 데이터가 바뀌어도 화면이 옛날 값을 보여 주는 버그가 생기기 쉬워요. TanStack Query는 다시 불러오기와 캐시 갱신을 알아서 해 줘요.

**How** 회원 정보·게시글 목록 → `useQuery`로 가져와 그대로 사용. 사이드바 열림·필터 선택값 → Zustand. 쿼리 키는 `lib/query/query-key`에, 쿼리 옵션(`queryOptions`)은 `lib/query/query-options/<관심사>`에 모아요(예: `userKeys.detail(id)`, `userDetailQueryOptions(id)`).

</div>

## 10. 앱 내부 구조와 코드 스타일

<div class="callout warn" markdown="1">

**폴더·파일 이름은 모두 소문자 kebab-case** · `Components/` ✘ → `components/` ✔, `formatDate.ts` ✘ → `format-date.ts` ✔. 내 PC(macOS·Windows)는 대소문자를 구분하지 않아 잘 돌아가지만, CI와 Vercel(Linux)은 구분해서 **빌드에서만 실패**해요.

</div>

web, admin, qr 공통 구조예요.

| 폴더 | 넣는 것 |
| --- | --- |
| `src/app/` | 페이지와 라우팅, `error.tsx`, `not-found.tsx` |
| `src/app/api/` | 이 앱의 백엔드 API (Route Handlers) |
| `src/api/core/` | axios instance |
| `src/api/<관심사>/<리소스>.ts` | FE 요청 함수. 같은 리소스의 요청 함수는 한 파일에 묶어요(예: `src/api/board/posts.ts`에 게시글 요청 함수 5개, 2026-12-13), axios instance 사용, 관심사 폴더의 `index.ts`로 내보내요. 백엔드 `src/app/api/`와 다른 폴더예요 |
| `src/components/pages/` | 페이지별 컴포넌트 |
| `src/components/ui/` | 이 앱 안에서 재사용하는 공통 컴포넌트 (여러 앱 공통은 `@repo/ui`). 만들기 전에 `@repo/ui` → 이 폴더 순서로 먼저 찾아요 (2026-12-17) |
| `src/hooks/<관심사>/` | **모든 커스텀 훅**. TanStack Query 훅은 도메인 폴더로 묶어요(예: `hooks/board/`에 `use-posts.ts`, `use-create-post.ts`, `use-edit-post.ts`, `use-delete-post.ts`). 파일 이름은 kebab-case, 훅 이름은 `useCreatePost`처럼 camelCase |
| `src/lib/` | auth, constants, metadata, query(query-key, query-options), schema, storage, email, analytics, utils, query-client.ts |
| `src/mocks/` | MSW 핸들러(`handlers/<관심사>.ts`)와 가짜 데이터(`data/<관심사>/`). MockAPI 같은 외부 목업 서버는 쓰지 않아요(2026-12-11). FE는 BE API가 dev에 있으면 그 BE 코드에 맞춰 만들고, BE가 아직 없을 때만 MSW로 만들어요. web·admin·qr 모두 같아요. BE가 나중에 생겨도 핸들러는 지우지 않아요(2026-12-14 PM 결정) |
| `src/providers/` | QueryClient, Zustand store Provider 등 |
| `src/stores/` | Zustand store |
| `src/styles/`, `src/types/` | 스타일, 타입 |
| `src/proxy.ts` | 미들웨어 (Next.js 16부터 이 이름) |
| `.env.example` | 필요한 환경 변수 이름 목록 (실제 `.env`는 커밋 금지) |

### 폴더 구성과 export

<div class="rules" markdown="1">

**핵심 규칙**

- **폴더는 관심사 묶음**이에요. 게시판 관련이면 `board/` 아래에 두고, 새 파일도 같은 관심사 폴더가 있으면 그 아래에 만들어요. 컴포넌트·훅은 한 파일에 하나씩 두고, 요청 함수·쿼리 옵션·스키마·유틸은 같은 리소스끼리 한 파일에 묶어도 돼요(예: `src/api/board/posts.ts`에 게시글 요청 함수 다섯 개). 폴더와 `index.ts`는 그대로 둬서 경로만 보고 위치를 알 수 있게 해요. 커스텀 훅은 모두 `src/hooks/<관심사>/`에 두고, 게시판 조회·작성·수정·삭제 훅은 `src/hooks/board/` 한 폴더에 모아요.
- **named export**만 써요. `export default`는 `page.tsx`·`layout.tsx` 같은 Next.js 규약 파일, 설정 파일, Storybook meta처럼 꼭 필요한 곳에서만 써요.
- 폴더마다 `index.ts`(barrel)로 묶어 내보내고, 다른 폴더에서는 `import { getPosts } from '@/api/board'`처럼 가져와요. 같은 폴더 안에서는 파일을 직접 import해요.
- 서버 전용 코드(DB, Better Auth 서버)와 `'use client'` 코드는 한 `index.ts`에 섞지 않아요. 섞이면 서버 코드가 브라우저 번들에 들어가요.

</div>

### 코드 스타일: ESLint

<div class="rules" markdown="1">

**핵심 규칙**

- 파일명 kebab-case, 문자열 작은따옴표, `===`만, `var` 금지, 재할당 없으면 `const`.
- **함수는 화살표 함수로** 써요. 컴포넌트·훅·유틸·API 함수 모두 `export const PostList = () => {}`처럼요. `function` 선언은 제너레이터, 오버로드, `this`가 필요할 때만 써요.
- 매개변수 재할당·프로퍼티 변경 금지 (예외 이름: `acc`, `el`, `form`, `element`).
- `console.log`는 **내 PC에서는 경고, CI에서는 실패**예요. `console.warn`, `console.error`는 허용.

</div>

| 규칙 | 설정 | 의미 |
| --- | --- | --- |
| `unicorn/filename-case` | warn, kebabCase | `sign-in.tsx` ✔ / `signIn.tsx` 경고 |
| `@stylistic/quotes` | error, single, avoidEscape | `'문자열'`. 안에 `'`가 있으면 `"`도 허용 |
| `no-param-reassign` | error, props: true | 매개변수와 그 프로퍼티를 바꾸지 않아요. `acc`(reduce 누산기), `el`, `form`, `element`만 프로퍼티 변경 허용 |
| `no-unused-vars` | warn, `^_` 무시 | 안 쓰는 변수는 경고. 일부러 안 쓰는 인자는 `_req`처럼 `_`로 시작 |
| `no-var` / `prefer-const` / `eqeqeq` | error | `var` 금지, 재할당 없는 `let`은 `const`, `==` 대신 `===` |
| `no-console` | warn, allow `warn`·`error` | `console.log`·`console.info`는 경고 |

<div class="wwh" markdown="1">

<p class="wwh-title">console.log: 경고인데 CI에서는 어떻게 막나요?</p>

**What** 지금 설정은 `no-console`이 **warn**이라, 그대로 두면 CI에서도 경고만 나고 병합이 막히지 않아요. 6장 규칙("CI에서 console.log가 있으면 실패")과 맞추려면 CI에서만 error로 올려야 해요.

**How (권장 설정)** GitHub Actions는 `CI=true` 환경 변수를 자동으로 넣어 줘요. 이걸로 나눠요.

```
'no-console': [process.env.CI ? 'error' : 'warn', { allow: ['warn', 'error'] }],
```

- 내 PC·Husky: 경고만 → WIP push 가능
- CI: error → console.log가 남은 PR은 병합 불가
- `console` 예외는 `packages/email/src/notify.ts`의 개발 모드 합격 메일(초대 링크) 로그 한 줄뿐이에요. `// eslint-disable-next-line no-console`로 예외 처리(14장).

</div>

<div class="callout" markdown="1">

**ESLint는 .ts/.tsx까지 검사해요(해결됨)** · 공통 설정 `packages/eslint-config`가 TS 파일, `typescript-eslint`, Node globals, `ignores`를 모두 적용해요. 규칙을 바꿀 일이 생기면 앱에서 덮어쓰지 말고 사람에게 물어요.

</div>

### 코드 스타일: Prettier

| 옵션 | 값 | 의미 |
| --- | --- | --- |
| `singleQuote` / `semi` | true / true | 작은따옴표, 세미콜론 붙이기 |
| `tabWidth` / `useTabs` | 2 / false | 공백 2칸 들여쓰기 |
| `printWidth` | 100 | 한 줄 최대 100자 |
| `trailingComma` | all | 여러 줄이면 마지막 항목에도 쉼표 |
| `arrowParens` | always | `(x) => x` 처럼 인자 하나여도 괄호 |
| `bracketSpacing` / `quoteProps` | true / as-needed | `{ a }`, 필요할 때만 키에 따옴표 |
| `endOfLine` | lf | 줄바꿈 LF (Windows도 동일) |
| 플러그인 | `prettier-plugin-tailwindcss` | Tailwind 클래스 순서를 자동 정렬 |
| 플러그인 | `@ianvs/prettier-plugin-sort-imports` | import 순서 자동 정렬 (아래) |

**import 순서** (저장할 때 Prettier가 자동으로 맞춰요, 그룹 사이는 빈 줄)

```
import fs from 'node:fs';                 // 1. Node 내장 모듈

import { useQuery } from '@tanstack/react-query';   // 2. 외부 라이브러리
import { Button } from '@repo/ui';                   //    (@repo/* 도 지금은 여기)

import { userKeys } from '@/lib/query/query-key';         // 3. 앱 내부 절대 경로 (@/ = src/)

import { formatDate } from './format-date';          // 4. 상대 경로
```

<div class="callout info" markdown="1">

**확인해 주세요** · `@/` 그룹이 동작하려면 각 앱 `tsconfig.json`에 `"paths": { "@/*": ["./src/*"] }` 별칭이 있어야 해요. 또 지금 순서에서는 모노레포 패키지(`@repo/ui`, `@repo/db`)가 외부 라이브러리와 섞여요. 따로 보고 싶다면 `importOrder`에 `"^@repo/(.*)$"` 그룹을 외부 라이브러리 다음에 추가하는 걸 제안해요.

</div>

### 코드 스타일: Tailwind (px 단위)

<div class="rules" markdown="1">

**핵심 규칙**

- 이 프로젝트의 숫자 클래스는 **rem이 아니라 px**이에요. `h-100` = **100px** (Tailwind 기본의 400px 아님), `p-16` = 16px, `text-14` = 14px.
- 디자인 시안의 px 값을 그대로 클래스 숫자로 써요. `w-[320px]` 같은 임의 값은 아래 범위 안이면 쓰지 않아요.
- 소수 키(`p-0.5`, `h-1.5`)와 `px`, 분수(`w-1/2`) 같은 Tailwind 기본 키는 여전히 rem·%로 남아 있어 헷갈리니 쓰지 않아요.

</div>

| 클래스 계열 | 범위 | 예시 |
| --- | --- | --- |
| `w-`, `h-`, `size-`, `min-w-`, `max-w-`, `min-h-`, `max-h-` | 0 ~ 1920px | `w-375` = 375px, `max-w-1200` = 1200px |
| `p-`, `px-`, `pt-` … / `m-`, `mx-`, `-mt-` … | 0 ~ 300px | `px-24` = 좌우 24px, `-mt-8` = -8px |
| spacing을 쓰는 클래스: `gap-`, `space-x-`, `top-`·`left-`·`inset-`, `translate-`, `scroll-m-` 등 | 0 ~ 300px | `gap-12` = 12px, `top-80` = 80px |
| `text-` (글자 크기) | 0 ~ 300px | `text-16` = 16px |
| `border-` (두께) | 0 ~ 50px | `border-2` = 2px |

- **`text-*`는 font-size만** 바꾸고 line-height는 바꾸지 않아요. 줄 높이는 따로 지정해요(예: `leading-[24px]`). `leading-*`, `rounded-*`, `tracking-*`는 확장되지 않아서 Tailwind 기본값(rem)이에요. 자주 쓰면 `lineHeight`, `borderRadius`도 px로 확장하는 걸 제안해요.
- 범위를 넘는 값(예: `top-400`, `p-320`)은 클래스가 없어요. 그때만 임의 값 `top-[400px]`을 써요.
- **브레이크포인트**는 기본값을 덮어써서 `sm` 480px, `md` 800px, `lg` 1920px 세 개뿐이에요(`xl`, `2xl` 없음). 모바일 우선이라 `md:`는 800px 이상에 적용돼요. 단, admin은 PC 화면만 만들어서 브레이크포인트 클래스를 쓰지 않아요(2026-12-21 PM 결정).

<div class="wwh" markdown="1">

<p class="wwh-title">Tailwind v4 + JS 설정: 공용 패키지 @repo/tailwind-config</p>

**What** Tailwind는 **v4**를 쓰고, px 확장 설정은 공용 패키지 `packages/tailwind-config`에 모아 둬요. 각 앱은 `@repo/ui`를 import하듯 **패키지 이름 한 줄**로 불러와요.

```
packages/tailwind-config/
├── package.json         "name": "@repo/tailwind-config", exports "." → shared-styles.css
├── shared-styles.css    @import 'tailwindcss' + @config './tailwind.config.js' + @source '../ui/src'
└── tailwind.config.js   px 확장 (export default)
```

```
/* apps/<app>/src/app/globals.css */
@import '@repo/tailwind-config';
```

**Why** v4는 설정 파일을 자동으로 찾지 않아서 CSS에서 `@config`로 불러와야 해요. 앱마다 `../../../../tailwind.config.js` 같은 긴 상대 경로를 쓰는 대신, 경로는 패키지 안에서 한 번만(`./tailwind.config.js`) 쓰고 앱은 패키지 이름만 알면 돼요. 설정이 바뀌어도 앱 파일은 그대로예요.

**How**

- 각 앱 `package.json`의 devDependencies에 `"@repo/tailwind-config": "workspace:*"`를 넣고 `pnpm install`해요.
- `tailwind.config.js`는 `export default`(ESM)로 써요. 설정에서 `content`는 뺐어요. v4는 앱 폴더를 자동으로 스캔하고, 앱 밖의 `packages/ui`만 `@source`로 추가해요.
- v4에서 JS 설정의 `corePlugins`, `safelist`, `separator`는 쓸 수 없어요. 지금 설정은 `theme`만 쓰니 문제없어요.
- Prettier 클래스 정렬은 `.prettierrc`의 `"tailwindStylesheet": "./packages/tailwind-config/shared-styles.css"`를 기준으로 해요.
- 처음 세팅할 때 `h-100`이 100px로 나오는지 개발자 도구로 한 번 확인해요. 설정이 안 불러와지면 기본값(400px)으로 보여요.

</div>

<div class="part" markdown="1">
<p class="part-no">5부 · 백엔드 규칙</p>

## 11. DB와 환경

</div>

<div class="rules" markdown="1">

**핵심 규칙**

- Route Handler에서는 반드시 `@repo/db`의 `connectDB()`로 연결해요.
- `@repo/db`, `@repo/api`, `@repo/storage`, `lib/storage`, `lib/email`은 **서버 전용**이에요. `"use client"`에서 import 금지.
- 로그인하는 **회원**과 기수에 등록된 **수강생**은 서로 다른 데이터예요.

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">백엔드 API와 DB</p>

**What** 각 앱의 `src/app/api/**/route.ts`가 백엔드 API예요. DB 연결과 모델은 `@repo/db`에 모아 모든 앱이 같이 써요.

**Why** web, admin, qr이 같은 DB를 쓰니까, 모델을 한곳에 두면 앱마다 데이터 구조가 달라지지 않아요.

**How** 직접 `mongoose.connect()`를 부르면 연결이 계속 쌓여 서버가 멈출 수 있어요. 항상 `connectDB()`를 써요.

</div>

### 환경별 데이터

| 어디서 실행하나 | DB · 파일 저장소 | 이메일 발송 |
| --- | --- | --- |
| 내 PC (localhost) | development DB · dev 버킷(공개·비공개) | 키가 있으면 발송 + 초대 링크 서버 로그 |
| Preview (PR) | development DB · dev 버킷(공개·비공개) | 발송 안 함 |
| Staging (dev.bims.kr) | development DB · dev 버킷(공개·비공개) | 발송 안 함 |
| Production | production DB · prod 버킷(공개·비공개) | 발송 |

- 두 DB는 연결되지 않아요. 개발 중 만든 테스트 데이터가 실제 서비스에 나타나지 않으니 마음껏 테스트해도 돼요.
- 회원 계정과 관리자 계정도 DB마다 따로예요. 내 PC에서 가입한 계정으로는 실제 서비스에 로그인할 수 없어요.
- Preview·Staging용 테스트 데이터는 `pnpm seed`로 development DB에 채워요. 시드 데이터의 이메일은 존재하지 않는 도메인을 써요.

### 회원과 수강생

| 호칭 | 뜻 | 쓰는 곳 |
| --- | --- | --- |
| 회원 | 사용자 홈페이지에 가입한 계정. 누구나 가입할 수 있어요. | 게시판, 마이페이지, admin 게시판·차단 관리 |
| 확정 대기자 | 합격했지만 아직 수강을 확정하지 않은 지원자. 수강생이 아니에요. | admin 신청 관리 |
| 수강생 | 합격한 뒤 초대 링크에서 수강을 확정해 기수에 등록된 학생 | admin 부트캠프 관리(수강생, 출결, 보고서), 기수 뱃지, QR 출결 |

<div class="wwh" markdown="1">

<p class="wwh-title">CMS 게시물 상태</p>

**What** 뉴스·후기는 `draft`(임시저장) / `published`(게시) / `hidden`(비공개) 상태를 가져요.

**How** 사용자 화면 API는 `published`만 돌려줘요. 미리보기는 admin의 새 탭(`/cms/preview`)에서 사용자 화면과 같은 컴포넌트로 보여 줘요(같이 쓸 컴포넌트는 `packages/ui`로). Hero Banner는 최대 8장이고, 순서 값(`order`)을 드래그 앤 드롭으로 바꿔 한 번에 저장해요.

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">회원과 수강생을 따로 두는 이유</p>

**What** 회원은 `users`, 수강생은 기수에 속한 `students`로 두고, 합격자가 초대 링크에서 수강을 확정하면 수강생이 만들어지면서 회원과 연결돼요.

**Why** 수강신청은 회원·비회원 구분 없이 누구나 하고, 한 회원이 여러 기수의 수강생이 될 수 있어요. 회원이 탈퇴해도 수강생의 출결 기록은 남아야 해서 둘을 나눠요.

**How**

- 신청(`applications`)은 기수에 속하고, 승인하면 "확정 대기"가 되고, 합격자가 수강을 확정하면 같은 기수의 수강생이 만들어져요. **신청 이력은 결과와 상관없이 남겨** 신청자 수·합격률 통계에 써요.
- 같은 이메일로 같은 기수에 중복 신청할 수 없어요.
- 수강생이 DROP되어도 삭제하지 않고 상태(`DROPPED`)와 사유·구분·처리자·일시를 기록해요.
- 초대 코드는 1회용이고 만료 시각을 저장해요(기본 30일, 상수 `INVITE_CODE_EXPIRE_DAYS`). 등록은 수강 확정 페이지에서 **"수강 확정하기" 버튼을 눌러 POST로만** 처리하고, 링크를 여는 GET에서는 처리하지 않아요. 이 POST에 전화번호·성별·동의 정보가 함께 들어가요.
- 한 회원이 여러 기수의 수강생과 연결될 수 있어요.
- 회원가입은 이메일(아이디), 비밀번호(+확인), 닉네임만 받아요. 비밀번호는 8자 이상·영문+숫자, 닉네임은 2~12자·한글·영문·숫자만, 대소문자만 다른 닉네임도 중복이라 쓸 수 없어요.
- 수강생 정보는 이름·이메일(신청서)과 전화번호·성별(수강 확정 페이지) 4개예요. 주소는 받지 않아요.
- 전화번호·성별은 `students`에 저장하고, **수강생용 API로는 조회·수정할 수 없게** 해요. 마이페이지에도 보여 주지 않아요. 정정은 admin에서 관리자만 해요.

</div>

## 12. 로그인

<div class="rules" markdown="1">

**핵심 규칙**

- **web과 qr은 로그인을 공유**하고, admin은 관리자 전용 로그인을 따로 써요.
- 로그인 확인은 web·qr은 `getMemberSession(headers)`, admin은 `getAdminSession(headers)`로 해요. `auth.api.getSession`을 직접 부르면 같은 세션을 여러 번 조회하게 돼요.
- 토큰을 `localStorage`에 저장하거나 `Authorization` 헤더로 보내지 않아요.

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">Better Auth</p>

**What** 로그인하면 세션은 DB에 저장되고, 브라우저에는 세션 번호만 HttpOnly 쿠키로 전달돼요.

**Why** HttpOnly 쿠키는 JavaScript로 읽을 수 없어 악성 스크립트가 로그인 정보를 훔쳐 가기 어려워요. QR 스캔은 로그인한 수강생만 할 수 있어서 web 로그인을 qr에서도 써야 하고, 관리자 권한은 섞이면 위험해서 분리해요.

**How**

- 회원 쿠키는 `.bims.kr` 전체에서 공유돼서 web(`bims.kr`)과 qr(`qr.bims.kr`)이 같은 로그인을 써요.
- admin 코드에서는 `web.`으로 시작하는 쿠키를 절대 쓰지 않아요. 브라우저가 이 쿠키를 admin에도 보내기 때문이에요.
- **쿠키 이름은 환경마다 달라요**: 배포에서는 `__Secure-web.session_token`, 로컬에서는 `web.session_token`이에요. 쿠키 이름을 직접 읽는 코드를 쓰지 말고 Better Auth의 `getSession`으로만 세션을 확인해요.
- Preview 주소(`*.vercel.app`)에서는 web ↔ qr 로그인 공유가 동작하지 않아요. 고장이 아니에요. 로컬은 `localhost:3000`(web)과 `localhost:3002`(qr)로 띄우면 로그인이 공유돼요(쿠키는 포트를 구분하지 않아요). `web.localhost`·`qr.localhost`는 브라우저가 `Domain=localhost` 쿠키를 거부해서 공유되지 않아요.

</div>

| 구분 | 로그인 유지 |
| --- | --- |
| 회원 (수강생 포함) | 7일 안에 한 번이라도 접속하면 계속 유지. "로그인 유지"는 기본 해제이고, 체크하지 않으면 브라우저를 닫을 때 로그아웃 |
| 관리자 | 12시간 (`ADMIN_SESSION_HOURS=12`). 지나면 다시 로그인 |

관리자 계정은 회원가입이 없어요. **관리자 비밀번호는 super_admin만 바꿀 수 있어요**(관리자 본인이 바꾸는 화면 없음, 2026-12-14). **관리자 계정은 데모 3개(super_admin·admin·manager)뿐이에요.** dev는 `pnpm seed`, prod는 24시간 초기화가 만들고 매번 원래 상태로 덮어써요. 방문자가 데모 super_admin으로 만든 계정은 다음 초기화 때 지워져요. 최초 로그인 때 비밀번호를 강제로 바꾸게 하지 않고, **데모 계정은 역할과 관계없이 비밀번호·이메일 변경, 역할 변경, 비활성화, 삭제를 막아요**(Better Auth 기본 경로를 직접 호출해도 403). 여러 회사 담당자가 같은 날 같은 데모 계정으로 들어오는데, 한 사람이 비밀번호를 바꾸면 다른 사람이 로그인할 수 없기 때문이에요.

<div class="wwh" markdown="1">

<p class="wwh-title">관리자 로그인 실패 차단</p>

**What** 같은 IP에서 관리자 비밀번호를 **3회 연속 틀리면 그 IP의 관리자 로그인을 15분간 막아요.** 시간이 지나면 자동으로 풀리고, 로그인에 성공하면 실패 횟수가 초기화돼요. 영구 차단이나 허용 IP 목록은 쓰지 않아요(콘텐츠 기획서 13장).

**Why** admin은 누구나 주소로 들어올 수 있는 웹페이지라 비밀번호 무작위 대입에 노출돼요. 입장은 열어 두고 실패만 늦추는 게 현재 규모에서 가장 현실적이에요.

**How** 두 단계로 만들어요.

1. **기본 보호 (설정만)**: Better Auth에 내장된 요청 제한(rate limit)을 관리자 인스턴스에서 켜요. Vercel은 요청마다 다른 서버가 처리할 수 있어서, 기본값인 메모리 저장은 효과가 없어요. 반드시 `storage: "database"`로 MongoDB에 기록해요. 이 기능은 "실패 횟수"가 아니라 "요청 횟수"를 세요.
2. **실패 횟수 차단 (직접 구현)**: `admin_login_failures` 컬렉션에 IP별 실패 횟수와 차단 해제 시각을 저장해요(TTL 인덱스로 자동 정리). Better Auth의 hooks로 로그인 요청 **전**에 차단 중인지 확인해 429를 돌려주고, 요청 **후** 실패면 횟수를 올리고 성공이면 지워요.

- IP는 Vercel이 넣어 주는 `x-forwarded-for` 헤더에서 읽어요. 로컬에서는 항상 같은 값이라 테스트할 때 차단을 풀려면 컬렉션을 비워요.
- 차단 횟수(3회)와 시간(15분)은 상수로 둬요.
- 2단계도 1차에 넣어요(2026-12-13 확정, 구현 완료).

</div>

## 13. 파일 업로드와 삭제

<div class="rules" markdown="1">

**핵심 규칙**

- 파일은 DB가 아니라 **Cloudflare R2**에 저장하고, DB에는 전체 주소가 아니라 **파일 키**(예: `board/<uuid>.webp`)만 저장하고, 화면에서 `R2_PUBLIC_URL + '/' + key`로 주소를 만들어요.
- 버킷은 환경(dev·prod)마다 **공개·비공개 2개**예요. 게시판·프로필·CMS 이미지는 공개 버킷, 포트폴리오는 비공개 버킷에 둬요.
- 업로드는 **회원 업로드**(게시판·프로필)와 **신청 첨부**(포트폴리오, 로그인 불필요) 두 종류예요.
- 시간이 지나 자동으로 지워지는 건 `temp/`뿐이에요. 나머지는 **정해진 동작이 있을 때** 코드가 지워요.

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">presigned URL 업로드</p>

**What** 브라우저가 서버를 거치지 않고 R2에 바로 올리도록, 서버는 "잠깐만 쓸 수 있는 업로드 주소(presigned URL)"만 만들어 줘요.

**Why** 서버가 파일을 받아서 다시 올리면 Vercel 함수의 요청 크기 제한에 걸리고 느려져요. 업로드 주소는 몇 분 뒤 만료돼서 아무나 버킷에 올릴 수 없어요. R2는 AWS S3와 같은 방식이라 실무 S3에도 그대로 통해요.

**How**

1. 브라우저 → API: "이 파일 올릴게요" (이름, 타입, 크기)
2. API: 아래 표의 검사 → `temp/` 경로의 presigned URL 발급 (파일 키는 서버가 만듦)
3. 브라우저 → R2: presigned URL로 `temp/`에 직접 PUT (이미지는 공개 버킷 `temp/`, 포트폴리오는 비공개 버킷 `temp/`)
4. 브라우저 → API: 게시글 저장 / 수강신청 제출
5. API: `temp/` 파일을 같은 버킷의 정식 경로로 복사하고, 정식 키만 MongoDB에 저장

</div>

### 업로드 두 종류

| | 회원 업로드 | 신청 첨부 | 관리자 업로드 |
| --- | --- | --- | --- |
| 쓰는 곳 | 게시글 이미지, 프로필 이미지 | 수강신청 포트폴리오 | 배너, 강사 소개, 뉴스·인터뷰 썸네일·본문 |
| 로그인 | 필요 | **필요 없음** (회원·비회원 모두) | 관리자(admin 이상) |
| 파일 | 이미지 jpg·png·webp·gif, 장당 5MB (게시판은 글당 5장) | pdf, docx 1개, 최대 10MB. 모집 옵션에 따라 사용 안 함 / 선택 / 필수 | 이미지 jpg·png·webp, 긴 변 1920px·짧은 변 1080px 이하, 10MB 이하 (CMS 본문은 글당 5장) |
| 발급 API 검사 | 로그인 + 타입·크기 | 타입·크기만 | 관리자 로그인 + 타입·크기, 규격은 브라우저와 서버가 같은 함수로 확인 |
| 정식 경로 | 공개 버킷 `board/`, `profile/` | 비공개 버킷 `applications/` | 공개 버킷 `cms/`(강사는 `cms/instructors/`) |

<div class="callout info" markdown="1">

**R2는 비회원 업로드를 막지 않아요** · presigned URL 방식에서 로그인 확인은 우리 서버가 넣는 조건이에요. 신청용 발급 API에서는 이 조건을 빼고 타입·크기만 검사하면 돼요. 게시판·프로필용 API는 그대로 회원 전용이에요.

</div>

### 파일을 지우는 시점

| 파일 | 지우는 시점 | 남기는 것 |
| --- | --- | --- |
| `temp/` | 업로드 1일 뒤 자동 (R2 수명 주기 규칙) | - |
| 포트폴리오 `applications/` | 신청을 **승인하거나 불합격 확정**한 직후 | 신청 정보와 처리 결과(통계용). 신청자 화면에는 "파일 삭제됨" 표시 |
| 게시글 이미지 `board/` | 게시글 삭제, 수정으로 이미지가 빠질 때, 작성자 탈퇴 | - |
| 프로필 이미지 `profile/` | 프로필 이미지 변경, 회원 탈퇴 | - |
| 관리자 이미지 `cms/` | 배너·뉴스·인터뷰 삭제, 수정으로 이미지가 빠질 때, 강사 제거·이미지 교체 | - |
| 과제 제출 파일 `assignments/` | 데모 초기화 때(1차는 시드 파일만) | - |

<div class="wwh" markdown="1">

<p class="wwh-title">포트폴리오는 "처리할 때" 지워요</p>

**What** 포트폴리오는 관리자가 신청을 승인하거나 불합격 확정하는 API 안에서 R2 삭제를 요청하고, 신청 기록의 파일 정보를 비워요.

**Why** `temp/`처럼 하루 단위로 지우면, 신청한 지 하루가 지난 뒤에는 관리자가 포트폴리오를 볼 수 없어요. 그래서 "처리 전까지 보관, 처리하면 삭제"로 해요.

**How**

- 처리 전에는 admin 이상이 신청자 목록에서 신청 정보를 모두 보고 포트폴리오를 내려받을 수 있어요. 근거는 신청 마지막 단계의 **필수 약관 동의**예요(17장).
- 삭제에 실패해도 승인·불합격 처리는 유지하고, 실패 상태를 기록해 다시 시도할 수 있게 해요.

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">회원 탈퇴</p>

**What** 게시글과 댓글은 지우지 않고 작성자 표시를 **"탈퇴한 사용자"**로 바꿔요. 그 회원의 프로필 이미지와 게시글 첨부 이미지는 R2에서 삭제하고, 기수 뱃지도 표시하지 않아요. 차단 기록도 지워요(2026-12-16).

**How**

- 탈퇴 시 작성자 표기를 바꾸거나 회원 참조를 끊어서, 글·댓글이 탈퇴한 회원의 닉네임을 보여 주지 않게 해요.
- 본문 이미지가 지워지므로, 그 자리는 깨진 이미지가 아니라 안내 문구로 보이게 처리해요.
- R2 삭제는 DB 처리가 끝난 뒤 `removeObjects(keys)`로 해요. 삭제가 실패해도 응답은 성공이고, Sentry에는 실패한 키의 **개수만** 보내요(12번, #74).
- 수강생 기록(출결, 신청 이력)은 남고, 회원과의 연결만 끊겨요.

</div>

<div class="callout warn" markdown="1">

**temp/ 주소를 저장하지 마세요** · 게시글·신청서에는 꼭 정식 경로로 옮긴 키를 저장해요. `temp/` 키를 저장하면 하루 뒤 파일이 깨져요. 반대로 글을 저장하지 않고 나가면 `temp/` 파일은 하루 뒤 자동으로 사라지니, 주인 없는 파일을 지우는 코드는 만들 필요가 없어요.

</div>

## 14. 이메일 발송

<div class="rules" markdown="1">

**핵심 규칙**

- 메일 6종(신청 완료, 합격 + 초대 링크, 불합격, 합격 취소, 문의 답변, 이메일 인증번호)은 **1차 기능**이에요. 개발 완료 시점에 실제 이메일로 시연해요.
- **Production에서만 실제로 발송**하고, Preview·Staging에서는 보내지 않아요.
- **로컬 개발에서는 초대 링크를 서버 로그로도 확인**할 수 있어요. 매번 메일함을 열지 않고 신청 사이클을 테스트하기 위해서예요.
- **Production에는 console 출력이 없어요.** 로그는 개발 모드에서만 실행돼요.

</div>

### 보내는 메일

메일 문구는 콘텐츠 기획서 7.4장의 템플릿을 그대로 써요. 모든 메일은 공통 안내문(한국어·영어) → 본문(한국어) → 공통 바닥글(한국어) 순서이고(영어는 안내문에만, 2026-12-27 PM 결정), 이름·과정·기수는 변수로 채워요. 보내는 이름은 **T/O Camp**예요.

| 메일 | 언제 | 받는 사람 | 내용 |
| --- | --- | --- | --- |
| 신청 완료 확인 | 수강신청 제출 즉시 | 신청서의 이메일 | 신청 접수 안내 |
| 합격 안내 | 관리자가 **승인**할 때 자동 | 합격자 | 초대 코드와 초대 링크 (템플릿 자동 생성) |
| 불합격 안내 | 관리자가 **불합격 확정**할 때 자동 | 불합격자 | 지원 감사 안내 (템플릿 자동 생성) |
| 합격 취소 안내 | 관리자가 **합격 취소**할 때 자동 | 합격이 취소된 사람 | 합격 취소와 초대 링크 사용 불가 안내 (템플릿 자동 생성) |
| 문의 답변 | 관리자가 답변을 작성하고 **"답변 보내기"**를 누를 때 | 문의 폼에 적은 답변 받을 이메일 | 관리자가 쓴 답변 내용 |

승인·불합격·합격 취소·답변 보내기는 발송 전에 admin에서 "OOO@…로 발송됩니다" 확인창을 띄워요.

### 환경별 동작

| 환경 | 실제 발송 | 서버 로그 (초대 링크) |
| --- | --- | --- |
| 내 PC (`pnpm dev`) | `.env.local`에 키가 있으면 발송 | **출력** |
| Preview · Staging | 안 함 (키를 넣지 않음) | 출력 안 함 |
| Production | **발송** | **출력 안 함** |

<div class="wwh" markdown="1">

<p class="wwh-title">개발 중 초대 링크 확인하기</p>

**What** 승인하면 `pnpm dev`를 띄운 터미널에 `[notify] accepted → 이메일 / 초대 링크`가 한 줄 찍혀요.

**Why** 신청 → 승인 → 수강 확정을 테스트할 때마다 메일함을 여는 건 번거로워요. 로그의 링크를 복사해 바로 수강 확정 페이지로 갈 수 있어요.

**How**

1. admin 신청 목록에서 지원자를 합격 처리해요.
2. 터미널의 초대 링크를 복사해 브라우저 주소창에 넣어요.
3. 로그인 또는 회원가입 → 전화번호·성별 입력 → "수강 확정하기".

</div>

<div class="callout warn" markdown="1">

**console.log 규칙과 부딪히지 않게** · CI의 ESLint는 `console.log`를 막아요. 이 출력은 `lib/email/notify.ts` **한 곳에서만**, `process.env.NODE_ENV === 'development'`일 때만 실행하고, 그 줄에 `// eslint-disable-next-line no-console`와 이유를 주석으로 남겨요. 다른 곳의 `console.log`는 CI에서 막히고, 이 한 줄도 개발 모드 조건 안에 있어서 Production에서는 실행되지 않아요. 그래서 별도의 console 제거 설정은 두지 않아요. 다른 곳에서 초대 링크를 찍지 마세요.

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">Resend</p>

**What** 코드에서 API 한 번으로 메일을 보내 주는 이메일 발송 서비스예요. React 컴포넌트로 메일 템플릿을 만드는 React Email과 함께 쓰기 좋아요.

**Why** Next.js와 쓰기 쉽고 무료 플랜이 있어요. 무료 플랜은 **하루 100통, 한 달 3,000통**까지라 데모에는 충분해요. 한도에 닿으면 추가 요금 없이 발송이 멈춰요.

**How**

- 6종 메일을 알림 함수 하나씩으로 만들어요(`notify.applicationReceived`, `notify.accepted`, `notify.rejected`, `notify.acceptanceCanceled`, `notify.inquiryReply`, `notify.emailCode`).
- 발송 키(`RESEND_API_KEY`)는 **production Environment와, 메일을 실제로 받아 볼 사람의 `.env.local`에만** 넣어요. Resend 무료 한도(하루 100통)는 팀 계정 전체가 같이 쓰거든요. Preview·Staging에는 넣지 않아서 자연스럽게 발송이 막혀요. 키가 없으면 발송을 건너뛰고 오류를 내지 않아요. 초대 링크는 `pnpm dev` 터미널 로그로 확인하면 돼요.
- 메일 코드는 `packages/email`(`@repo/email`)에 한 벌 있고, web·admin은 `@/lib/email`로 가져다 써요. 보내는 주소는 `T/O Camp <no-reply@mail.bims.kr>`(`EMAIL_FROM`)예요. 로컬에서 키를 넣는다면 `EMAIL_FROM`도 같은 `.env.local`에 꼭 같이 넣어요. 비어 있으면 Resend가 거절해서 모두 실패(`FAILED`)로 나오고, 실패도 하루 90통에 세져요.
- 초대 링크의 기준 주소는 `APP_BASE_URL`로 관리해요. Preview 주소가 메일에 들어가지 않게요.
- 로컬에서 실제 발송을 테스트할 때는 **내가 받을 수 있는 주소**로 해요. 시드 데이터의 이메일은 가짜 도메인이라 가지 않아요.

</div>

<div class="callout warn" markdown="1">

**도메인 인증 (완료, 2026-12-13)** · Resend에는 메일용 서브도메인 `mail.bims.kr` **하나만** 등록돼 있고 verified 상태예요(지역 Tokyo, ap-northeast-1). Resend는 등록한 도메인과 정확히 같은 도메인 주소로만 보낼 수 있어서, 보내는 주소는 `no-reply@mail.bims.kr`이에요. 열람·클릭 추적과 수신은 꺼 두었어요. DNS는 호스팅KR이 아니라 Cloudflare에 있고, 레코드는 모두 DNS only예요.

| Type | Name | 용도 |
| --- | --- | --- |
| TXT | `resend._domainkey.mail` | DKIM |
| MX | `send.mail` → `feedback-smtp.ap-northeast-1.amazonses.com` (10) | SPF용 반송 주소 |
| TXT | `send.mail` → `v=spf1 include:amazonses.com ~all` | SPF |
| CNAME | `rsend.mail` → `send.forge.rmta.net` | Resend 인증용 |
| TXT | `_dmarc` → `v=DMARC1; p=none;` | DMARC(스팸 분류 줄이기, 막지는 않음). **시연 전 PM이 추가** |

API 키는 권한을 Sending access, `mail.bims.kr`로 제한해서 써요.

</div>

### 악용 방지

데모에서도 실제로 메일이 나가기 때문에 아래를 지켜요.

- 같은 이메일 + 같은 기수 중복 신청 차단, 이메일·접속 환경별 신청 횟수 제한
- 일일 발송 상한을 설정값으로 두기 (Resend 무료 한도 100통보다 낮게)
- 메일 본문에 "본인이 신청하지 않았다면 무시해 주세요"와 "데모 서비스" 표기
- 신청 폼에 "입력한 이메일로 신청 완료 메일이 실제 발송됩니다" 안내, 신청·문의·회원가입·수강 확정에서 이메일 인증번호 확인(17장)

## 15. QR 출결

<div class="callout info" markdown="1">

**모의 구현이에요** · 실제 납품에서는 고용노동부 QR 출결 앱을 써요. 이 기능의 목적은 **"수강생이 스캔하면 서버가 판정하고, 관리자 화면에 자동으로 반영된다"**는 흐름을 보여 주는 거예요. 그래서 실무처럼 QR을 수업 시간에만 여는 제한은 두지 않았어요(콘텐츠 기획서 13.4). 위치·기기 검증도 하지 않아요.

</div>

<div class="rules" markdown="1">

**핵심 규칙**

- QR은 **기수마다 하나**, qr 페이지에 **시간 제한 없이 항상** 보여요. 시간대별 입실·퇴실 QR과 수동 QR은 없어요.
- 입실·퇴실은 **서버가 스캔 순서와 서버 시간으로** 판정해요.
- 관리자 출결 화면은 **몇 초마다 자동 갱신**돼서, 스캔 결과가 새로고침 없이 나타나요.

</div>

### 판정 규칙

| 오늘(한국 날짜) 스캔 | 조건 | 결과 |
| --- | --- | --- |
| 오늘 수업이 없음 | - | 거절 "오늘은 수업이 없습니다" |
| 첫 스캔 | 수업 시작 전 | 출석 (입실) |
| 첫 스캔 | 수업 시작 이후 | 지각 (입실, 유예 없음) |
| 두 번째 스캔 | 수업 종료 전 | 조퇴 (퇴실) |
| 두 번째 스캔 | 수업 종료 이후 | 퇴실 |
| 세 번째 이후 | - | 거절 "오늘 출결이 이미 끝났습니다" |

입실 없이 수업이 끝나거나, 입실만 하고 그날이 지나면 "미확인"으로 남고 관리자가 확정해요.

<div class="callout warn" markdown="1">

**시간 비교는 항상 서버 시간으로** · 브라우저의 `Date`는 기기 시계나 OS의 지역(시간대) 설정을 바꾸면 쉽게 속일 수 있어요. 그래서 출석·지각·조퇴·퇴실 판정은 모두 **서버가 스캔 요청을 받은 시각**으로 해요.

- 요청 본문에 시각 값을 받지 않아요. 받으면 지각을 출석으로 바꿔 보낼 수 있어요.
- "오늘"은 서버 시각의 한국 날짜예요.
- 시간대: Vercel 서버는 UTC로 동작해요. 수업 시각은 UTC로 저장하고, 화면에 보여 줄 때만 한국 시간(Asia/Seoul)으로 바꿔요.

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">관리자 화면 자동 반영</p>

**What** 출결 현황 화면이 몇 초(예: 5초)마다 서버에서 최신 출결을 다시 가져오고, 방금 들어온 기록을 강조해요.

**Why** 데모에서 가장 보여 주고 싶은 장면이 "휴대폰으로 스캔 → 관리자 화면에 바로 뜸"이에요.

**How** TanStack Query의 `refetchInterval`로 폴링해요. Vercel(서버리스)에서는 WebSocket이나 SSE 같은 상시 연결이 까다로워서, 이 규모에서는 폴링이 가장 단순하고 확실해요.

</div>

| 단계 | 어디서 | 하는 일 |
| --- | --- | --- |
| 1. 표시 | qr | 로그인을 확인하고, 본인 기수의 QR(항상)과 오늘 수업 시간, 오늘 내 출결 상태를 보여 줘요. 아니면 로그인 후 같은 페이지로 돌아와요. |
| 2. 스캔 | qr (휴대폰) | 같은 페이지의 "QR 스캔하기"로 PC 화면의 QR을 읽어 서버로 보내요. |
| 3. 판정·기록 | qr API | QR 유효성, 기수 소속, 오늘 수업, 스캔 순서를 확인해 출결로 기록해요. 동시에 두 번 눌러도 꼬이지 않게 조건부 업데이트로 저장해요. |
| 4. 반영 | admin | 출결 현황 화면이 자동 갱신돼 결과가 나타나요. 미확인은 관리자가 확정하거나 수정해요(수정 출처 기록). |

- QR은 주기적으로 바뀌지 않아요. QR이 외부로 퍼지는 문제는 실제 운영 단계의 예외 상황으로 보고, 기수 QR 재발급은 **제안으로만** 남겨 두었어요(1차에 만들지 않음). QR 기능에는 힘을 덜 들이고 다른 기능에 집중해요.
- 데모 기수는 주말 포함 매일 수업이 있어서 언제 들어와도 체험할 수 있어요(16장 시드).
- 로컬에서 web ↔ qr 로그인 공유는 `localhost:3000`(web)과 `localhost:3002`(qr)로 확인해요. Preview에서는 로그인 공유가 안 돼요.

## 16. 데모 운영

<div class="rules" markdown="1">

**핵심 규칙**

- 데모(Production)는 **24시간마다 초기 더미 데이터 상태로 되돌려요.** 텅 빈 상태가 되지 않게 지운 뒤 바로 다시 채워요.
- 이 기능은 **1차 기능**이지만 우선순위가 낮아 **프로젝트 후반**에 적용해요. 지금은 구조만 알아 두면 돼요.
- 되돌릴 기본 더미 데이터(과정·기수, 신청, 수강생, 출결, CMS, 게시판, 문의 등) 목록은 콘텐츠 기획서 9장과 `docs/specs/17-demo-reset.md`에 있어요. `pnpm seed`도 이 목록을 기준으로 먼저 만들어 두면 초기화를 구현할 때 그대로 쓸 수 있어요.

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">Vercel Cron 예약 실행 (데모 초기화)</p>

**What** Vercel Cron이 정해 둔 시간마다 관리자 앱의 API를 불러요. 데모 초기화는 `/api/cron/demo-reset`이 해요.

**Why** 데모는 누구나 데이터를 만들고 지울 수 있어서, 주기적으로 처음 상태로 돌려야 다음 방문자도 같은 화면을 볼 수 있어요. 개발용 `pnpm seed`가 쓰는 시드 코드(`buildSeed`)를 그대로 재사용할 수 있고, DB와 R2 파일 정리를 한 번에 처리할 수 있어요. GitHub Actions의 예약 실행은 저장소에 60일 동안 활동이 없으면 꺼져서 쓰지 않아요(2026-12-18).

**How**

1. `apps/admin/vercel.json`의 `crons`가 매일 새벽 4시대(`0 19 * * *` UTC, 04:00~04:59)에 실행해요. 운영 배포에서만 돌고, Vercel에 등록한 `CRON_SECRET`이 맞아야 실행돼요. 자동 초기화는 납품할 때 이 값을 등록해서 켜요(17번 "실행 방식").
2. API가 `buildSeed(초기화 시각)`로 만든 데이터로 운영 DB의 데모 컬렉션을 다시 채워요. 날짜는 초기화 시각 기준 상대값이라 매일 "지금"에 맞춰져요.
3. 관리자 데모 계정(super_admin, admin, manager)은 지우지 않고 원래 상태(비밀번호·이메일·역할·활성 상태)로 덮어써요. 방문자가 만든 관리자 계정은 지워요. 데모 계정은 평소에도 비밀번호·이메일 변경·삭제를 막아요.
4. 실패하면 Sentry에 에러가 남아요. Vercel은 다시 실행해 주지 않으므로 Cron Jobs 화면에서 직접 한 번 실행해요.

</div>

<div class="callout warn" markdown="1">

**R2 파일도 함께 정리해요** · DB만 되돌리면 방문자가 데모에서 올린 게시글·프로필 이미지가 주인 없는 파일로 R2에 남아요. 시드 데이터용 이미지는 지우지 않는 공개 버킷 `seed/` 경로에 두고(포트폴리오·과제 예시 PDF는 시드 코드가 만들어 비공개 버킷에 바로 올려요), 방문자가 올린 파일(`board/`, `profile/`, `cms/`, `applications/`)은 같은 초기화 작업이 지운 뒤 예시 PDF를 다시 올려요(17번). 개발 DB는 초기화 대상이 아니에요. `pnpm seed`로 직접 채워요.

</div>

<div class="callout" markdown="1">

**`pnpm seed` 쓰는 법 (개발 DB)**

- `apps/admin/.env.local`의 `MONGODB_URI`와 `R2_*` 값, 그리고 관리자 데모 비밀번호 `SEED_SUPER_ADMIN_PASSWORD`와 `SEED_ADMIN_PASSWORD`를 써요. 비밀번호 값은 PM에게 받아요. 없으면 아무것도 지우지 않고 멈춰요(2026-12-27).
- DB를 채운 뒤 포트폴리오·과제 예시 PDF 11개를 dev 비공개 버킷에 올려요. 그래서 시드 직후 관리자 화면에서 바로 내려받을 수 있어요(2026-12-16).
- **development 클러스터에서만 실행돼요.** 접속 주소 호스트에 `-dev`가 없거나 비공개 버킷 이름에 `-dev-`가 없으면 거부해요. prod에는 쓰지 않아요.
- dev DB는 팀 공용이라 시드를 돌리면 19개 컬렉션이 통째로 다시 깔려요(로그인 실패·공개 폼 횟수 기록 컬렉션은 비우기만 해요)(팀원 테스트 데이터, Preview·Staging 화면도 함께 바뀌어요). 시드가 아닌 회원 계정은 남지만 그 계정의 글·연결은 사라지고, 데모가 아닌 관리자 계정은 지워져요. 1차 개발이 끝나 지금은 알리지 않고 실행해도 돼요(2026-12-27 PM 결정). 다른 사람이 dev DB로 작업하고 있을 때만 먼저 알려 주세요.
- 한 명이 시드하면 다른 팀원은 다시 돌릴 필요 없이 데모 계정으로 바로 로그인할 수 있어요. 아이디와 회원 비밀번호는 `packages/db/src/seed/data/accounts.ts`에 있고, 관리자 비밀번호는 `apps/admin/.env.local`에 있어요. 팀원마다 값이 다르면 마지막에 시드한 사람의 값으로 바뀌므로, PM에게 받은 값을 그대로 써요.
- 두 명이 동시에 실행하면 중복 키 오류로 중간에 멈출 수 있어요. 한 번 더 실행하면 정상이에요.
- 초대 코드·QR 토큰은 실행할 때마다 새로 만들어져요. 출력해 둔 QR과 적어 둔 초대 코드는 시드 후 다시 확인해요.

</div>

초대 코드(30일)는 만료 시각을 저장하고 검증할 때마다 확인해요. 관리자 화면에 "만료" 상태를 보여야 해서 TTL로 지우지 않아요. QR은 시간 제한이 없어 만료가 없어요.

<div class="part" markdown="1">
<p class="part-no">6부 · 운영</p>

## 17. 분석 · 에러 · 개인정보

</div>

<div class="rules" markdown="1">

**핵심 규칙**

- 분석 이벤트와 에러 로그에 **이메일·이름·전화번호를 절대 넣지 않아요.**
- GA4와 Sentry는 **Production에서만** 동작해요. **GA4는 admin을 측정하지 않고**(운영진 접속은 방문 분석 대상이 아님), **Sentry는 admin을 포함한 4개 앱 모두** 에러를 수집해요.
- 새 개인정보를 수집하면 **처리방침도 함께** 고치고 PR에 적어요.

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">GA4 + GTM (웹 분석)</p>

**What** GA4는 방문자가 어디서 와서 무엇을 하는지 측정하고, GTM은 추적 태그를 관리하는 창구예요.

**Why** "홍보 사이트를 본 사람 중 몇 명이 수강신청 화면으로 갔나" 같은 질문에 숫자로 답할 수 있어요. T/O(about.bims.kr)와 홈페이지(bims.kr)는 같은 도메인 아래에 있어서 교차 도메인 설정 없이 같은 방문자로 이어서 측정해요(GA4 쿠키 도메인 `bims.kr`).

**How** 이벤트는 `lib/analytics/events.ts`에 정의된 이름만 `trackEvent()`로 보내요(값은 문자열·숫자만). 확정된 이벤트는 아래 6개예요. 클릭(`*_click`)과 완료(`*_submit`, `sign_up`)를 함께 보면 "버튼을 누른 사람 중 몇 명이 끝까지 마쳤나"를 알 수 있어요. 완료 이벤트는 서버 응답이 성공한 뒤에만 보내요.

| 이벤트 | 언제 | 앱 | 명세 |
| --- | --- | --- | --- |
| `apply_click` | T/O 튜토리얼에서 사용자 홈페이지 데모 링크 클릭 | about | 18 |
| `enroll_click` | 기수 상세의 수강신청 버튼 클릭 | web | 05 |
| `enroll_submit` | 수강신청 접수 완료(서버 응답 성공 후) | web | 05 |
| `sign_up` | 회원가입 완료(서버 응답 성공 후) | web | 02 |
| `inquiry_submit` | 문의 접수 완료(서버 응답 성공 후) | web | 11 |
| `qr_scan` | QR 스캔 성공(출결 기록 응답 후) | qr | 08 |

이벤트를 추가하려면 `events.ts`와 GTM 트리거(맞춤 이벤트 정규식)를 함께 바꾸고 PM에게 알려요. 내 PC나 Preview에서는 데이터가 쌓이지 않는 게 정상이에요.

</div>

<div class="wwh" markdown="1">

<p class="wwh-title">Sentry (에러 모니터링)</p>

**What** 실제 사용자 화면에서 난 에러를 모아 어떤 코드 몇 번째 줄, 어떤 브라우저에서 났는지 알려 줘요.

**Why** 사용자는 에러를 신고하지 않고 그냥 떠나요. Sentry가 있으면 신고 없이도 먼저 알 수 있어요.

**How** 무료 플랜은 1명만 접속할 수 있어 PM이 확인하고, 고칠 에러는 GitHub Issue(`bug` 라벨)로 만들어 담당자를 지정해요. 받은 사람은 평소처럼 브랜치를 만들고 PR에 `Closes #번호`를 적어요. 로컬·Preview·Staging 에러는 터미널과 브라우저 콘솔에서 확인해요.

</div>

### 약관과 동의

회원가입·수강신청·문의로 개인정보를 받고, 로그인 쿠키와 GA4·Sentry를 쓰고, 해외 서비스(Vercel, MongoDB Atlas, Cloudflare, Google, Sentry, Resend)에 데이터를 저장하기 때문에 이용자에게 알리고 동의를 받아요.

| 화면 | 동의 | 규칙 |
| --- | --- | --- |
| 회원가입 | 이용약관(게시판 운영 규칙 포함), 개인정보 수집·이용, **만 14세 이상 확인** (모두 필수) | 마케팅 수신 동의는 두지 않아요. |
| 수강신청 | 개인정보 수집·이용 (**필수**, 폼 마지막 단계) | **동의하지 않으면 신청할 수 없어요.** 관리자가 신청 정보와 포트폴리오를 열람하는 근거예요. |
| 수강 확정 | 개인정보 수집·이용 (**필수**) | 전화번호·성별과 이후 출결 기록, 과제 제출 여부, 팀 프로젝트 기록 수집을 알려요. |
| 문의 폼 | 개인정보 수집·이용 (**필수**) | |

- 동의하면 동의한 약관 버전과 시각을 회원 정보·신청 정보·수강생 정보에 같이 저장해요.
- **이메일 인증번호**: 수강신청, 문의, 회원가입, 수강 확정에서 메일로 받은 6자리 번호를 서버가 확인해요. `asd@asd.com` 같은 아무 주소 입력을 막는 장치예요. 메일 키가 없는 로컬·Preview·Staging에서는 번호가 `000000`이에요. 규칙은 명세 13번에 있어요(2026-12-28 PM 결정).
- 약관 문구는 콘텐츠 기획서 9장의 "약관·동의 문구 작성 규칙"으로 만들었고, 원문은 `docs/planning/legal-texts.md`(v1.0, 2026-12-15 시행)예요.
- 이용약관(`/terms`)과 개인정보처리방침(`/privacy`) 페이지를 두고, 모든 페이지 footer에 링크해요. qr과 about는 web의 페이지로 연결해요.
- 약관·동의 문장의 원문은 `docs/planning/legal-texts.md`예요. 폼의 "자세히 보기"는 `/terms`나 `/legal/<문서>`를 새 탭으로 열어서 작성 중인 입력이 사라지지 않아요.
- 처리방침에는 수집 항목(신청: 이름·이메일·포트폴리오·자소서, 문의: 이름·이메일·내용, 수강생: 이름·이메일·전화번호·성별, 출결 기록, 과제 제출 여부, 팀 프로젝트 기록), 이용 목적, 보관 기간(포트폴리오는 승인·불합격 처리 시 삭제), 해외 서비스 저장 사실을 적어요.

## 18. 자주 겪는 문제

<div class="faq" markdown="1">

**Q. push가 안 되고 ESLint 에러가 나와요.**
Husky 로컬 검사가 실패한 거예요. 터미널의 파일명과 줄 번호를 보고 고친 뒤 다시 커밋·push하세요.

**Q. PR의 ESLint 검사만 실패해요. 로컬에선 통과했는데요?**
대부분 `console.log`가 남아 있어서예요. 로컬은 허용하지만 CI는 막아요. `pnpm lint`로 위치를 찾아 지우세요.

**Q. 병합 버튼이 회색이에요.**
Draft 상태인지("Ready for review"), 승인 후 커밋을 추가해서 승인이 취소됐는지, CI가 모두 초록색인지, "This branch is out-of-date" 문구가 있는지("Update branch") 확인하세요.

**Q. `npm install`을 했더니 에러가 나요.**
pnpm만 써요. `pnpm install`로 다시 하고, 생긴 `package-lock.json`은 지우세요.

**Q. 새 라이브러리를 설치하는데 버전을 찾을 수 없다고 나와요.**
공개된 지 하루가 안 된 버전일 수 있어요(`minimumReleaseAge`). 한 단계 아래 버전을 지정해 설치하세요(예: `pnpm add 라이브러리@11.24.0`).

**Q. CI에 `frozen-lockfile` 에러가 나와요.**
`package.json`만 바뀌고 `pnpm-lock.yaml`이 커밋되지 않았어요. `pnpm install` 후 바뀐 lockfile을 커밋하세요.

**Q. push해도 Husky 검사가 안 돌아요.**
`pnpm install`을 안 했거나 실패한 경우예요. 저장소 폴더에서 다시 실행하세요.

**Q. Preview 링크 댓글이 안 달려요.**
배포는 몇 분 걸려요. 10분이 지나도 없으면 Checks에서 Preview 작업이 실패했는지 보고, 모르겠으면 PM에게 PR 링크와 함께 물어보세요.

**Q. Storybook 빌드에서 실패해요.**
컴포넌트 이름이나 props를 바꾸고 스토리를 안 고친 경우가 많아요. `pnpm --filter storybook dev`로 확인하세요.

**Q. Preview에서 qr 로그인이 안 이어져요.**
정상이에요. `*.vercel.app` 주소에서는 web ↔ qr 로그인 공유가 동작하지 않아요. 로컬에서는 `localhost:3000`(web)과 `localhost:3002`(qr)로 확인하세요(`web.localhost`·`qr.localhost` 사이 공유는 브라우저가 막아요, 12장). 실제 서브도메인 공유는 Production에서 확인해요.

**Q. 로컬에서 신청했는데 이메일이 안 와요.**
초대 링크는 `pnpm dev` 터미널 로그에서 바로 확인할 수 있어요. 실제 메일을 받으려면 `.env.local`에 `RESEND_API_KEY`가 있는지, 받는 주소가 실제 받을 수 있는 주소인지 확인하세요. (Resend 도메인 `mail.bims.kr`은 인증을 마쳤어요.) 시드 데이터의 이메일은 가짜 도메인이라 가지 않아요.

**Q. 승인한 신청자의 포트폴리오가 "파일 삭제됨"으로 나와요.**
정상이에요. 승인·불합격 처리 시 파일은 삭제하고 신청 이력만 남겨요. 확인이 필요하면 처리 전에 내려받으세요.

**Q. 비회원이 신청 폼에서 파일 업로드가 안 돼요.**
신청용 발급 API가 아니라 게시판·프로필용(로그인 필요) API를 쓰고 있는지 확인하세요. 파일 형식(pdf, docx)과 용량(10MB 이하)도 확인하세요.

</div>

<div class="callout tip" markdown="1">

**막히면 혼자 오래 고민하지 마세요** · 15~30분 이상 막히면 PM에게 물어보세요. 에러 메시지 전체와 PR 링크를 같이 보내 주면 가장 빨리 해결돼요.

</div>

<div class="part" markdown="1">
<p class="part-no">부록</p>

## A. 용어 사전

</div>

| 용어 | 쉬운 설명 |
| --- | --- |
| 브랜치 | 코드의 "평행 세계". 내 브랜치에서 무엇을 해도 다른 사람 코드에는 영향이 없어요. |
| 병합 (Merge) | 내 브랜치의 변경을 다른 브랜치(예: dev)에 합치는 것. |
| PR (Pull Request) | "제 코드를 dev에 합쳐 주세요"라는 요청서. 리뷰와 자동 검사가 여기서 이뤄져요. |
| Draft PR | "아직 준비 중"인 PR. 검사는 돌지만 병합 버튼은 잠겨 있어요. |
| 리뷰 / 승인 | 팀원이 코드를 읽고 "합쳐도 좋다"고 확인해 주는 것. |
| CI / CD | PR마다 자동으로 코드를 검사하는 것 / 병합되면 자동으로 배포하는 것. |
| GitHub Actions | CI/CD를 실행하는 GitHub의 자동화 도구. `.github/workflows/*.yml`로 동작해요. |
| Preview · Staging · Production | PR마다 생기는 임시 사이트 · dev가 배포되는 리허설 무대(web만) · 실제 서비스(main). |
| ESLint · TSC | 코드 규칙 검사 도구 · TypeScript 타입 검사 도구. |
| Vitest · Playwright | 함수·컴포넌트 단위 테스트 · 실제 브라우저로 사용자처럼 확인하는 E2E 테스트. |
| Husky | push 직전에 내 PC에서 검사를 자동으로 돌려 주는 도구. |
| Storybook | 공통 컴포넌트 카탈로그 사이트. 디자이너와 화면을 맞춰 볼 때 써요. |
| pnpm · lockfile | 이 프로젝트의 패키지 매니저 · 설치된 패키지의 정확한 버전 기록(`pnpm-lock.yaml`). |
| 모노레포 | 여러 앱을 저장소 하나에 모아 관리하는 방식. |
| presigned URL | 서버가 발급하는 "잠깐만 쓸 수 있는" 파일 업로드 주소. |
| 회원 · 확정 대기자 · 수강생 | 가입한 계정 · 합격했지만 수강을 확정하지 않은 지원자 · 초대 링크에서 수강을 확정해 기수에 등록된 학생 (11장). |
| 모집 옵션 | 기수를 만들 때 신청서의 포트폴리오·자소서를 사용 안 함 / 선택 / 필수로 정하는 설정. |
| DROP | 개강 전 취소 또는 하차. 데이터를 지우지 않고 `DROPPED` 상태와 사유를 기록해요. |
| 예약 실행 | Vercel Cron. 정해진 시간마다 데모 초기화 API를 불러요 (16장). |

## B. PM 설정 참고

팀원은 읽지 않아도 되는 설정 정보예요. 저장소·배포 설정을 할 때 참고해요.

### 저장소

- 기본 브랜치: `dev` (`Closes #번호` 자동 종료가 dev 병합 시 동작하도록)
- main ← dev, dev ← Feature 모두 Merge commit (dev ruleset 허용 병합 방식 `merge`만)
- Bypass는 PM만 허용 (리뷰뿐 아니라 필수 검사도 건너뛰므로 main 병합 전 CI 통과를 직접 확인)
- main PR은 팀원 리뷰 없이 PM이 병합, Draft 없이 바로 생성
- 필수 검사는 워크플로를 1회 실행한 뒤 job 이름으로 등록

### CI/CD

- 모든 CI/CD는 GitHub Actions YAML로 수행, Vercel Git 자동 배포는 비활성화 (`vercel.json`: `"git": { "deploymentEnabled": false }`)
- 배포: Vercel CLI (`vercel pull` → `vercel build` → `vercel deploy --prebuilt`)
- Vercel 프로젝트: 앱별 1개씩 총 5개 (Root Directory: `apps/web`, `apps/admin`, `apps/qr`, `apps/about`, `apps/storybook`)
- 함수 리전: `icn1`(서울). DB(Atlas 서울)와 같은 지역에 두려고 **Vercel 프로젝트 설정**에 등록했어요(2026-12-17 PM). 등록한 뒤 새로 배포한 것부터 적용돼요. 같은 값을 `vercel.json`에 또 적지 않아요
- 변경된 앱만 배포, `@repo/ui` 변경 시 이를 쓰는 모든 앱 배포
- dev 배포 워크플로: `concurrency: { group: deploy-dev, cancel-in-progress: false }`
- CI 설치: `pnpm/action-setup` → `pnpm install --frozen-lockfile`
- Staging은 web에만: `dev.bims.kr` (같은 Vercel 프로젝트에 alias). 인증 쿠키 도메인은 `dev.bims.kr`(`AUTH_COOKIE_DOMAIN`)으로 운영과 분리. 운영 쿠키(도메인 `bims.kr`)는 dev.bims.kr에도 전송되므로, Staging은 쿠키 이름 접두사도 `web-staging`(`AUTH_COOKIE_PREFIX`)으로 바꿔 운영 쿠키와 이름이 겹치지 않게 해요. main PR의 E2E는 web Staging URL 대상
- Vercel Hobby: 계정 단위 하루 100회 배포(Preview 포함, 다른 프로젝트와 공유), 프로젝트 최대 200개. 포트폴리오(비상업) 용도

| 워크플로 | 역할 |
| --- | --- |
| `ci.yml` | Lint, Type, Unit, Storybook 빌드 검사 |
| `e2e.yml` | Playwright E2E (main PR, web Staging 대상) |
| `preview.yml` | 앱 Preview 배포 + PR 봇 댓글. Draft PR에서도 배포, 같은 PR의 이전 배포는 취소(`concurrency`) |
| `preview-cleanup.yml` | PR 종료 시 Preview 삭제 |
| `deploy-staging.yml` | dev 병합 시 web Staging, Storybook 배포 + 배포 채널 알림 |
| `deploy-production.yml` | main 병합 시 바뀐 앱 Production 배포 + 배포 채널 알림 |
| `discord-notify.yml` | Ready for review, Approve, Merge 알림 |

### Secrets와 환경 변수

```
# GitHub Secrets
VERCEL_TOKEN, VERCEL_ORG_ID
VERCEL_PROJECT_ID_WEB, VERCEL_PROJECT_ID_ADMIN, VERCEL_PROJECT_ID_QR,
VERCEL_PROJECT_ID_ABOUT, VERCEL_PROJECT_ID_STORYBOOK
DISCORD_WEBHOOK_PR, DISCORD_WEBHOOK_DEPLOY
(선택) TURBO_TOKEN, TURBO_TEAM

# GitHub Environments (development / production) - 비밀값: secret
MONGODB_URI, R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY
BETTER_AUTH_SECRET                  # web·qr 공용
BETTER_AUTH_SECRET_ADMIN            # admin 전용 (공용 값으로 대체하지 않음)
SEED_SUPER_ADMIN_PASSWORD, SEED_ADMIN_PASSWORD   # 관리자 데모 계정 비밀번호(17번). production에만 등록, 로컬은 apps/admin/.env.local
RESEND_API_KEY                      # production에만 등록 (로컬은 받아 볼 사람의 .env.local)
NEXT_PUBLIC_SENTRY_DSN_<APP>, SENTRY_AUTH_TOKEN   # production에만 등록

# GitHub Environments - 설정값: variable
APP_BASE_URL, QR_BASE_URL, AUTH_COOKIE_DOMAIN, AUTH_COOKIE_PREFIX
ABOUT_BASE_URL                      # 홍보 사이트 공유 이미지 주소. production에만 등록
# ADMIN_BASE_URL(about의 관리자 시스템 링크)은 따로 등록하지 않음: 배포 워크플로가 vars.BETTER_AUTH_URL_ADMIN 값을 이 이름으로 넣는다
BETTER_AUTH_URL_WEB, BETTER_AUTH_URL_QR, BETTER_AUTH_URL_ADMIN
R2_BUCKET_PUBLIC, R2_BUCKET_PRIVATE, R2_PUBLIC_URL
# NEXT_PUBLIC_R2_PUBLIC_URL(web·admin)은 따로 등록하지 않음: 배포 워크플로가 vars.R2_PUBLIC_URL 값을 이 이름으로 넣는다
EMAIL_FROM, NEXT_PUBLIC_GTM_ID, SENTRY_ORG, SENTRY_PROJECT_<APP>   # production에만 등록 (EMAIL_FROM은 로컬 키를 넣는 사람의 .env.local에도)
# 메일 값은 Vercel이 아니라 GitHub production Environment에서 고친다: RESEND_API_KEY = secret, EMAIL_FROM = variable "T/O Camp <no-reply@mail.bims.kr>" (deploy-production.yml이 Vercel로 넘김)
```

| 값 | production | development (Staging = web dev.bims.kr) |
| --- | --- | --- |
| `APP_BASE_URL` | https://bims.kr | https://dev.bims.kr |
| `QR_BASE_URL` | https://qr.bims.kr | (없음: qr Staging 없음) |
| `ABOUT_BASE_URL` | https://about.bims.kr | (없음: about Staging 없음) |
| `BETTER_AUTH_URL_WEB` / `_QR` / `_ADMIN` | https://bims.kr / https://qr.bims.kr / https://admin.bims.kr | https://dev.bims.kr (WEB만) |
| `AUTH_COOKIE_DOMAIN` | bims.kr | dev.bims.kr |
| `AUTH_COOKIE_PREFIX` | web | web-staging |

- 앱마다 다른 값은 이름 뒤에 `_<APP>`(`WEB`, `ADMIN`, `QR`, `ABOUT`)을 붙여 등록하고, 배포 워크플로가 앱별로 골라 앱 공통 이름(`BETTER_AUTH_URL`, `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_PROJECT`)으로 넣어요. 앱 코드와 `.env.example`은 공통 이름만 써요.
- **Preview**는 주소·쿠키 값(`BETTER_AUTH_URL`, `APP_BASE_URL`, `ADMIN_BASE_URL`, `QR_BASE_URL`, `ABOUT_BASE_URL`, `AUTH_COOKIE_*`)을 넣지 않아요. Vercel이 만든 랜덤 URL을 그대로 쓰고(Better Auth가 요청 주소로 추론), 쿠키는 host-only예요. development Environment의 주소·쿠키 variable은 Staging만 써요.

- 앱 Secrets는 GitHub Environments에 등록하고 배포 job에서 주입해요(빌드는 환경 변수로, 런타임은 `vercel deploy --prebuilt --env`). Vercel 프로젝트 환경 변수에는 등록하지 않아요. 예외는 `CRON_SECRET` 하나예요(admin 프로젝트의 Production, Vercel Cron이 요청에 붙이는 값, 17번).
- production Environment는 main 브랜치만 배포 허용 + PM 승인
- 인증: web·qr은 같은 `BETTER_AUTH_SECRET`, admin은 `BETTER_AUTH_SECRET_ADMIN`. `BETTER_AUTH_URL`은 앱별 variable(`BETTER_AUTH_URL_<APP>`)
- 쿠키: web·qr만 `AUTH_COOKIE_DOMAIN`으로 서브도메인 공유. admin·about은 host-only로 독립(about은 인증 없음)

### DB · 스토리지 · 인증

- **MongoDB Atlas**: 무료 클러스터는 프로젝트당 1개 → dev, prod 프로젝트 2개 (저장 0.5GB, 초당 100회 읽기·쓰기). Network Access `0.0.0.0/0` + 강한 비밀번호
- **인덱스**: 신청은 이메일 + 기수 유니크, `admin_login_failures`는 TTL, 기수 QR(`cohort_qr`)은 기수당 1개 unique(초대 코드는 "만료" 상태 표시를 위해 TTL로 지우지 않음)
- **관리자 로그인 보호**: 관리자 Better Auth 인스턴스에 `rateLimit: { enabled: true, storage: "database" }`, 로그인 실패 차단은 hooks + `admin_login_failures`(3회, 15분)
- **데모 초기화**: Vercel Cron(매일 KST 04:00~04:59, admin `/api/cron/demo-reset`)이 `buildSeed`로 prod DB를 다시 채우고 R2 방문자 파일을 정리. 1차 기능, 프로젝트 후반에 적용
- **Cloudflare R2**: dev, prod × 공개, 비공개 버킷 4개(`bims-{dev,prod}-{public,private}`, 위치 APAC). 공개 버킷은 `board/`, `profile/`, `cms/`, `seed/`, 커스텀 도메인 `cdn.bims.kr`(prod)·`cdn-dev.bims.kr`(dev). 비공개 버킷은 `applications/`만, 공개 주소 없음(GET presigned URL). DB에는 키(경로)만 저장하고 `R2_PUBLIC_URL`로 주소를 만들어요. 버킷 CORS에 앱·Preview 도메인 PUT 허용. 커스텀 도메인을 위해 `bims.kr` DNS(네임서버)는 Cloudflare에 두고, 배포는 Vercel 그대로
- **R2 수명 주기 규칙**: `temp/`만 1일 후 삭제 (dev, prod 모두). 정식 경로에는 적용 금지
- **Better Auth**: 회원용(web·qr, `cookiePrefix: "web"`, `crossSubDomainCookies` bims.kr)과 관리자용(`cookiePrefix: "admin"`, 서브도메인 공유 없음) 인스턴스 분리. DB 세션(쿠키 캐시는 1차에 끔), `useSecureCookies`는 배포(production 빌드: Preview·Staging·Production)에서만 켬(`NODE_ENV === 'production'`). 쿠키 이름은 배포 `__Secure-web.session_token`·`__Secure-admin.session_token`, 로컬 `web.session_token`·`admin.session_token`
- **관리자 계정**: admin 회원가입 비활성화(`disableSignUp`). 관리자 계정은 데모 3개뿐. dev는 `pnpm seed`, prod는 24시간 초기화가 만들고 매번 원래 상태로 덮어씀. 방문자용 하위 계정은 데모 super_admin이 admin 페이지에서 생성(admin 플러그인, `isDemo: false`, 초기화 때 삭제)
- **Resend**: 발신 도메인 등록과 DNS(SPF·DKIM) 설정(Cloudflare DNS에 추가, 호스팅KR 아님), 무료 플랜 하루 100통·월 3,000통

### Discord · 모니터링

- GitHub ID ↔ Discord ID 매핑: `.github/discord-users.json`
- Ready for review 트리거: `ready_for_review` + `opened`(Draft 아닐 때), 리뷰어 미지정 시 PM 멘션
- GTM 컨테이너 1개 + GA4 속성 1개 (web, qr, about), admin 제외, bims.kr과 서브도메인이 같은 GA4 쿠키(`bims.kr`)를 쓰므로 교차 도메인 설정 불필요
  - GA4 계정 `TO-BIMS`, 웹 데이터 스트림 1개(`https://bims.kr`), GTM `GTM-W8LC5RJW`. 앱별 수치는 보고서에서 "호스트 이름"으로 나눠 봐요. `NEXT_PUBLIC_GTM_ID`는 GitHub `production` Environment에만 등록(로컬·Preview·Staging에는 스크립트 없음).
  - GTM 태그: GA4 Google 태그(페이지 조회), GA4 이벤트 태그(맞춤 이벤트 `^(apply_click|enroll_click|enroll_submit|sign_up|inquiry_submit|qr_scan)$`).
  - GA4 속성 설정: 데이터 보관 **14개월**, **Google 신호 데이터 끔**(교차 기기 추적·광고 개인화 안 함), 세부 위치 및 기기 데이터 수집 **켜짐**(기본값, 도시 단위 지역·기기 모델·해상도. 처리방침에 고지).
- Sentry: 무료 Developer 플랜(1명, 월 5,000 에러), 앱별 프로젝트 4개, Production만, 개인정보 미수집(SDK 11의 `dataCollection` 옵션으로 설정. 이전 버전의 `sendDefaultPii: false`와 같은 의도: IP·쿠키·요청 본문 같은 사용자 정보를 보내지 않음), 소스맵은 배포 job에서 업로드
  - 프로젝트 `bims-web`·`bims-admin`·`bims-qr`·`bims-about`(조직 `to-bims`). 에러·Tracing(Production 0.1)·Logs 사용, Session Replay·Feedback은 쓰지 않음. DSN은 GitHub `production` Environment에만 등록.
  - 4개 프로젝트 모두 **Prevent Storing of IP Addresses**를 켜서 IP와 IP로 추정한 접속 위치(도시)를 기록하지 않아요.
  - 소스맵 업로드용 `SENTRY_AUTH_TOKEN`(PM 등록)이 없으면 Production 스택 트레이스가 압축된 코드로 보여요.

### .gitignore

| 구분 | 처리 |
| --- | --- |
| 환경 변수 | `.env`, `.env.*`, `*.env` **모두 업로드 금지**. 변수 이름만 적는 `.env.example`만 공유 |
| VS Code | `.vscode/settings.json`, `.vscode/extensions.json`은 **공유**, 나머지(`launch.json` 등 개인 설정)와 `.history/`는 제외 |
| macOS 캐시 | `.DS_Store`, `.AppleDouble`, `.LSOverride`, `._*`, `.Spotlight-V100`, `.Trashes`, `.fseventsd`, `.TemporaryItems` |
| Windows 캐시 | `Thumbs.db`, `ehthumbs.db`, `ehthumbs_vista.db`, `Desktop.ini`, `$RECYCLE.BIN/`, `*.lnk` |
| 빌드·도구 | `node_modules/`, `dist/`, `.next/`, `out/`, `storybook-static/`, `.turbo/`, `.vercel/`, `*.tsbuildinfo`, `next-env.d.ts` |
| 테스트·린트·로그 | `coverage/`, `playwright-report/`, `test-results/`, `.eslintcache`, `*-debug.log*` |

### 검토 후 제외

- **A/B 테스트, Terraform**: 현재 규모에서 해결할 문제가 없어 제외. 필요해지면 재검토
- **Docker**: Vercel(서버리스) 배포라 쓰지 않아요. 환경 통일은 `.nvmrc`·`packageManager`·lockfile로 해결. 로컬 DB를 Docker로 분리하면 공용 development DB 흐름과 맞지 않아요

### 개발 단계에서 확인할 것

- 보고서(PDF·Excel, Word는 2차) 생성이 Vercel 함수의 실행 시간·메모리 제한 안에서 되는지 실제 기수 크기로 확인
- ~~Resend 발신 도메인 인증~~ 완료(2026-12-13, `mail.bims.kr`). DMARC 레코드는 시연 전 PM이 추가
