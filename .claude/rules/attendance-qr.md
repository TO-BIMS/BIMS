---
paths:
  - "apps/qr/**"
  - "apps/admin/src/app/api/cohorts/**/qr/**"
  - "apps/admin/src/app/api/attendances/**"
  - "apps/admin/src/app/**/attendance/**"
---

# 08-attendance-qr

이 경로의 파일을 다루기 전에 `docs/specs/08-attendance-qr.md`와 `docs/specs/00-conventions.md`를 읽는다. 명세의 TBD 항목은 사람에게 묻는다.

- 시간 판단은 서버가 요청을 받은 시각으로만. 요청에 시각 값을 받지 않는다.
- QR은 기수마다 하나, 시간 제한 없이 상시 표시. 시간 구간별 QR·수동 QR은 만들지 않는다.
- 판정: 오늘(KST) 첫 스캔 = 시작 전 출석 / 이후 지각, 두 번째 스캔 = 종료 전 조퇴 / 이후 퇴실, 오늘 수업 없으면 거절.
- 관리자 출결 화면은 폴링으로 자동 갱신하고 새 기록을 강조한다.
- 서버 API는 qr·admin 모두 dev에 있다(#186). MSW를 새로 만들지 않는다.
