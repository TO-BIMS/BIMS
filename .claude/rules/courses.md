---
paths:
  - "apps/*/src/app/api/courses/**"
  - "apps/*/src/app/api/cohorts/**"
  - "apps/*/src/app/api/schedules/**"
  - "apps/web/src/components/pages/course-templates/**"
  - "apps/web/src/app/**/courses/**"
---

# 04-courses-cohorts-schedule

이 경로의 파일을 다루기 전에 `docs/specs/04-courses-cohorts-schedule.md`와 `docs/specs/00-conventions.md`를 읽는다. 명세의 TBD 항목은 사람에게 묻는다.

- 모집 표시는 서버 시각으로 계산한다.
- 첫 신청 후 모집 옵션은 잠긴다.
- 상세 페이지는 기수 단위. course.templateKey에 맞는 과정 템플릿에 기수 데이터를 바인딩한다(구역 순서는 04번 "과정별 템플릿").
- 과정 주소(slug)는 관리자가 입력한다(소문자·숫자·하이픈, unique, 수정 가능). 기수에 slug를 복사해 저장하지 말 것(URL은 course.slug + cohort.number로 조합), 이전 slug 리다이렉트는 만들지 않는다. templateKey는 고정 선택 상자(FE/BE/AI)로 고르고 스키마 enum으로 검증한다. 템플릿 목록 API나 공유 패키지 상수는 만들지 않는다.
- 기수가 있는 과정은 삭제 불가, 비공개 처리만.
- 서버 API(과정·기수·일정)는 web·admin 모두 dev에 있다(#182, #183). MSW를 새로 만들지 않는다.
