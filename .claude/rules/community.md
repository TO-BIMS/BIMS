---
paths:
  - "apps/*/src/app/api/board/**"
  - "apps/web/src/app/api/me/**"
  - "apps/admin/src/app/api/members/**"
  - "apps/web/src/app/**/board/**"
  - "apps/web/src/app/**/mypage/**"
  - "apps/web/src/components/pages/board/**"
  - "apps/web/src/mocks/handlers/board.ts"
  - "apps/admin/src/app/**/board/**"
---

# 10-community-mypage

이 경로의 파일을 다루기 전에 `docs/specs/10-community-mypage.md`와 `docs/specs/00-conventions.md`를 읽는다. 명세의 TBD 항목은 사람에게 묻는다.

- 탈퇴 시 글·댓글은 남기고 '탈퇴한 사용자'로 표시, 이미지는 삭제.
- /api/me에 전화번호·성별을 넣지 않는다.
- 밴 회원은 쓰기만 403.
- 글·댓글 신고는 1차 기능이다(2026-12-16). 명세 10번 "신고" 절과 API 스키마 `BoardReportRequest`·`AdminBoardReport`를 따른다. 화면: WEB-08 신고 버튼·모달(#165), ADM-16 댓글·신고 탭(#40). 서버 API는 승인·반려까지 모두 dev에 있다(#167, #177). MSW를 새로 만들지 않는다.
- 신고 버튼은 남의 글·댓글에만 둔다. 사유 1~300자, 오류 문구는 명세 그대로 쓴다.
