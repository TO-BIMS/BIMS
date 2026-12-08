---
paths:
  - "apps/*/src/lib/email/**"
---

# 13-notifications-email

이 경로의 파일을 다루기 전에 `docs/specs/13-notifications-email.md`와 `docs/specs/00-conventions.md`를 읽는다. 명세의 TBD 항목은 사람에게 묻는다.

- 메일 4종은 1차. Production은 실제 발송, 로그 없음.
- 로컬 개발 모드에서만 초대 링크를 console.info로 출력(이 파일에서만 eslint 예외, NODE_ENV === 'development' 가드).
- 템플릿은 콘텐츠 기획서 7.4 문구 그대로.
