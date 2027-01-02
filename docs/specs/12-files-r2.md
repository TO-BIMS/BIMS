# 12. 파일 업로드 · 삭제 (Cloudflare R2)

> 출처: 콘텐츠 기획서 9장 · 개발 가이드 13장.

## 버킷

환경(dev/prod)과 공개 여부로 나눈 4개. dev 버킷은 내 PC·Preview·Staging, prod 버킷은 Production이 쓴다.

| | 공개 버킷 | 비공개 버킷 |
| --- | --- | --- |
| dev | `bims-dev-public` | `bims-dev-private` |
| prod | `bims-prod-public` | `bims-prod-private` |
| 공개 주소 | 커스텀 도메인: prod `https://cdn.bims.kr`, dev `https://cdn-dev.bims.kr` | 없음 (GET presigned URL로만 접근) |
| 경로 | `board/`, `profile/`, `cms/`, `seed/`, `temp/` | `applications/`, `assignments/`, `temp/` |

- 환경 변수: `R2_BUCKET_PUBLIC`, `R2_BUCKET_PRIVATE`, `R2_PUBLIC_URL`(공개 버킷 주소, 끝에 `/` 없음), `NEXT_PUBLIC_R2_PUBLIC_URL`(web·admin 브라우저용, 값은 `R2_PUBLIC_URL`과 같음. 본문 이미지 주소 검사·미리보기에 쓴다. 배포 워크플로가 GitHub Environment의 `vars.R2_PUBLIC_URL`을 이 이름으로 넣는다). 버킷 이름·주소를 코드에 하드코딩하지 않는다.
- MUST: DB에는 전체 URL이 아니라 **정식 경로 키**(예: `board/<uuid>.webp`)만 저장한다. 공개 이미지 URL은 표시할 때 `R2_PUBLIC_URL + '/' + key`로 만든다(도메인이 바뀌어도 DB 수정 불필요).
- MUST: 포트폴리오는 업로드 단계부터 비공개 버킷에만 둔다(비공개 버킷 `temp/` → `applications/`). 공개 버킷에 `applications/` 객체를 두지 않는다.
- 버킷 공통 설정: `temp/` 1일 수명 주기 규칙, CORS(dev: localhost·`dev.bims.kr`·팀 Preview 주소 / prod: `bims.kr`·`admin.bims.kr`, `GET`·`PUT`·`HEAD`).
  - Preview는 **dev 버킷에만**, 팀 Vercel 범위로 좁혀 `https://*-<팀 scope slug>.vercel.app`로 둔다(Preview 주소는 `<프로젝트>-<해시 또는 git-브랜치>-<scope slug>.vercel.app`). R2가 이 패턴을 받지 않으면 dev 버킷에 한해 `https://*.vercel.app`를 쓴다. 업로드는 서버가 발급한 presigned URL이 있어야 해서 CORS 범위가 넓어도 아무나 올릴 수는 없다. prod 버킷에는 Preview를 넣지 않는다.

## 경로

| 경로 | 버킷 | 용도 | 삭제 시점 |
| --- | --- | --- | --- |
| `temp/` | 공개·비공개 둘 다 | 업로드 직후 임시 | R2 수명 주기 규칙으로 1일 뒤 자동 |
| `applications/` | 비공개 | 포트폴리오 | 신청 **승인 또는 불합격 확정 직후** (05번) |
| `assignments/` | 비공개 | 과제 제출 파일(19번, 2026-12-15). 1차에는 시드 파일만, 업로드는 2차 수강생 제출과 함께 | 데모 초기화 때 |
| `board/` | 공개 | 게시글 이미지 | 글 삭제, 수정으로 빠질 때, 작성자 탈퇴 |
| `profile/` | 공개 | 프로필 이미지 | 이미지 변경, 회원 탈퇴 |
| `cms/` | 공개 | 배너·뉴스·인터뷰 이미지, 강사 소개 이미지(`cms/instructors/`), 과정 썸네일(`cms/courses/`, 2026-12-20 PM 결정) | 배너·글 삭제, 수정으로 빠질 때, 강사 제거·이미지 교체, 과정 썸네일 교체 시 |
| `seed/` | 공개 | 데모 시드 이미지. 원본은 저장소 `packages/storage/seed/`에서 관리한다(2027-01-03 PM 결정) | 지우지 않음 |

정기 삭제 규칙은 `temp/` 하나뿐. 정식 경로에는 수명 주기 규칙 금지.

## 업로드 흐름 (presigned URL)

1. 브라우저 → 발급 API: `{ fileName, mime, size }`
2. 서버: 검사 → 파일 키를 서버가 생성(`temp/<uuid>.<ext>`) → 짧은 만료(예: 5분)의 PUT presigned URL 반환 `{ uploadUrl, key }`
3. 브라우저 → R2 PUT
4. 브라우저 → 저장 API에 `key` 포함
5. 서버: 키가 `temp/`이고 존재하는지 확인 → 같은 버킷의 정식 경로로 복사 → 정식 키만 DB 저장 → `temp/` 원본 삭제 **MUST: 올린 이미지는 원본 파일 그대로 저장하고 보여 준다.** 서버는 형식·용량·해상도를 검사해 거절할 수만 있고, 크기 변경·자르기·위치 이동·형식 변환을 하지 않는다. 화면에 맞추는 일은 CSS로만 한다 (2026-12-22 PM 결정)

## 발급 API

| 앱 | 경로 | 인증 | 허용 |
| --- | --- | --- | --- |
| web | `POST /api/uploads/application` | **없음** (+ 공개 POST 보호) | pdf, docx, ≤ 10MB |
| web | `POST /api/uploads/member` | 활성 회원 | 이미지 jpg·png·webp·gif, 장당 5MB 이하 — 게시판(글당 5장, 10번)·프로필 |
| admin | `POST /api/uploads/admin` | admin+ | 이미지 — 배너·강사 소개·과정 썸네일(jpg·png·webp, 긴 변 1920px·짧은 변 1080px 이하, 10MB 이하), 뉴스·인터뷰 본문 |

- MUST: 확장자와 MIME을 함께 검사하고, 저장 단계에서 R2 객체의 실제 크기·Content-Type을 다시 확인. `PORTFOLIO`는 파일 내용도 확인한다(2026-12-29 PM 결정): pdf는 앞 1,024바이트 안에 `%PDF-`, docx는 `PK\x03\x04`로 시작하고 `word/`가 있어야 한다. 화면(05번)과 서버가 `@repo/utils`의 같은 함수를 쓴다.
- 포트폴리오와 과제 제출 파일 다운로드는 관리자 API가 짧은 만료의 GET presigned URL을 발급(05·19번). 버킷 목록은 공개하지 않는다.
- 공개 이미지(게시판·CMS·프로필)는 공개 버킷의 커스텀 도메인(`R2_PUBLIC_URL`)으로 제공. `applications/`는 공개 주소가 없는 비공개 버킷에만 둔다.

## 본문 HTML 이미지 (게시판·뉴스·인터뷰)

- 저장할 때 `<img src>`의 공개 주소를 키로 바꿔 저장한다(`toStorageHtml`). sanitize 후에 적용.
- 화면 표시와 에디터 로드 때 키를 `publicUrl(key)`로 되돌린다(`toDisplayHtml`).
- 첨부 키 목록(`imageKeys`)은 본문과 따로 저장해 삭제(글 삭제, 수정으로 빠진 이미지, 작성자 탈퇴)에 쓴다.

## 헬퍼 (`@repo/storage`)

- 본체는 `packages/storage`(`@repo/storage`, 서버 전용)이고, web·admin의 `src/lib/storage/index.ts`는 다시 export만 한다. 앱 코드는 `@/lib/storage`로 import한다.
- R2 SDK: `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`. 이미지 가로·세로 확인: `image-size` (2026-12-13 승인).
- `toDisplayHtml`: 지워진 본문 이미지(작성자 탈퇴 등)는 `<img>`를 `<span class="deleted-image">삭제된 이미지입니다</span>`로 바꾼다. 스타일은 화면에서 이 클래스로 준다. 화면 쪽 sanitize도 이 클래스만은 남긴다(10번 "게시판 규칙").
- FHD 판정은 서버와 브라우저가 **같은 함수·같은 값**을 쓴다: 판정 함수 `isWithinDimensions(size, max)`는 `@repo/utils`(`packages/utils/src/image/`), 상한값 `ADMIN_IMAGE_MAX_DIMENSIONS`와 문구 `IMAGE_TOO_LARGE_MESSAGE`는 `@repo/db/constants`. `@repo/storage`(서버)와 admin 업로드 화면(브라우저 사전 검사)이 모두 이것을 import한다(2026-12-13 확정).

- `publicUrl(key)`: `R2_PUBLIC_URL + '/' + key`. 공개 버킷 키에만 쓴다. 비공개 버킷 객체는 GET presigned URL로만 연다.
- 정보 조회: `getObjectInfo(key)` → `{ size, mime }`(옮긴 뒤 크기·형식을 저장할 때, 05번 포트폴리오. 2026-12-17). `commitUpload`는 지금처럼 키만 돌려준다.
- 삭제: `deleteObject(key)`, `deleteObjects(keys)`. 실패는 throw하지 말고 결과를 반환해 호출 측이 상태를 기록(예: `portfolio.deleteError`).
- 실패 기록이 필요 없는 정리 삭제(글 삭제, 수정으로 빠진 이미지, 탈퇴)는 `removeObjects(keys)`를 쓴다. 삭제가 실패해도 API 응답은 성공이고, Sentry에 실패한 키의 **개수만** 보낸다(키·사용자 정보는 보내지 않음, 2026-12-13 PM 결정, #74).

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법". 세 발급 API가 같은 모양을 쓰므로 `packages/db/src/schemas/uploads/`에 둔다.

```ts
type UploadRequest = {
  purpose: UploadPurpose
  fileName: string          // 원래 파일 이름, trim 후 1~200자 (확장자 검사에 쓴다)
  mime: string              // 브라우저 File.type
  size: number              // 바이트, 1 이상 정수
}
type UploadPurpose =
  | 'PORTFOLIO'                              // /api/uploads/application
  | 'BOARD' | 'PROFILE'                      // /api/uploads/member
  | 'BANNER' | 'INSTRUCTOR' | 'CMS_BODY' | 'CMS_THUMBNAIL' | 'COURSE_THUMBNAIL'  // /api/uploads/admin
// 엔드포인트와 맞지 않는 purpose는 400 VALIDATION_ERROR, fields.purpose = "이 화면에서 올릴 수 없는 파일 종류입니다."

type UploadResponse = {
  uploadUrl: string         // PUT presigned URL, 5분 만료. 요청 헤더 Content-Type = mime (서명에 포함: 다른 Content-Type으로 PUT하면 R2가 403)
  key: StorageKey           // 'temp/<uuid>.<ext>'. 저장 API에 이 값을 보낸다
  publicUrl: PublicUrl | null  // 공개 버킷이면 에디터·미리보기용 주소, PORTFOLIO는 null
}
```

| purpose | 허용 형식 | 최대 크기 | 기타 |
| --- | --- | --- | --- |
| `PORTFOLIO` | pdf, docx | 10MB | 비공개 버킷 |
| `BOARD`, `PROFILE` | jpg, png, webp, gif | 5MB | 값·문구는 `@repo/db/constants`의 `MEMBER_IMAGE_*` (2026-12-13) |
| `BANNER`, `INSTRUCTOR`, `CMS_THUMBNAIL`, `CMS_BODY`, `COURSE_THUMBNAIL` | jpg, png, webp | 10MB | FHD 이하 = **긴 변 1920px 이하, 짧은 변 1080px 이하**(가로형 1920×1080, 세로형 1080×1920까지, 2026-12-13 확정). 브라우저가 업로드 전에 검사하고, 서버가 저장 단계에서 다시 확인(넘으면 400 `IMAGE_TOO_LARGE` "긴 변 1920px, 짧은 변 1080px 이하 이미지만 올릴 수 있습니다") |

**강사 이미지 비율 (2026-12-21 PM 결정)**: `INSTRUCTOR`는 위 규칙에 더해 강사 수에 맞는 비율이어야 한다. 1명 16:9, 2명 이상 3:4. 픽셀 반올림을 생각해 1% 오차까지 통과시킨다. 발급 API는 강사 수를 모르므로 검사하지 않고, 브라우저가 업로드 전에, 서버가 기수 저장 단계에서 확인한다. 이미 저장된 이미지를 그대로 두고 강사 수만 1명 ↔ 2명 이상으로 바꾸면 같은 오류를 준다. 오류는 400 `IMAGE_RATIO_MISMATCH` "강사가 1명이면 16:9, 2명 이상이면 3:4 비율 이미지만 올릴 수 있습니다".

| 상황 | HTTP · code | message |
| --- | --- | --- |
| 형식 | 400 `VALIDATION_ERROR` (`fields.mime`) | 아래 purpose별 문구 |
| 크기 | 400 `VALIDATION_ERROR` (`fields.size`) | 아래 purpose별 문구 |
| 저장 단계에서 키가 없거나 `temp/`가 아님 | 400 `INVALID_UPLOAD` | "파일 업로드가 만료되었습니다. 다시 올려 주세요." |
| 저장 단계에서 R2 객체의 실제 크기·형식·포트폴리오 내용이 규칙 밖(우회 업로드) | 400 `INVALID_UPLOAD` | 위와 같음 |

| purpose | 형식 (`fields.mime`) | 크기 (`fields.size`) |
| --- | --- | --- |
| `BOARD`, `PROFILE` | "jpg, png, webp, gif 이미지만 올릴 수 있습니다" (`MEMBER_IMAGE_TYPE_MESSAGE`) | "5MB 이하 이미지만 올릴 수 있습니다" (`MEMBER_IMAGE_SIZE_MESSAGE`) |
| `BANNER`, `INSTRUCTOR`, `CMS_BODY`, `CMS_THUMBNAIL`, `COURSE_THUMBNAIL` | "jpg, png, webp 이미지만 올릴 수 있습니다" | "10MB 이하 이미지만 올릴 수 있습니다" |
| `PORTFOLIO` | "pdf, docx 파일만 올릴 수 있습니다" | "10MB 이하 파일만 올릴 수 있습니다" |

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: web(`/api/uploads/application`, `/api/uploads/member`), admin(`/api/uploads/admin`).
- 발급 API의 BE가 있어도 presigned URL로 R2에 올리는 `PUT`은 실제 R2(개발 버킷)로 간다. BE가 없어 MSW로 만들 때는 발급 응답과 그 `PUT`을 함께 가로챈다(예: `apps/web/src/mocks/handlers/uploads.ts`).

## 완료 기준

- [ ] 비로그인으로 신청용 발급 가능, 회원용 발급은 401.
- [ ] 11MB 파일, exe 파일은 발급 단계에서 400.
- [ ] DB에 `temp/` 키가 저장되는 경로가 없다.
- [ ] 글 수정으로 빠진 이미지는 R2에서 지워진다.
- [ ] DB에 `https://`로 시작하는 이미지 값이 없다(본문 HTML의 `<img src>` 포함).
- [ ] 포트폴리오는 비공개 버킷에만 있고 공개 주소(`R2_PUBLIC_URL`)로 열리지 않는다.

## TBD

없음(2026-12-11 확정). CMS 본문 이미지는 글당 5장, 썸네일 1장, jpg·png·webp, 긴 변 1920px·짧은 변 1080px 이하·10MB 이하(09번). 게시판·프로필 이미지는 10번 게시판 규칙.
