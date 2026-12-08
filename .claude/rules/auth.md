---
paths:
  - "packages/auth/**"
  - "apps/*/src/lib/auth.ts"
  - "apps/*/src/app/api/auth/**"
  - "apps/admin/src/app/api/admin-users/**"
---

# 02-auth-accounts

이 경로의 파일을 다루기 전에 `docs/specs/02-auth-accounts.md`와 `docs/specs/00-conventions.md`를 읽는다. 명세의 TBD 항목은 사람에게 묻는다.

- 회원 인스턴스(web·qr)와 관리자 인스턴스(admin)를 섞지 않는다.
- rateLimit storage는 database.
- 관리자 3회 실패 시 15분 차단.
