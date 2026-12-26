---
paths:
  - "apps/web/src/app/api/invites/**"
  - "apps/web/src/app/**/invite/**"
  - "apps/admin/src/app/api/students/**/invite/**"
  - "apps/admin/src/app/api/students/**/unlink/**"
---

# 06-invite-linking

이 경로의 파일을 다루기 전에 `docs/specs/06-invite-linking.md`와 `docs/specs/00-conventions.md`를 읽는다. 명세의 TBD 항목은 사람에게 묻는다.

- GET은 코드를 소모하지 않는다. 연동은 POST에서만.
- 전화번호·성별은 연동 POST에서만 받고 회원 API에 노출하지 않는다.
- web 조회·연동 API는 dev에 있다(#185). MSW를 새로 만들지 않는다.
