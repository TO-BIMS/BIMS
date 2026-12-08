# 12. 파일 업로드 · 삭제 (Cloudflare R2)

> 출처: 콘텐츠 기획서 9장 · 개발 가이드 13장.

## 경로

| 경로 | 용도 | 삭제 시점 |
| --- | --- | --- |
| `temp/` | 업로드 직후 임시 | R2 수명 주기 규칙으로 1일 뒤 자동 |
| `applications/` | 포트폴리오 | 신청 **승인 또는 불합격 확정 직후** (05번) |
| `board/` | 게시글 이미지 | 글 삭제, 수정으로 빠질 때, 작성자 탈퇴 |
| `profile/` | 프로필 이미지 | 이미지 변경, 회원 탈퇴 |
| `cms/` | 배너·뉴스·인터뷰 이미지, 강사 소개 이미지(`cms/instructors/`) | 배너·글 삭제, 수정으로 빠질 때, 강사 제거·이미지 교체 시 |
| `seed/` | 데모 시드 이미지 | 지우지 않음 |

정기 삭제 규칙은 `temp/` 하나뿐. 정식 경로에는 수명 주기 규칙 금지.

## 업로드 흐름 (presigned URL)

1. 브라우저 → 발급 API: `{ fileName, mime, size }`
2. 서버: 검사 → 파일 키를 서버가 생성(`temp/<uuid>.<ext>`) → 짧은 만료(예: 5분)의 PUT presigned URL 반환 `{ uploadUrl, key }`
3. 브라우저 → R2 PUT
4. 브라우저 → 저장 API에 `key` 포함
5. 서버: 키가 `temp/`이고 존재하는지 확인 → 정식 경로로 복사 → 정식 키/URL만 DB 저장 → `temp/` 원본 삭제 [제안]

## 발급 API

| 앱 | 경로 | 인증 | 허용 |
| --- | --- | --- | --- |
| web | `POST /api/uploads/application` | **없음** (+ 공개 POST 보호) | pdf, docx, ≤ 10MB |
| web | `POST /api/uploads/member` | 활성 회원 | 이미지(형식·용량 TBD) — 게시판·프로필 |
| admin | `POST /api/uploads/admin` | admin+ | 이미지 — 배너·강사 소개(jpg·png·webp, FHD 이하, 10MB 이하), 뉴스·인터뷰 본문 |

- MUST: 확장자와 MIME을 함께 검사하고, 저장 단계에서 R2 객체의 실제 크기·Content-Type을 다시 확인.
- 포트폴리오 다운로드는 관리자 API가 짧은 만료의 GET presigned URL을 발급(05번). 버킷 목록은 공개하지 않는다.
- 공개 이미지(게시판·CMS·프로필)는 커스텀 도메인 공개 URL로 제공 [제안]. `applications/`는 공개 URL로 접근되지 않게 한다 [제안].

## 삭제 헬퍼

`lib/storage`에 `deleteObject(key)`, `deleteObjects(keys)`. 실패는 throw하지 말고 결과를 반환해 호출 측이 상태를 기록(예: `portfolio.deleteError`).

## 완료 기준

- [ ] 비로그인으로 신청용 발급 가능, 회원용 발급은 401.
- [ ] 11MB 파일, exe 파일은 발급 단계에서 400.
- [ ] DB에 `temp/` 키가 저장되는 경로가 없다.
- [ ] 글 수정으로 빠진 이미지는 R2에서 지워진다.

## TBD

게시판·CMS 이미지 형식·용량·장수, 공개 URL 도메인.
