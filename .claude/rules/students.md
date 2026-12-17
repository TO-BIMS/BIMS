---
paths:
  - "apps/admin/src/app/api/students/**"
  - "apps/admin/src/app/**/students/**"
---

# 07-students

이 경로의 파일을 다루기 전에 `docs/specs/07-students.md`와 `docs/specs/00-conventions.md`를 읽는다. 명세의 TBD 항목은 사람에게 묻는다.

- DROP은 삭제가 아니라 상태 변경 + 코드 무효화.
- 수강생 정보 수정은 관리자만.
- 서버 API는 dev에 있다(#191, #192). MSW를 새로 만들지 않는다.
