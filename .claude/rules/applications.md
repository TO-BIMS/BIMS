---
paths:
  - "apps/*/src/app/api/applications/**"
  - "apps/web/src/app/**/apply/**"
---

# 05-applications

이 경로의 파일을 다루기 전에 `docs/specs/05-applications.md`와 `docs/specs/00-conventions.md`를 읽는다. 명세의 TBD 항목은 사람에게 묻는다.

- 신청 결과 조회 페이지는 만들지 않는다.
- 승인·불합격 직후 포트폴리오 R2 삭제, 신청 문서는 유지.
- 승인 시 notify.accepted 호출(합격 메일, 로컬 개발은 로그도).
- 서버 API는 web·admin 모두 dev에 있다(#184). MSW를 새로 만들지 않는다.
