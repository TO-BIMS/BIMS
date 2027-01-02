# 이어서 작업하기

> 작성: 2027-01-03 · 저장소만 내려받아도 작업을 이어 갈 수 있게, 지금 상태와 작업 순서를 적은 문서입니다. 여기 적힌 상태가 바뀌면 같은 PR에서 이 문서도 고칩니다.

## 1. 지금 상태 (2027-01-03)

- 1차 범위의 개발과 최종 발표가 끝났고, 4개 사이트가 운영 중입니다.
- 운영(`main`)에는 2026-12-30의 [#580](https://github.com/TO-BIMS/BIMS/pull/580)까지 반영되어 있습니다. 그 뒤 `dev`에 병합된 것은 문서뿐입니다.
- 열린 이슈는 전체 QA 3개입니다: 홈페이지 [#494](https://github.com/TO-BIMS/BIMS/issues/494), QR [#485](https://github.com/TO-BIMS/BIMS/issues/485), 관리자 [#479](https://github.com/TO-BIMS/BIMS/issues/479). 남은 확인 항목은 이슈 본문에 있습니다.
- 운영 데모는 매일 04시대(KST)에 예시 데이터로 초기화됩니다(`docs/specs/17-demo-reset.md`). 운영에 직접 넣은 데이터는 남지 않습니다.

최신 상태는 `git log origin/main..origin/dev`와 `gh issue list`로 다시 확인합니다.

## 2. 처음 시작할 때

1. `README.md`의 "로컬에서 실행하기"를 따라 설치합니다. 자세한 순서는 `docs/planning/dev-guide.md` 1장에 있습니다.
2. 앱마다 `.env.example`을 복사해 `.env.local`을 만듭니다. 값은 저장소에 없으므로 PM에게 **development 값**만 받습니다.
3. Claude Code로 작업하면 `CLAUDE.md`와 `AGENTS.md`가 자동으로 읽힙니다. 작업할 기능의 명세는 `AGENTS.md`의 "기능 명세 색인"에서 찾습니다.

## 3. 어떤 문서를 기준으로 보나

| 알고 싶은 것                              | 문서                                                                                          |
| ----------------------------------------- | --------------------------------------------------------------------------------------------- |
| 에이전트 작업 규칙, 명세 색인             | `AGENTS.md`                                                                                   |
| 무엇을 왜 만드는지                        | `docs/planning/content-plan.md`                                                               |
| 기능별 구현 기준                          | `docs/specs/`                                                                                 |
| 화면마다 들어갈 요소와 상태               | `docs/planning/wireframe-brief.md`                                                            |
| 코드 작성 방법                            | `docs/conventions/`                                                                           |
| 개발 환경, 배포, 환경 변수                | `docs/planning/dev-guide.md`(설정값 이름은 부록 B)                                            |
| 약관, 소개 사이트, 과정, 시드의 문구 원문 | `docs/planning/legal-texts.md`, `about-texts.md`, `course-template-texts.md`, `seed-texts.md` |
| 멘토링 피드백과 반영 결과                 | `docs/retrospective/mentoring.md`                                                             |

- 문서끼리 다르면 콘텐츠 기획서가 기준입니다.
- 이미 만든 화면은 코드가 기준입니다. 새 화면의 요소와 상태는 화면설계서 브리프를 따르고, 실제 화면설계서와 시안이 필요하면 [프로젝트 Figma](https://www.figma.com/design/gpEHnFBnyxeBhapj5HPdxy/Bootcamp-Final-Project---T-O?node-id=2599-38205)를 봅니다(2027-01-03 PM 결정).
- 지난 결정의 이유는 문서에 적힌 날짜와 PR 번호(예: "2026-12-16 PM 결정", "#215")로 찾습니다.

- 데모에 쓰는 시드 이미지는 `packages/storage/seed/`에서 관리합니다. 바꾸는 방법은 그 폴더의 `README.md`에 있습니다(2027-01-03 PM 결정).

## 4. 기획을 바꿀 때

1. 바꿀 내용과 이유, 영향받는 화면과 코드를 정리해 PM에게 확인받습니다.
2. 콘텐츠 기획서와 관련 명세, 브리프를 **같은 docs PR**에서 고치고, 결정에는 날짜를 적습니다(예: "(2027-01-03 PM 결정)").
3. 옛 문구가 `docs/`와 `AGENTS.md`에 남아 있지 않은지 검색합니다.
4. 문서가 `dev`에 병합된 뒤 코드를 고칩니다.

## 5. 운영에 배포할 때

PM이 요청할 때만 합니다.

1. `dev`에서 `main`으로 PR을 만들고, 들어가는 PR 목록을 본문에 적습니다.
2. `gh pr checks <번호>`로 모든 검사가 통과한 것을 확인하고, PM이 요청하면 **Merge commit**으로 병합합니다.
3. GitHub Actions의 `Deploy Production`이 승인을 기다립니다. `production` 승인은 PM이 직접 누릅니다.
4. 바뀐 사이트의 응답과 로그인, 고친 화면을 확인하고 Sentry에 새 오류가 없는지 봅니다.

## 6. 작업할 때 기억할 기준

- **성능은 한국 인터넷 기준으로 잽니다**(2026-12-30 PM 결정). Lighthouse는 느린 망을 흉내 내지 않고(`--throttling-method=provided`) 재고, 수치를 적을 때 측정 조건도 함께 적습니다.
- **비밀값은 문서, 이슈, PR에 적지 않습니다.** 데모 관리자 비밀번호, API 키, `.env` 내용이 해당합니다. 저장소는 공개 상태입니다.

## 7. 저장소에 없는 것

아래는 저장소에 넣을 수 없어 PM에게 받습니다.

| 항목             | 있는 곳                                                                |
| ---------------- | ---------------------------------------------------------------------- |
| 환경 변수 값     | GitHub Environments(`development`, `production`)와 Vercel              |
| 서비스 접근 권한 | MongoDB Atlas, Cloudflare R2, Resend, Vercel, Sentry, GA4 · GTM, Figma |

## 8. 다음에 개선할 점

최종 발표 뒤 받은 의견입니다. 아직 만들지 않았고 일정도 정하지 않았습니다. 시작하기 전에 PM이 범위를 정합니다.

- 인증번호 칸 옆에 "확인" 버튼을 두어 이메일 인증을 먼저 끝내기. 지금은 제출할 때 확인하며, 10분이 지나면 번호를 다시 받아야 합니다.
- 부트캠프 목록의 정렬과 필터(예: 마감된 부트캠프만 보기)
- "접수"나 "검토 중" 상태로 오래 기다린 신청을 먼저 보기
- 관리자 목록의 전체 선택
