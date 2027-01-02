# FE 개발 가이드

BIMS의 화면 코드(web, admin, qr, about의 페이지·컴포넌트·훅·요청 함수)를 만드는 사람과 AI 에이전트가 읽는 문서입니다. BE 개발 가이드(`docs/conventions/backend-guide.md`)와 짝을 이루며, **어떤 순서로, 어디에, 어떻게** 만드는지를 정리합니다. **무엇을 만드는지는 모두 `docs/specs/`와 화면설계서 브리프(`docs/planning/wireframe-brief.md`)에 있습니다.**

- MUST: 엔드포인트, 요청·응답 필드, 에러 코드와 문구, 상수 값, 권한, 화면 문구와 상태는 **명세·화면설계서에서 직접 읽고** 그대로 구현한다. 이 문서의 요약이나 예시로 대신하지 않는다.
- 이 문서와 명세가 다르면 명세가 우선이다. 다른 곳을 PR의 전달 문서(8장)에 적는다.
- 기준: dev 브랜치, 2026-12-13

---

## 1. 작업 시작 전에

### 1.1 읽는 순서

1. 이슈 본문의 "할 일", 화면 ID(WEB-07, ADM-11 등)
2. `docs/planning/wireframe-brief.md`에서 해당 화면 ID: 구성 요소, 상태(빈 목록, 로딩, 오류, 권한 없음 등), 문구
3. `docs/specs/00-conventions.md`: 응답 형식, 에러 코드, 스키마 표기법, 페이지네이션, 시간 표시
4. 기능 명세 전체. 특히 **"API" 표**(경로·권한), **"API 스키마"**(요청·응답·에러 코드와 문구), **"완료 기준"**
5. 콘텐츠 기획서(`docs/planning/content-plan.md`)의 해당 기능 절: 화면 문구, 메일 문구, 정책
6. 이미 있는 코드: `src/api/<관심사>/`, `src/lib/schema/<관심사>/`, `src/lib/query/`, `src/hooks/<관심사>/`, `@repo/ui`, `src/mocks/handlers/<관심사>.ts`(있으면)
7. **BE가 있는지**: 명세 API 표의 엔드포인트마다 `git show origin/dev:apps/<앱>/src/app/api/<경로>/route.ts`를 확인한다. 있으면 그 Route Handler와 스키마에 맞춰 만들고, 없으면 MSW로 만든다(00번 "FE 구현 기준", 2026-12-14 PM 결정). 결과를 구현 전 결정 목록의 "만들 화면·요청 함수 표"에 엔드포인트마다 "BE 있음" 또는 "MSW"로 적는다

### 1.2 구현 전 결정 목록 (MUST)

코드를 쓰기 전 첫 응답에 BE 가이드 1.3과 같은 형식으로 **읽은 문서, 만들 화면·요청 함수 표, 새로 만들 파일·위치, 구현 전 결정 목록**을 적는다. 결정마다 단계를 붙인다(`AGENTS.md` 작업 순서 3번).

| 단계 | 누가 | FE에서의 예 |
| --- | --- | --- |
| ① 에이전트 | 혼자 정함 | 내부 함수·변수 이름, 컴포넌트 안 코드 배치, 테스트 가짜 값, 주석 |
| ② 담당 팀원 | 팀원이 답함 | 이 화면 안에서만 쓰는 컴포넌트 나누기, 로딩 스켈레톤 모양, 애니메이션, 화면설계서 범위 안의 간격·정렬 |
| ③ PM 협의 | 멈추고 PM에게 | 응답에 없는 값이 화면에 필요함, 명세에 없는 화면 문구·에러 문구, `@repo/ui`·`@repo/utils`·`@repo/db/schemas`에 새로 만들거나 고치는 것, 다른 팀원 화면과 맞물리는 컴포넌트·쿼리 키, 새 라이브러리, 새 환경 변수, GA4 이벤트 추가, 권한에 따라 다른 화면, 명세와 화면설계서가 다른 곳 |

판단 기준은 "이 결정이 내 PR 밖의 코드나 사람에게 영향을 주는가"이고, 애매하면 ③이다. ③은 그 부분을 구현하지 않고 멈춘 뒤 PM에게 보여 줄 질문을 정리한다.

---

## 2. 코드 위치

`AGENTS.md` "앱 내부 구조"가 원문이다. 요약하면 아래와 같다.

| 무엇 | 위치 | 비고 |
| --- | --- | --- |
| 페이지 | `src/app/<경로>/page.tsx` | 데이터 조회·상태 처리는 페이지 컴포넌트로 넘긴다 |
| 화면 컴포넌트 | `src/components/pages/<관심사>/<이름>.tsx` | 그 관심사 화면에서만 쓰는 것 |
| 앱 공통 컴포넌트 | `src/components/ui/<이름>.tsx` | 한 앱 안에서 재사용하는 것. 만들기 전에 `@repo/ui` → 이 폴더 순서로 먼저 찾는다(`AGENTS.md` "공통 컴포넌트 찾기와 위치") |
| 여러 앱 공통 UI | `packages/ui/src/components/<이름>.tsx` + `<이름>.stories.tsx` | web·admin·qr·about 중 둘 이상이 쓰거나 디자인 시스템에 속하는 것. 새로 만들거나 고치면 ③ |
| 요청 함수 | `src/api/<관심사>/<함수>.ts` | 실제 BE 경로로만. 처음부터 명세 API 표의 경로로 쓴다 |
| 쿼리 키·옵션 | `src/lib/query/query-key/<관심사>.ts`, `src/lib/query/query-options/<관심사>/` | 조회 훅은 모두 쿼리 옵션을 거친다 |
| 훅 | `src/hooks/<관심사>/use-<이름>.ts` | 컴포넌트 파일 안에 훅을 정의하지 않는다 |
| 요청·응답 스키마 | `@repo/db/schemas`(공용) → `src/lib/schema/<관심사>/`(앱 전용) | **먼저 찾고**, 없으면 ③ |
| 폼 스키마 | `src/lib/schema/<관심사>/<이름>-form-schema.ts` | 3.3 |
| 유틸 | `src/lib/utils/<관심사>/`(한 앱) → `@repo/utils`(여러 앱) | 순수 함수만 |
| 상수 | `src/lib/constants/`(한 앱) → `@repo/db/constants`(공용) | 00번 상수표에 위치가 있다 |
| 화면 상태 | `src/stores/<이름>.ts` (Zustand) | 화면 상태만. 서버 데이터를 넣지 않는다 |
| MSW (BE가 아직 없는 API만) | `src/mocks/handlers/`, `data/`, `utils/` | `AGENTS.md` "MSW 목업 구조", 00번 "FE 구현 기준" |

- 서버 전용 패키지(`@repo/db` 본체, `@repo/api`, `@repo/storage`, `lib/storage`, `lib/email`)는 `'use client'` 파일에서 import하지 않는다. 클라이언트에서 쓸 수 있는 것은 `@repo/db/schemas`, `@repo/db/constants`, `@repo/utils`, `@repo/ui`다.
- 다른 앱의 코드를 import하지 않는다. 둘 이상이 쓰게 되면 패키지로 옮긴다(③).

---

## 3. 데이터 다루기

### 3.1 조회

```ts
// src/lib/query/query-options/board/post-query-options.ts (목록·상세를 한 파일에)
export const postListQueryOptions = (page: number) =>
  queryOptions({ queryKey: postKeys.list(page), queryFn: () => getPosts({ page }) });

// src/hooks/board/use-posts.ts
export const usePosts = (page: number) => useQuery(postListQueryOptions(page));
```

- 컴포넌트는 훅만 쓴다. 컴포넌트에서 `queryKey` 배열이나 axios를 직접 쓰지 않는다. 서버 데이터의 조회·변경은 모두 TanStack Query 커스텀 훅(`src/hooks/<관심사>/`)으로 하고, `useEffect`로 불러오지 않는다(2026-12-16 PM 결정).
- **조회 중에는 "없음"으로 판단하지 않는다 (MUST, 2026-12-26 PM 결정)**: `isPending`(불러오는 중 안내) → `isLoadingError`(`ErrorState`) → 빈 목록 → 내용 순서로 나눈다. `useCurrentUser`도 같다. 로그인 확인 중(`isPending`)에는 로그아웃 상태로 보지 않고, 로그인 여부에 따라 달라지는 버튼을 그리지 않는다(버튼이 잠깐 나타났다가 바뀌는 문제를 막는다).
- 응답 타입은 스키마의 `z.infer`다. 응답을 화면용으로 바꾸는 가공은 `src/lib/utils/<관심사>/`의 순수 함수로 한다. 응답에 없는 값을 화면에서 추측해 만들지 않는다(필요하면 ③).
- MSW로 개발하는 동안 서버 컴포넌트에서 API를 미리 부르지 않는다(`AGENTS.md` "MSW 목업 구조"). 실제 API가 dev에 있으면 page·중첩 layout에서 서버 함수로 prefetch하고 `HydrationBoundary`로 감싼다(`AGENTS.md` "서버 prefetch와 HydrationBoundary", 2026-12-16 PM 결정).

### 3.2 변경

- 변경 훅(`useMutation`)은 `src/api/<관심사>/`의 요청 함수를 쓰고, 성공하면 **관련 쿼리 키를 무효화**한다(목록·상세·개수 등). 어떤 키를 무효화하는지 훅 안에 모은다. 컴포넌트에서 `useMutation`·`useQueryClient`를 직접 부르지 않고 훅이 돌려준 값만 쓴다(2026-12-17 PM 결정).
- 성공 후 이동·안내 문구는 화면설계서와 콘텐츠 기획서를 따른다. 없으면 ③.
- 같은 버튼을 두 번 누르지 못하게 요청 중에는 버튼을 막고(`isPending`), 폼 제출 버튼은 문구도 "~ 중…"으로 바꾼다(예: "로그인" → "로그인 중…", "저장" → "저장 중…"). 실패하면 원래 문구로 돌아온다. 돌아가는 아이콘은 넣지 않는다(2026-12-22 PM 결정).
- **저장 버튼은 `isPending` 하나만 보고 막지 않는다 (MUST, 2026-12-26 PM 결정, #433)**: `isPending`은 요청을 보내기 전과 성공한 뒤에는 `false`라서 그 사이에 다시 누를 수 있다. 아래 중 하나라도 해당하면 막는다.
  - `formState.isSubmitting`: 이미지 검사처럼 요청을 보내기 전 단계. `onSubmit`이 Promise를 돌려줄 때(`async`)만 그동안 `true`다.
  - 그 폼이 쓰는 **모든** 저장·업로드 훅의 `isPending`. 본문 이미지를 올리는 중이면 버튼 문구는 "이미지 올리는 중…"이다.
  - 등록처럼 성공한 뒤 다른 화면으로 옮기는 훅의 `isSuccess`: 화면이 바뀔 때까지 같은 내용이 두 번 등록되지 않게 한다. 저장한 뒤 화면에 남는 수정 폼에는 넣지 않는다(다시 저장할 수 없게 된다).
  - 한 대상에 버튼이 여러 개면(예: 승인·불합격) 하나가 처리 중일 때 모두 막는다.

  ```tsx
  const isSaving =
    isSubmitting || uploadImage.isPending || createPost.isPending || createPost.isSuccess || updatePost.isPending;
  ```

### 3.2.1 재시도 규칙 (MUST, 2026-12-13)

| 요청 | 재시도 |
| --- | --- |
| 조회(`useQuery`) | `NETWORK_ERROR`, 5xx(`INTERNAL` 등)일 때만 **1번**. 4xx(400·401·403·404·409·410·429)는 재시도하지 않는다(다시 보내도 결과가 같고, 429는 횟수만 더 쌓인다) |
| 변경(`useMutation`, POST·PATCH·PUT·DELETE) | 재시도하지 않는다 |

- 세 앱(web·admin·qr)의 `QueryClient` 기본 설정(`src/providers/query-provider.tsx`)을 이 규칙으로 맞춘다. 훅마다 `retry`를 따로 정하지 않는다.
- 판정은 `@repo/utils`의 `shouldRetryQuery(failureCount, error)`(`packages/utils/src/query/`) 하나로 한다: `queries.retry = shouldRetryQuery`, `mutations.retry = 0`. 에러의 `status`만 보고(0 = `NETWORK_ERROR`, 500 이상 = 5xx), `status`가 없거나 숫자가 아닌 에러는 재시도하지 않는다(#88, 2026-12-13). 세 앱의 provider 파일 내용은 같게 둔다.
- `retryAfterSec`(429)는 **자동 재시도 간격이 아니다.** 사람에게 "N분 후 다시 시도해 주세요"를 보여 주고 버튼을 막는 데만 쓴다(3.4).

### 3.3 폼

- **모든 폼은 React Hook Form으로 관리하고, 검증은 Zod 스키마(`zodResolver`)로 하며 입력칸을 벗어날 때(`onBlur`) 실행한다 (MUST, 2026-12-18 PM 결정)**. `useForm`에 `mode: 'onBlur'`를 준다. 제출할 때는 RHF가 모든 칸을 다시 검사한다. `register`를 쓰지 않는 입력(`Controller`·`useController`, 예: 본문 에디터)은 그 입력의 blur에서 `field.onBlur()`를 불러야 검증이 실행된다.
- **버튼이 밀려 첫 클릭이 무시되는 문제를 폼마다 따로 막지 않는다(2026-12-27 PM 결정, #477).** 칸을 벗어나며 오류 문구가 생기거나 사라지면 아래 버튼이 밀린다. `@repo/ui`의 `ClickGuard`가 초점을 누를 때가 아니라 클릭할 때 옮겨 막고, web·admin의 `Providers`에 이미 들어 있다. 새 화면에서 할 일은 없다.
- 폼 스키마는 **요청 스키마에서 시작한다**: `createPostRequestSchema.extend(...)`, `.pick(...)`처럼 만들고, 같은 규칙(길이·형식)을 다시 쓰지 않는다.
- 폼에만 있는 필드(비밀번호 확인 `passwordConfirm`)는 폼 스키마에만 두고 서버로 보내지 않는다(02번).
- 서버가 400 `VALIDATION_ERROR` + `fields`를 돌려주면 `fields`의 키를 그대로 `setError(field, { message })`로 폼에 붙인다.
- **수정 폼의 값은 서버 데이터를 따라 바뀌어야 한다 (MUST, 2026-12-26 PM 결정, #433)**: `defaultValues`는 폼이 처음 열릴 때 한 번만 쓰인다. 캐시의 예전 데이터로 폼이 먼저 열리면 뒤에 받은 새 데이터가 들어오지 않아, 옛 값으로 저장될 수 있다.
  - 조회 훅의 데이터로 채우는 화면의 수정 폼은 `defaultValues` 대신 `values`와 `resetOptions: { keepDirtyValues: true }`를 쓴다. 새 데이터가 오면 폼도 바뀌고, 사용자가 고치던 칸은 그대로 남는다. 예: `cms-post-editor.tsx`, `banner-form.tsx`.
  - 저장한 뒤 같은 화면에 남는 폼은 서버가 돌려준 값으로 `reset`하고, 고른 파일과 올린 이미지 키를 비운다. 비우지 않으면 다시 저장할 때 같은 파일을 또 올리거나 만료된 임시 주소를 보낸다. 저장하는 동안 사용자가 입력한 내용은 지우지 않는다.
  - 서버 page가 값을 넘기는 폼(기수·과정·팀 수정)은 `defaultValues`를 쓰고, 저장에 성공하면 이동과 함께 `router.refresh()`를 부른다. 브라우저 "뒤로 가기"로 돌아왔을 때 옛 값이 보이지 않게 한다.
  - 새 값을 입력하는 등록 폼과 열 때마다 새로 그리는 모달은 `defaultValues`를 쓴다. 작성 내용을 보존하는 모달은 `useDraftForm`을 쓴다(3.7).

  ```tsx
  const { control, handleSubmit, reset } = useForm<CmsPostFormValues>({
    resolver: zodResolver(cmsPostFormSchema),
    mode: 'onBlur',
    values: toFormValues(type, post),
    resetOptions: { keepDirtyValues: true },
  });
  ```

- 폼 밖의 버튼과 폼을 잇는 `id`는 고정 문자열이 아니라 `useId()`로 만든다(2026-12-26, #437). 같은 폼이 한 화면에 두 개 있어도 겹치지 않는다.
- 공개 폼(수강신청·문의)에는 화면에 보이지 않는 honeypot 입력 `website`를 둔다(00번 "공개 POST 보호"). 사람에게는 보이지 않고 스크린리더·탭 이동에서도 빠지게 한다.

#### 3.3.1 폼은 따로, 필드는 공용 (MUST, 2026-12-13, 2026-12-19 PM 결정으로 위치 변경)

- **폼 컴포넌트는 폼마다 하나**: `login-form.tsx`, `signup-form.tsx`, `inquiry-form.tsx`, `apply-form.tsx`, `comment-form.tsx`, `comment-edit-form.tsx`처럼 화면의 폼마다 따로 둔다. 여러 폼을 공용 폼 하나로 합치고 `variant`·`mode`·`type` prop으로 필드나 흐름을 바꾸지 않는다. 두 폼이 비슷해 보여도 합치지 않는다.
- **입력 필드는 공용 필드 컴포넌트를 쓴다**: 라벨, 입력, 안내 문구, 에러 문구를 한 번에 그리는 필드를 만들어 모든 폼이 같이 쓴다.
  - 위치: **모든 앱의 입력 필드와 `FieldError`는 `@repo/ui`(`packages/ui/src/components/`)에만 두고 거기서만 import한다**(2026-12-19 PM 결정). 앱(`apps/*`) 코드에서 `<input>`·`<select>`·`<textarea>`를 직접 쓰지 않는다(ESLint로 막음, 예외는 `packages/ui`). `@repo/ui`는 react-hook-form을 peer·dev 의존성으로 둔다.
  - `@repo/ui`에는 **필드 단위만** 둔다. 문의·수강신청·로그인 같은 폼은 각 앱의 `components/pages/<관심사>/`에서 공용 필드를 조립해 만든다.
  - 종류: web·admin Figma 시안에 나오는 입력 종류를 미리 모두 만든다(2026-12-19 PM 결정, 앱마다 따로 만들지 않게 하기 위해서다). 지금 있는 것(#223): RHF 필드 `TextField`(text·email·password·tel, `showCount`), `TextareaField`, `CheckboxField`, `CheckboxGroupField`, `RadioGroupField`, `SelectField`, `NumberField`(비우면 값이 `null`. `undefined`로 두면 RHF가 기본값을 다시 채운다, #430), `DateField`, `TimeField`, `DateTimeField`, `DateRangeField`, `MultiSelectField`, `SegmentedField`, `DayToggleGroupField`, `FileField`(첨부하기 전에 검사하려면 `checkFile`에 넘긴다. 오류 문구를 돌려주면 첨부하지 않는다, #548), `ImageField`, `HoneypotField`, `FieldError` / 폼 밖 컨트롤 `Select`, `DateInput`, `SegmentedControl`, `FilePickerButton`(고른 파일 하나를 바로 넘기는 버튼. 저장 버튼 없이 바로 올리는 화면에 쓴다. 2026-12-22 PM 결정, #238). 새 필드를 만들기 전에 이 목록부터 본다. 아직 화면에서 쓰지 않는 필드도 stories와 테스트를 붙인다.
  - 폼 밖 입력(목록 필터 등)을 위해 RHF 없는 기본 입력(`Select`·`DateInput`·`SegmentedControl`·`FilePickerButton`)도 `@repo/ui`에 두고, 필드는 그 위에 얹는다. ESLint 예외는 `packages/ui/src/components/**`다(2026-12-19 PM 결정, #220).
  - 값 형식: 날짜·시간은 브라우저 기본 입력(`type="date"`·`"time"`)으로 받고 값은 00번 `IsoDate`('YYYY-MM-DD')·`HHmm`('HH:mm')이다. 날짜시각 한 칸(`DateTimeField`, `type="datetime-local"`)의 값은 `IsoDateTime`이고 KST↔UTC 변환은 `@repo/utils` 함수로 한다. 기간 한 칸(`DateRangeField`)은 `startName`·`endName` 두 값으로 연결한다. 날짜가 브라우저 형식으로 보여 시안과 조금 달라도 날짜 라이브러리를 들이지 않는다(2026-12-20 PM 결정, #223). 날짜 `min`·`max`는 화면 안내용이고 판단은 서버가 한다. 파일·이미지 필드 값은 `File`이고, 업로드는 저장할 때 폼·훅이 3.6의 업로드 흐름대로 한다. 여러 명 고르기(담당자)는 칩 목록 `MultiSelectField`(2026-12-20, #223), `TextareaField`의 `maxLength`는 필수다(#220).
  - 크기는 md 50 / sm 46 / xs 42(admin 필터) 세 가지다(2026-12-20 PM 결정, #223).
  - 목록 검색창 `SearchForm`의 크기는 sm 46(기본, web)과 xs 42(admin) 두 가지다. admin에서는 옆 필터와 높이가 같도록 항상 `size="xs"`를 쓴다(2026-12-26 PM 결정).
  - 모양은 **[디자이너(김효경)의 Figma 시안](https://www.figma.com/design/GykaP1K8FepgC2wif6eM6N/Bootcamp-Final-Project---T-O?node-id=0-1)**을 기준으로 한다. PM(HopeFullee) 담당 이슈의 화면은 [PM Draft](https://www.figma.com/design/gpEHnFBnyxeBhapj5HPdxy/Bootcamp-Final-Project---T-O--Copy-?node-id=0-1)를 본다. 두 파일 모두 읽기만 하고 고치지 않는다(2026-12-21 PM 결정, AGENTS.md "새 화면은 시안, 만든 뒤에는 코드가 기준"). 색은 5장 "색" 규칙을 따른다.
  - 모양: `<T extends FieldValues>`를 받고 props는 `control: Control<T>`, `name: FieldPath<T>`, `label`, 선택 `description`과 그 입력에 필요한 HTML 속성(`type`, `placeholder`, `maxLength`, `autoComplete`)만 둔다. 안에서는 `useController`로 값과 `fieldState.error`를 읽어 에러 문구를 입력 아래에 보여 준다.
  - 접근성: `label`과 입력을 `htmlFor`·`id`로 잇고, 에러가 있으면 `aria-invalid`와 `aria-describedby`(에러 문구 id)를 단다.
  - 공용 필드 안에서 폼마다 다른 규칙(비밀번호 확인 비교, 글자 수 한도 같은 검증)을 처리하지 않는다. 검증은 폼 스키마(Zod)가 하고, 필드는 받은 에러를 보여 주기만 한다.
- 이 공용 필드의 제네릭은 AGENTS.md "코드 단순성"의 "새 타입 기교 금지"에서 허용한 예외다. 이 밖에는 `@repo/ui`의 `useDraftForm`(3.7)만 허용한다(2026-12-26 PM 결정). 다른 곳에 같은 방식의 제네릭을 만들지 않는다.

```tsx
// 사용 예 (문의 폼)
const form = useForm<InquiryFormValues>({
  resolver: zodResolver(inquiryFormSchema),
  mode: 'onBlur',
});

<TextField control={form.control} name="email" label="답변받을 이메일" type="email" />
<TextareaField control={form.control} name="content" label="문의 내용" maxLength={1000} />
<CheckboxField control={form.control} name="agreeInquiry" label="개인정보 수집·이용에 동의합니다" />
```

### 3.4 에러 표시

- `src/api/core/axios-instance.ts`가 실패 응답을 `ApiError`(`status`, `code`, `message`, `fields`, `retryAfterSec`)로 바꾼다(web·admin·qr 같음). 화면은 `code`로 분기하고 **문구는 서버의 `message`를 그대로** 보여 준다. 서버 에러 문구를 화면에서 다시 쓰지 않는다.
- 화면에서만 생기는 코드는 `NETWORK_ERROR`(네트워크 끊김) 하나다. 그 밖의 코드를 화면에서 만들지 않는다.
- 자주 쓰는 분기:

| code | 화면 동작 (자세한 문구·모양은 화면설계서) |
| --- | --- |
| `UNAUTHENTICATED` | 로그인 안내 |
| `BANNED` | 차단 안내(10번), 쓰기 버튼 막기 |
| `FORBIDDEN` | 권한 없음 안내 |
| `NOT_FOUND` | 404 화면 또는 "삭제되었거나 존재하지 않는" 안내 |
| `VALIDATION_ERROR` | 폼 필드 에러(3.3) |
| `RATE_LIMITED` | 폼 안의 **제출 버튼 바로 아래**에 요청 제한 안내를 보여 주고 버튼을 막는다(3.4.1) |
| `INTERNAL`, `NETWORK_ERROR` | 일시 오류 안내, 다시 시도 |

- **에러 화면과 404 화면은 앱에 하나씩만 둔다 (MUST, 2026-12-18 PM 결정, web은 #203. 404와 앱 4종 적용은 2026-12-23 PM 결정)**
  - page·layout 렌더 오류는 `src/app/error.tsx` 하나로 처리한다. 페이지·구간마다 `error.tsx`를 만들지 않는다. 서버 렌더 오류는 Next.js가 원래 문구를 가리므로 00번 `INTERNAL` 문구("일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.")를 쓴다.
  - API 조회 실패는 `src/components/ui/`의 `ErrorState`에 서버 `message`와 다시 시도 함수를 넘긴다. 화면마다 에러 컴포넌트를 새로 만들지 않는다.
  - 없는 글·과정·주소는 에러 화면이 아니라 `notFound()`로 404 화면을 보여 준다. 404 화면은 `src/app/not-found.tsx` 하나("페이지를 찾을 수 없습니다."와 "홈으로")이고, 페이지·구간마다 `not-found.tsx`를 만들지 않는다.
  - `notFound()`는 `page.tsx`가 서버에서만 부른다. 클라이언트 컴포넌트는 부르지 않는다. 화면을 보는 동안 글이 사라져 다시 조회한 결과가 404이면 다른 조회 실패처럼 `ErrorState`에 서버 문구를 보여 주고, 새로고침하면 404 화면이 된다(2026-12-23 PM 결정, #382).
  - web·admin·qr·about 모두 `src/app/`에 `error.tsx`와 `not-found.tsx`를 하나씩 둔다. `global-error.tsx`는 루트 layout이 깨졌을 때 쓰는 파일이라 따로 유지한다.

### 3.4.1 요청 제한 안내 (MUST, 2026-12-13)

횟수 제한(429 `RATE_LIMITED`)에 걸리면 **얼마 동안 막혔는지**를 폼 안에서 바로 알 수 있게 한다.

| 화면 | 막히는 조건 | 안내 위치 |
| --- | --- | --- |
| WEB-03 수강신청 폼 | IP당 10분에 5회 초과(00번) | "신청하기" 버튼 바로 아래 |
| WEB-10 문의 폼 | IP당 10분에 5회 초과(00번) | 제출 버튼 바로 아래 |
| ADM-01 관리자 로그인 | 3회 연속 실패 후 15분(02번) | "로그인" 버튼 바로 아래 |
| WEB-11·12 회원 로그인·회원가입 | Better Auth 기본(10초에 3회) | 제출 버튼 바로 아래. **1줄만 보이고 버튼은 막지 않는다**(최대 10초라 "약 1분"이 틀린 안내가 됨, 2026-12-18 PM 결정, #133) |

- **위치**: 폼 안, 제출 버튼 바로 아래 한 곳에만 보여 준다. 토스트·모달·폼 맨 위 배너·필드 에러 자리에 쓰지 않는다(버튼을 누른 자리에서 바로 보이게).
- **내용**:
  - 1줄: 서버 `message` 그대로(수강신청·문의 "잠시 후 다시 시도해 주세요.", 관리자 로그인 "로그인 시도가 너무 많습니다. N분 후 다시 시도해 주세요.").
  - 2줄: 남은 시간 "약 N분 후 다시 시도할 수 있습니다". N은 `retryAfterSec / 60`을 **올림**(1분 미만도 "약 1분"). 관리자 로그인은 서버 문구에 이미 분이 들어 있으므로 2줄을 쓰지 않는다.
- **버튼**: 남은 시간 동안 제출 버튼을 비활성화한다. 입력한 값은 지우지 않는다.
- **갱신**: 남은 분은 1분마다 다시 계산해 줄여 보여 준다. 시간이 다 되면 안내를 지우고 버튼을 다시 연다.
- **`retryAfterSec`가 없을 때**: 1줄(서버 문구)만 보여 주고 버튼은 막지 않는다.
- **저장하지 않음**: 남은 시간을 localStorage·Zustand에 저장하지 않는다. 새로고침 후 다시 제출하면 서버가 남은 시간을 새로 알려 준다.
- **접근성**: 안내 영역은 `role="status"`(`aria-live="polite"`)로 읽히게 한다.
- 글자 색·크기·아이콘은 화면설계서를 따르고, 화면설계서에 없으면 담당 팀원이 정한다(②). 위치·문구·동작은 바꾸지 않는다.
- 남은 분 계산 함수는 web·admin이 함께 쓰므로 `@repo/utils`(`packages/utils/src/time/`)에 둔다.

### 3.5 시간·날짜

- 서버 시각(`IsoDateTime`)은 UTC 문자열로 온다. 표시는 항상 `Asia/Seoul`로 바꾼다(`src/lib/utils/date/`, 여러 앱이 쓰면 `@repo/utils`).
- 남은 시간(차단 만료, 초대 만료, 다음 초기화)은 응답의 만료 시각으로 계산한다. 판정(지각, 모집 중 여부)은 화면에서 하지 않고 서버 응답 값(`recruitState`, `result` 등)을 쓴다.
- 요청에 현재 시각을 넣어 보내지 않는다(00번 "시간").
- 화면의 날짜는 하이픈으로 쓴다(2026-12-27 PM 결정): `2026-12-27`, `2026-12-27 15:00`, `2026-12-27 (일)`, `12-27 (일)`. 표의 "일시" 칸은 `2026-12-27 / 15:00`이다. "12월 27일 (일)" 같은 한글 날짜는 그대로 쓴다. 브라우저는 좁은 칸에서 하이픈 뒤로 줄을 바꾸므로, 날짜가 나뉘는 곳에는 `whitespace-nowrap`을 넣는다.

### 3.6 HTML·이미지

- 글·CMS 본문은 서버가 sanitize하고 표시용으로 바꾼 `contentHtml`만 HTML로 렌더링한다. 에디터에서 적용한 서식(글꼴·크기·색·배경색·정렬 등)은 읽기 화면에 그대로 보여야 하고, 에디터 서식을 추가하면 sanitize 허용 목록도 같은 PR에서 고친다(10번 "게시판 규칙"). 사용자가 입력한 평문(댓글, 문의, 이름 등)은 **절대 HTML로 넣지 않는다**(텍스트로 출력, 줄바꿈만 유지).
- 삭제된 본문 이미지는 서버가 `<span class="deleted-image">삭제된 이미지입니다</span>`로 바꿔 준다. 스타일은 이 클래스로 준다(12번).
- 업로드는 12번 흐름 그대로: 발급(`POST /api/uploads/*`) → `uploadToPresignedUrl`(발급 때의 `mime`을 `Content-Type`으로) → 저장 요청에 `key`. 미리보기는 발급 응답의 `publicUrl`. 형식·크기·FHD(긴 변 1920·짧은 변 1080)는 업로드 전에 브라우저에서 먼저 검사한다. FHD 판정은 서버와 같은 `@repo/utils`의 `isWithinDimensions`, 상한값·문구는 `@repo/db/constants`의 `ADMIN_IMAGE_MAX_DIMENSIONS`·`IMAGE_TOO_LARGE_MESSAGE`를 쓴다(12번). 화면에 같은 값·문구를 따로 두지 않는다.

### 3.7 목록·페이지네이션

- 페이지네이션은 `page.totalPages >= 2`일 때만 그린다(00번). `@repo/ui`의 `Pagination`을 쓰고, 화면용 페이지네이션을 새로 만들거나 복사하지 않는다.
- web 목록의 잘못된 쪽 번호(`?page=999`, `?page=abc`)는 목록을 미리 받는 `page.tsx`에서 `isInvalidPage`로 확인하고 `redirect(getListHref(...))`로 1쪽에 보낸다. 검색어는 유지하고, 목록 조회에 실패했을 때는 옮기지 않는다(2026-12-26, #439).
- 빈 목록·로딩·오류 상태는 화면설계서의 상태 목록을 모두 그린다.
- admin의 목록 표는 `ListTable`(`apps/admin/src/components/ui/list-table.tsx`)로 만든다. 테두리, 머리글 색, 왼쪽 첫 칸 여백 20px, 줄 높이(머리글 50px, 본문 60px)를 여기서 정하므로 화면마다 다시 넣지 않는다. 글이 여러 줄이면 60px보다 커진다. 이 표를 쓰지 않는 대시보드의 금일 출결 표도 같은 높이를 쓴다. 브라우저 창 너비 1200px에서 가로 스크롤이나 잘린 버튼이 없어야 한다(2026-12-27 PM 결정).
- 여러 화면에 반복되는 요소는 `@repo/ui`에 있는 것을 쓰고 앱에 새로 만들지 않는다(2026-12-20 PM 결정, #222).
  - `Badge`: 상태·과정 배지. 크기 28(`md`)은 테두리가 있고 24(`sm`)는 없다(`outline`만 예외). 목록 표의 상태는 너비가 고정된 `table`(72×28)을 쓴다(2026-12-24 PM 결정). 표 안의 기수 뱃지도 `CohortBadge size="table"`로 크기를 맞춘다(2026-12-27 PM 결정). 상태 이름을 어떤 `tone`으로 보일지는 앱이 정한다. 기수 뱃지는 "FE 16"처럼 영문과 숫자만 쓰고 서버가 준 `cohortBadge`·`badges`를 그대로 보여 준다. `cohortName`을 넣지 않는다(10번 "기수 뱃지", 2026-12-26 PM 결정).
  - `FilterTabs`: 주소로 이동하는 알약 탭. `count`는 빨간 원 안 흰 숫자이고 0이면 숨긴다. Next 앱은 `linkComponent`에 `Link`를 넘긴다.
  - `Notice`: 화면 안 안내 상자. `EmptyState`: 빈 목록 카드(목록이 비면 `document`, 검색 결과가 없으면 `search`).
  - `useModal` + `ModalTemplate`: 확인·입력 창(2026-12-21 PM 결정, #282). `useModal`은 열기·닫기만 맡고, 크기와 모양은 내용인 `ModalTemplate`이 정한다. 기본 너비는 480이고 `className="w-624"`처럼 바꾼다. `title`에 뱃지를 함께 넣을 수 있다. 닫으면 내용이 사라져 다시 열 때 입력값이 비어 있다. 아래 "작성하던 내용 보존" 대상만 다르다.

    ```tsx
    const { open, modal } = useModal((close) => (
      <ModalTemplate
        title={<>일정 등록 <Badge tone="fe">FE 16</Badge></>}
        className="w-624"
        actions={<Button onClick={close}>닫기</Button>}
      />
    ));

    return (
      <>
        <Button onClick={open}>일정 등록</Button>
        {modal}
      </>
    );
    ```

  - **작성하던 내용 보존** (2026-12-25 PM 결정): 긴 글을 적는 모달은 취소·Esc·바깥 클릭 중 무엇으로 닫아도 작성하던 값을 남기고, 같은 대상의 모달을 다시 열면 그 값으로 시작한다.
    - 대상: 일정 등록·수정, 신고하기, 회원 차단, 출결 수정·확정, 과제 등록·수정, 수강생 상태 변경·DROP(2026-12-26). 비밀번호를 입력하는 모달(관리자 생성·비밀번호 변경, 회원 탈퇴)은 닫으면 반드시 비운다.
    - 대상(일정, 글·댓글, 회원, 수업과 수강생, 과제)마다 따로 기억한다. 사용자가 바꾼 칸만 기억하고, 다시 열 때 최신 서버 값 위에 덮는다.
    - 복원한 값이 있으면 모달 위쪽에 "작성하던 내용을 불러왔습니다." 안내와 "처음부터 다시 작성" 버튼을 보여 준다. 저장에 성공하면 지우고, 실패하면 남긴다. 오류 문구와 완료 화면은 남기지 않는다.
    - 값은 부모 컴포넌트의 메모리에만 둔다. 페이지를 떠나거나 새로고침하면 사라진다. 다른 사람에 관한 내용이 들어가므로 `localStorage`·`sessionStorage`·전역 변수에 저장하지 않는다.
    - 쓰는 법(#437): 모달 안에서 `useForm` 대신 `@repo/ui`의 `useDraftForm`을 쓴다. 모달을 여는 부모가 `const drafts = useState<FormDrafts>({});`를 만들어 `drafts`로 넘기고, 대상 id를 `draftKey`로 넘긴다. 모달 맨 위에 `draftNotice`를 두고, 저장에 성공하면 닫기 전에 `discardDraft()`를 부른다. 비밀번호가 있는 폼에는 쓰지 않는다.
  - **처리 중에는 닫지 않기**(2026-12-26, #434): 저장·삭제·발송 요청을 보내는 모달은 `ModalTemplate`에 `isPending`을 넘긴다. 처리하는 동안 Esc와 바깥 클릭으로 닫히지 않으므로 취소 버튼도 함께 비활성으로 둔다. 실패하면 오류를 보여 주고 다시 닫을 수 있게 한다.
  - **버튼 순서**(2026-12-23 PM 결정): web과 admin의 모달, 등록·수정 화면 모두 확인(실행) 버튼은 왼쪽, 취소·닫기 버튼은 가장 오른쪽에 둔다(예: 저장 · 취소, 승인 · 반려 · 취소). 수정 모달의 "삭제"처럼 따로 떼어 둔 버튼은 왼쪽 끝에 둔다.
  - **확인창의 첫 초점**(#389): 입력칸이 없는 확인창은 첫 버튼에 초점이 가서 Enter로 바로 삭제·발송될 수 있다. 되돌릴 수 없는 동작의 확인창은 취소에 첫 초점을 둔다. admin은 `ModalCancelButton`, web 게시판은 `ConfirmDialog`를 쓴다.

  - `Logo`: 서비스 로고. `brand`는 `camp`(기본, web·qr), `bims`(admin 로그인), `bims-white`(admin 사이드바처럼 어두운 배경)다(#391, #394).
  - `TrackMark`: 과정 코드 표시(FE·BE·AI가 아니면 회색).

### 3.8 분석 이벤트

- GA4 이벤트는 `src/lib/analytics/events.ts`에 정의된 이름만 `trackEvent()`로 보낸다. 완료 이벤트는 서버 응답이 성공한 뒤에만 보낸다. 이벤트 값에 이름·이메일·전화번호를 넣지 않는다. 이벤트를 새로 만들면 ③.

---

## 4. 앱별 차이

| 앱 | 인증 | 개발 중 데이터 |
| --- | --- | --- |
| web | 회원(Better Auth `web`), 공개 화면 다수 | BE가 dev에 있으면 development DB의 실서버, 없으면 MSW(00번 "FE 구현 기준") |
| admin | 관리자(Better Auth `admin`), 역할 3개 | web과 같다. BE가 있으면 실서버, 없으면 MSW(2026-12-14 PM 결정). 로그인은 실서버 |
| qr | 회원 | web과 같다. BE가 있으면 실서버, 없으면 MSW(2026-12-14 PM 결정) |
| about | 없음 | 정적 |

- admin 메뉴·버튼의 노출은 `GET /api/admin-users/me`의 `permissions`로 정한다(super_admin 전용만 `role`, 21번). 권한 판정은 서버가 하므로, 숨김은 편의일 뿐이다.
- admin의 모든 `page.tsx`는 데이터를 미리 받기 전에 `@/lib/auth`의 `requirePageAccess(access?)`를 부른다(2026-12-26, #439). 모든 관리자가 볼 수 있는 화면은 인자 없이 부른다. 예외는 `/login`과 대시보드(`/`)다. 대시보드는 권한이 없을 때 돌아오는 곳이라 세션이 없을 때만 `/login`으로 보낸다(03번).

---

## 5. 꼭 지킬 규칙

| 분류 | 규칙 | 근거 |
| --- | --- | --- |
| 타입 | 요청·응답 타입은 스키마의 `z.infer`만. 손으로 쓴 `interface`·목업 전용 타입 금지 | `AGENTS.md` 작업 순서 4번 |
| 요청 | `src/api/core`의 axios 인스턴스만. 컴포넌트·훅에서 fetch·axios 직접 호출 금지 | `AGENTS.md` |
| 인증 | 토큰을 localStorage·헤더에 두지 않는다(쿠키). admin은 회원 쿠키를 읽지 않는다 | 02·03번 |
| 개인정보 | 응답에 없는 개인정보를 다른 경로로 가져오지 않는다. 로그·이벤트·Sentry에 이름·이메일·전화번호 금지 | 00·16번 |
| 뱃지 | 서버가 준 `badges`만 그린다. 비어 있으면 뱃지 UI 자체를 그리지 않는다. 다른 태그를 만들지 않는다 | 10번 |
| 데모 | `isDemo`면 탈퇴 진입을 숨긴다(회원 비밀번호·이메일 변경 화면은 1차에 없음. 서버도 막는다) | 02·10번 |
| 스타일 | Tailwind 숫자 클래스는 px(`p-16` = 16px), 범위 안 임의 값 금지 | code-style.md |
| 본문 여백 | `<main>`은 앱마다 최상위 `app/layout.tsx`에 하나만 두고(page·하위 layout·컴포넌트에서 쓰지 않는다) **여백을 주지 않는다**. 상하·좌우 여백과 본문 너비는 화면이 `@repo/ui`의 `PageContainer`로 정한다(2026-12-21·22 PM 결정. 감싸는 곳은 AGENTS.md "페이지 본문 감싸기"). `variant="common"`(기본, web·qr·about)은 상하 60·좌우 16(md부터 80·20)이고 본문 최대 너비는 568, md부터 `width` 1600·1200(기본)·896·760 중 하나다. 1600은 소개 사이트(about)에서만 쓴다(2026-12-28 PM 결정, 18번). `variant="admin"`은 상하 40·좌우 32이고 본문 최대 너비는 1200(가운데 정렬, 2026-12-23 PM 결정)이며 `width`를 쓰지 않는다(admin 값에는 `md:`를 넣지 않는다). `bgClassName`은 여백을 맡은 바깥 div에 붙어 배경을 화면 끝까지 칠하고(예: 기수 상세 `bg-bg-sidebar`, admin 대시보드·출결 `bg-bg-page`), `className`은 안쪽 본문 div에 붙는다(구역 간격 `flex flex-col gap-*` 등). 하위 layout으로 묶인 화면 안에서 더 좁은 너비가 필요하면 안쪽에 `mx-auto md:max-w-896`처럼 준다(게시판 글쓰기·수정). 최소 너비는 web·qr·about 380px, admin 1200px이고(2026-12-21 PM 결정), 앱마다 최상위 `app/layout.tsx`의 `<body>`에 `min-w-380`(admin은 `min-w-1200`)을 한 번만 준다(page·하위 layout·컴포넌트에는 쓰지 않는다). 더 좁은 화면은 가로로 스크롤한다. md(800px) 미만에서는 좌우 여백 16을 더해 최대 600px로 가운데에 모으고, 600px보다 좁아지면 380px까지 화면을 따라 줄어든다(2026-12-21 PM 결정). 343 같은 고정 너비는 쓰지 않는다. 배경 그림·고정 높이 줄·세로 여백이 본문과 다른 구역(web 메인 배너·CONTACT, 기수 상세 Hero·신청 구역, 기수 선택 줄)은 `PageContainer` 밖에 두고 구역마다 안쪽 여백을 주며, 음수 여백(`-mx-*`·`-my-*`)으로 바깥 여백을 지우지 않는다. 공통 헤더·푸터는 md 미만에서 내용도 화면 너비를 그대로 쓴다. | 2026-12-20·21·22 PM 결정 |
| admin 뒤로가기 | "목록으로" 같은 뒤로가기는 버튼이 아니라 **제목 위의 파란 글자 링크**다. `Link`에 `buttonVariants({ variant: 'link', className: 'text-15' })`와 `chevron-left` 아이콘(`size-16`)을 쓴다. 링크와 제목 사이는 모든 화면이 16이다(`gap-16`) | 2026-12-24·26 PM 결정 |
| 헤더 아래 선 | web·qr·admin·about의 헤더 아래에는 같은 회색 선(`border-b-1 border-border-default`)을 넣는다 | 2026-12-28 PM 결정, #535 |
| admin 화면 | **admin은 모바일을 지원하지 않는다(MUST).** 최소 너비는 1200px 고정이고(최상위 `app/layout.tsx`의 `<body>`에 `min-w-1200`), 모바일 배치는 2차 기능이라 1차에서 만들지 않는다. `apps/admin`에서는 `sm:`·`md:`·`lg:`(`max-md:` 포함) 브레이크포인트 클래스를 쓰지 않고 PC 값만 쓴다(`grid-cols-1 md:grid-cols-3` → `grid-cols-3`). `md:`는 부모 너비가 아니라 브라우저 화면 너비를 보므로, `min-w-1200`이 있어도 좁은 화면에서는 모바일 배치가 나온다. 시안의 admin Mobile 화면은 쓰지 않는다. 휴대폰에서도 PC 너비로 그리도록 최상위 `layout.tsx`에 `viewport = { width: 1200, initialScale: undefined }`를 둔다. `initialScale`을 비우지 않으면 Next 기본값 1이 남아 왼쪽 위만 확대되어 보인다(#548). web과 함께 쓰는 `@repo/ui` 컴포넌트 안의 `md:`는 그대로 둔다 | 2026-12-21 PM 결정 |
| 색 | 화면·컴포넌트는 의미 토큰(Semantic, 예: `status-error-fg`·`text-secondary`·`bg-subtle`)만 쓴다. `red-500` 같은 원시색(Primitives)은 의미 토큰 정의 안에서만 쓰고, hex를 직접 쓰지 않는다. 필요한 의미 토큰이 없으면 같은 이름 규칙으로 `@repo/tailwind-config`의 `tokens/figma-tokens.json`에 추가하고 `tokens.css`를 다시 만든다(Draft Variables는 고치지 않는다). 오류 빨강은 `status-error-fg`(글자·아이콘·위험 버튼·진한 테두리), `status-error-bg`(옅은 배경), `status-error-border`(옅은 테두리) 세 개뿐이다 | 2026-12-20 PM 결정 |
| 버튼 | `@repo/ui`의 `Button`·`buttonVariants`만 쓴다. 크기는 `xl` 높이 52·글자 16·좌우 여백 24, `lg`(기본) 46·15·20, `md` 40·14·16, `sm` 34·13·12, 목록 표 전용 `table`(80×34 고정, 2026-12-24 PM 결정). 모양은 `primary`·`secondary`·`outline`·`danger`·`dangerOutline`(삭제·차단 버튼. 글자와 테두리 모두 빨간색, 비활성은 회색. 2026-12-25 PM 결정)과 글자만 있는 `link`·`linkDanger`이고, 비활성은 모양이 아니라 `disabled` 상태다. 이 밖의 높이·여백을 화면에서 만들지 않는다 | 2026-12-20 PM 결정 |
| 함수 | 화살표 함수, named export, 폴더별 barrel | code-style.md |
| 문구 말투 | 화면의 설명·안내·결과 문장은 "~습니다"로 쓴다(예: "감사 로그가 없습니다."). 시안에 "~요"로 되어 있어도 "~습니다"로 바꾼다. "~해 주세요", "~할까요?" 같은 부탁과 물음, FAQ 질문, 데모 글(seed)은 그대로 둔다 | 2026-12-27 PM 결정 |
| 로그 | `console.log` 금지 | `AGENTS.md` |
| 목업 | BE가 있으면 BE 코드(Route Handler·스키마)에 맞춰 만들고 MSW를 새로 만들지 않는다. BE가 없을 때만 MSW. 외부 목업 서버 금지 | 00번 "FE 구현 기준" |

---

## 6. 테스트

- Vitest: 화면용 가공·판정 함수(`lib/utils`), 폼 스키마 경계값, 쿼리 키·무효화 대상, 에러 코드별 분기
- Playwright(web만): 명세 "완료 기준"의 사용자 흐름(신청 → 완료, 로그인 → 글쓰기 등). 흐름 테스트는 기능이 실서버에 연결된 뒤 추가한다(dev-guide 6장)
- `@repo/ui` 컴포넌트는 `*.stories.tsx`로 상태별(기본·비활성·오류·로딩) 스토리를 만든다
- 끝내기 전에 `pnpm lint`, `pnpm typecheck`, `pnpm test`

---

## 7. BE와 맞추기 (크로스체크)

- BE 개발 가이드 7.1의 크로스체크는 BE가 한다. FE는 그 결과 표에서 **자기 요청 함수·MSW 핸들러가 "불일치"로 적힌 곳을 고친다**(명세 기준). 고치는 것이 명세 변경이면 ③.
- 담당 엔드포인트의 BE가 dev에 머지되면, MSW로 만든 화면은 MSW를 끄고 실서버(development DB)로 같은 화면 흐름을 한 번 확인한다. 확인한 상태(성공, 빈 목록, 에러 코드별)를 PR "Preview 확인"에 적는다.
- 실서버 응답이 명세와 다르면 FE를 실서버에 맞추지 않는다. BE 담당과 PM에게 알린다.
- 해당 MSW 핸들러는 지우지 않는다. 개발 모드에서 MSW를 켤 때만 응답하므로 배포된 서버 동작에 영향이 없다(2026-12-14 PM 결정).

---

## 8. PR과 전달 문서

- 브랜치 `<작업자>-<feat|fix|docs>/<무엇을>`, PR 제목·본문 한국어, `Closes #이슈번호`(이슈가 없는 후속·docs PR은 `관련: #번호`, AGENTS.md "Git")
- PR 본문에 화면 ID, 확인한 상태 목록(화면설계서 상태 기준), 스크린샷
- 작업이 끝나면 BE 개발 가이드 8.2와 같은 형식의 전달 문서를 PR 본문에 적는다. ③ PM 결정은 "A", 아직 답을 못 받은 ③은 "C", ② 팀원 결정은 "D"

---

## 9. 화면 하나를 끝냈을 때 체크리스트

- [ ] 화면설계서의 구성 요소·상태·문구를 모두 그렸다(빈 목록, 로딩, 오류, 권한 없음, 페이지네이션 1쪽·여러 쪽)
- [ ] 요청 함수의 경로·메서드·필드가 명세 API 표·스키마와 같다
- [ ] 요청·응답 타입은 기존 스키마의 `z.infer`만 썼다
- [ ] 조회는 쿼리 옵션을 거치고, 변경 후 관련 쿼리 키를 무효화한다. 컴포넌트에 `useMutation`·`useQueryClient`가 없다
- [ ] 컴포넌트를 새로 만들기 전에 `@repo/ui`와 앱의 `components/ui/`를 확인했다
- [ ] 폼 스키마는 요청 스키마에서 만들었고, 서버 `fields`가 폼 에러로 붙는다
- [ ] 폼 제출 버튼은 요청 중에 막히고 문구가 "~ 중…"으로 바뀐다(3.2)
- [ ] 서버 에러는 `code`로 분기하고 `message`를 그대로 보여 준다
- [ ] 시간은 KST로 표시하고, 판정은 서버 값을 쓴다
- [ ] 사용자 평문을 HTML로 넣지 않았다
- [ ] `@repo/ui`·공용 패키지를 새로 만들거나 고친 것은 PM 확인(③)을 받았다
- [ ] lint·typecheck·test 통과
- [ ] `/ponytail-review`를 실행해 삭제 목록을 처리했고, 결과를 PR "단순화 확인"에 적었다(AGENTS.md "코드 단순성")
- [ ] BE가 있는 엔드포인트는 그 Route Handler·스키마에 맞췄고 실서버로 확인했다. BE가 없는 엔드포인트만 MSW 핸들러를 만들었고, 핸들러가 명세와 같다
- [ ] 결정 목록의 ③은 모두 답을 받았고, ② 결정은 전달 문서 "D"에 적었다
