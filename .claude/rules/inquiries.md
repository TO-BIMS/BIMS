---
paths:
  - "apps/*/src/app/api/inquiries/**"
---

# 11-inquiries

이 경로의 파일을 다루기 전에 `docs/specs/11-inquiries.md`와 `docs/specs/00-conventions.md`를 읽는다. 명세의 TBD 항목은 사람에게 묻는다.

- 문의 유형은 APPLY, CURRICULUM, COST, ETC.
- 답변 메일은 1차("답변 보내기" → notify.inquiryReply).
- 서버 API는 web·admin 모두 dev에 있다(#181). MSW를 새로 만들지 않는다.
