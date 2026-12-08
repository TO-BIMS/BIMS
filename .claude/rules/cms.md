---
paths:
  - "apps/admin/src/app/api/banners/**"
  - "apps/admin/src/app/api/cms-posts/**"
  - "apps/web/src/app/api/banners/**"
  - "apps/web/src/app/api/cms-posts/**"
---

# 09-cms

이 경로의 파일을 다루기 전에 `docs/specs/09-cms.md`와 `docs/specs/00-conventions.md`를 읽는다. 명세의 TBD 항목은 사람에게 묻는다.

- 배너 최대 8장.
- web은 PUBLISHED만 반환.
- HTML은 서버에서 sanitize.
