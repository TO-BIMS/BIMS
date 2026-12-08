---
paths:
  - "apps/*/src/proxy.ts"
---

# 03-proxy-access

이 경로의 파일을 다루기 전에 `docs/specs/03-proxy-access.md`와 `docs/specs/00-conventions.md`를 읽는다. 명세의 TBD 항목은 사람에게 묻는다.

- proxy는 1차 관문일 뿐, API에서 권한을 다시 확인한다.
- returnTo는 허용 호스트만.
- /api/*는 리다이렉트하지 않는다.
