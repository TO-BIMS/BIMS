---
paths:
  - "apps/admin/src/app/api/reports/**"
  - "apps/admin/src/lib/server/reports/**"
  - "apps/admin/src/lib/schema/reports/**"
---

# 14-reports

이 경로의 파일을 다루기 전에 `docs/specs/14-reports.md`와 `docs/specs/00-conventions.md`를 읽는다. 명세의 TBD 항목은 사람에게 묻는다.

- 데이터 생성과 렌더링 분리.
- PDF 한글 폰트 임베드.
- 출석률은 `calcAttendanceRate`, 기준 미달은 `getRiskReasons`(`apps/admin/src/lib/utils/attendance/`)를 쓴다. 새로 만들지 않는다.
- 서버 API는 dev에 있다(#196). MSW를 새로 만들지 않는다.
