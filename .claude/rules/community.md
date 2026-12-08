---
paths:
  - "apps/*/src/app/api/board/**"
  - "apps/web/src/app/api/me/**"
  - "apps/admin/src/app/api/members/**"
  - "apps/web/src/app/**/board/**"
  - "apps/web/src/app/**/mypage/**"
---

# 10-community-mypage

이 경로의 파일을 다루기 전에 `docs/specs/10-community-mypage.md`와 `docs/specs/00-conventions.md`를 읽는다. 명세의 TBD 항목은 사람에게 묻는다.

- 탈퇴 시 글·댓글은 남기고 '탈퇴한 사용자'로 표시, 이미지는 삭제.
- /api/me에 전화번호·성별을 넣지 않는다.
- 밴 회원은 쓰기만 403.
