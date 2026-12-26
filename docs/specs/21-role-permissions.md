# 21. 역할별 권한 설정

> 출처: 콘텐츠 기획서 4.3 (2026-12-22 PM 결정). 화면: ADM-21 관리자 계정 관리(`/admins`)의 "역할별 권한" 영역. 데이터: 01번 `operation_settings.rolePermissions`.
> 고객사마다 역할의 권한이 다르므로 super_admin이 화면에서 바꾼다. 우리 데모가 제안하는 권한은 **기본값**이다.

## 범위

- 1차: admin·manager 역할마다 권한 13개를 체크박스로 켜고 끔, 기본값으로 되돌리기
- 만들지 않음: 계정마다 다른 권한, 새 역할 만들기, 기수마다 다른 권한

## 규칙

- 권한은 계정이 아니라 **역할**에 붙는다. 같은 역할의 계정은 권한이 모두 같다.
- **super_admin은 항상 모든 권한**을 가지며 바꿀 수 없다. 관리자 계정, 역할별 권한, 감사 로그, 운영 설정은 super_admin 전용으로 고정하고 권한 목록에 넣지 않는다. 다른 역할이 자기 권한을 올리는 것을 막기 위해서다.
- 대시보드, 과정 목록·기수 목록·기수 상세·캘린더 **조회**는 모든 역할에 항상 열려 있다. 다른 화면의 필터가 쓰고, 대시보드는 권한이 없을 때 보내는 곳이다.
- `STUDENTS_EDIT`는 `STUDENTS_VIEW`가 있어야 켤 수 있다. 화면에서 "수정"을 켜면 "보기"도 켜지고, "보기"를 끄면 "수정"도 꺼진다.
- 저장하면 다음 요청부터 바로 적용된다. 요청마다 저장된 값을 새로 읽는다. 한 요청 안에서 여러 번 확인할 때만 React `cache`로 한 번 읽은 값을 함께 쓰고, 요청 사이에는 캐시하지 않는다(2026-12-25).
- 저장된 값이 없으면 기본값 `DEFAULT_ROLE_PERMISSIONS`를 쓴다. 저장된 빈 배열은 "권한 없음"이므로 값이 없는 것과 구분한다.
- 24시간 초기화 때 기본값으로 돌아간다(17번). 데모 super_admin은 공개 계정이라 방문자도 권한을 바꿀 수 있다.

## 권한 목록

`ADMIN_PERMISSIONS`, `DEFAULT_ROLE_PERMISSIONS`는 `@repo/db/constants`에 둔다.

| 값 | 화면 이름 | admin 기본 | manager 기본 | 여는 화면 |
| --- | --- | :---: | :---: | --- |
| `CMS` | CMS 콘텐츠 관리 (배너, 뉴스 · 인터뷰) | O | | ADM-13, 14, 15 |
| `BOARD` | 게시판 관리 | O | O | ADM-16 |
| `MEMBERS` | 회원 관리 | O | O | ADM-17 |
| `COURSES` | 과정 관리 | O | | ADM-04 |
| `COHORTS_EDIT` | 기수 등록 · 수정 | O | | ADM-05의 등록·수정. 조기 종료와 종료된 기수의 수정은 super_admin만(04번, 2026-12-24) |
| `ASSIGNMENTS` | 과제 · 팀 프로젝트 기록 | O | | ADM-22의 등록·수정·삭제 |
| `SCHEDULES_EDIT` | 일정 등록 · 수정 · 삭제 | O | | ADM-06의 등록·수정·삭제 |
| `APPLICATIONS` | 신청 관리 (조회, 합격, 불합격, 합격 취소) | O | | ADM-07, 08 |
| `STUDENTS_VIEW` | 수강생 정보 보기 (목록, 상세, 연락처) | O | | ADM-09, 10 |
| `STUDENTS_EDIT` | 수강생 정보 수정 (정보, 하차, 메모) | O | | ADM-10의 수정 |
| `ATTENDANCE` | 출결 관리 (현황, 미확인 확정) | O | O | ADM-11, 12 |
| `REPORTS` | 보고서 출력 | O | | ADM-19, 20 |
| `INQUIRIES` | 문의 관리 | O | O | ADM-18 |

**다른 명세의 `admin+`, "manager는 …"은 이 기본값을 적은 것이다.** 실제 판정은 아래 표의 권한으로 한다.

## API별 권한

| 권한 | API |
| --- | --- |
| (모든 관리자) | `GET /api/admin-users/me`, `GET /api/courses`, `GET /api/cohorts`, `GET /api/cohorts/[id]`와 그 아래 GET 전부, 과제 제출 GET(`/api/assignments/[id]/submissions`와 파일), `GET /api/schedules`, `GET /api/dashboard/today`·`pending`·`cohorts`·`week` |
| super_admin만 | `/api/admin-users`(`me`·`options` 제외), `/api/role-permissions`, `/api/audit-logs`, `/api/settings`, `GET /api/dashboard/system` |
| `CMS` | `/api/banners`, `/api/cms-posts` 전부 |
| `BOARD` | `/api/board` 전부 |
| `MEMBERS` | `/api/members` 전부 |
| `COURSES` | `/api/courses`의 POST·PATCH·DELETE |
| `COHORTS_EDIT` | `/api/cohorts`의 POST·PATCH |
| `ASSIGNMENTS` | 과제·제출 체크·팀 프로젝트·팀의 POST·PUT·PATCH·DELETE |
| `SCHEDULES_EDIT` | `/api/schedules`의 POST·PATCH·DELETE |
| `COHORTS_EDIT` 또는 `SCHEDULES_EDIT` | `GET /api/admin-users/options`(담당자 선택, 연차·병가 관리자 선택) |
| `APPLICATIONS` | `/api/applications` 전부 |
| `STUDENTS_VIEW` | `GET /api/students`, `GET /api/students/[id]`, `GET /api/students/[id]/attendance`, `GET /api/dashboard/students` |
| `STUDENTS_EDIT` | `/api/students`의 POST·PATCH·DELETE 전부 |
| `ATTENDANCE` | `/api/attendances` 전부 |
| `REPORTS` | `/api/reports` 전부 |
| `INQUIRIES` | `/api/inquiries` 전부 |

- `POST /api/uploads/admin`은 `purpose`로 나눈다: `BANNER`·`CMS_BODY`·`CMS_THUMBNAIL`은 `CMS`, `COURSE_THUMBNAIL`은 `COURSES`, `INSTRUCTOR`는 `COHORTS_EDIT`.
- 응답에서 값을 빼는 곳도 역할이 아니라 `APPLICATIONS` 권한으로 정한다: 기수 목록 `applicationCount`(04번), 대시보드 처리 대기의 `submitted`·`reviewing`과 모집 중 카드(15번), 기수 상세 `recruitment`(19번).
- 권한이 없으면 지금처럼 403 `FORBIDDEN` "권한이 없습니다."
- `requireAdmin(headers, access?)`의 `access`는 권한 하나, 권한 여러 개(하나라도 있으면 통과), `'super_admin'` 중 하나다. 생략하면 모든 관리자다.

## 화면

- 권한이 없는 화면에 주소로 들어오면 `page.tsx`에서 대시보드로 보내고, 왼쪽 메뉴와 버튼은 보여 주지 않는다(03번). 모두 이 권한으로 판단한다.
- **권한 작업은 BE와 FE 모두 PM(HopeFullee)이 한다 (2026-12-22 PM 결정).** 다른 팀원은 담당 화면의 UI·UX만 만들고, 권한에 따른 이동(`redirect`)·메뉴·버튼 숨김은 넣지 않는다. PM이 화면이 병합된 뒤 넣는다.
- 클라이언트 컴포넌트는 `AdminMe.permissions`를 쓴다. 역할 이름(`role === 'manager'`)으로 화면을 나누지 않는다.
- 대시보드 처리 대기의 미확인 출결·미처리 문의·게시판 신고 줄은 각각 `ATTENDANCE`·`INQUIRIES`·`BOARD`가 없으면 화면에서 그리지 않는다. 건수뿐이라 응답은 바꾸지 않는다. 보일 줄이 하나도 없으면 "볼 수 있는 항목이 없습니다."를 보여 준다(2026-12-23 PM 결정).
- 캘린더(ADM-06)는 `SCHEDULES_EDIT`가 없으면 등록 버튼을 숨기고 일정을 읽기 전용 모달로 연다. 안내 문구는 "조회만 가능합니다"로, 역할 이름을 넣지 않는다(2026-12-23 PM 결정).

**"역할별 권한" 영역 (ADM-21)**

- 관리자 목록 아래에 둔다. 표의 행은 권한 13개(위 순서), 열은 super_admin / admin / manager다. super_admin 열은 모두 체크된 채 비활성이다.
- 제목 "역할별 권한", 안내 "저장하면 해당 역할의 모든 계정에 바로 적용됩니다."
- 버튼: 오른쪽 아래에 "저장"(바뀐 것이 없으면 비활성), "기본값으로 되돌리기"(체크만 기본값으로 바꾸고, 저장해야 적용된다) 순서로 둔다(2026-12-24 PM 결정).
- 저장하면 영역 안 위쪽에 안내 상자로 "역할별 권한을 저장했습니다."를 보여 준다(2026-12-24 PM 결정).

## API 스키마

00번 "스키마 표기법". `apps/admin/src/lib/schema/role-permissions/`.

```ts
type AdminPermission = (typeof ADMIN_PERMISSIONS)[number]

type RolePermissions = { admin: AdminPermission[]; manager: AdminPermission[] }
type UpdateRolePermissionsRequest = RolePermissions  // 전체 교체
```

| 엔드포인트 | 권한 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- | --- |
| `GET /api/role-permissions` | super_admin | | `RolePermissions` | 403 |
| `PUT /api/role-permissions` | super_admin | `UpdateRolePermissionsRequest` | `RolePermissions` | 400(없는 권한 값, `STUDENTS_VIEW` 없이 `STUDENTS_EDIT`: "수강생 정보 수정은 보기 권한이 있어야 합니다."), 403 |

- `AdminMe`(02번)에 `permissions: AdminPermission[]`를 더한다. super_admin은 13개 전부다.
- 저장하면 감사 로그 `SETTINGS`에 "역할별 권한 변경"을 남긴다(20번).
- 운영 설정 저장(`PUT /api/settings`)과 권한 저장은 서로의 값을 지우지 않는다. 문서가 없을 때 권한을 먼저 저장해도 위험 신호 기준은 기본값이어야 한다.

## FE 구현 기준 (MUST)

00번 "FE 구현 기준"을 따른다.

## 완료 기준

- [ ] 저장한 적이 없으면 admin은 13개, manager는 `BOARD`·`MEMBERS`·`ATTENDANCE`·`INQUIRIES` 4개다.
- [ ] manager에 `STUDENTS_VIEW`를 켜면 다시 로그인하지 않아도 수강생 상세가 열리고, 하차·메모 추가는 403이다.
- [ ] manager의 `ATTENDANCE`를 끄면 출결 API가 403이고, `/attendance`로 들어가면 대시보드로 가며, 메뉴의 "출결" 묶음이 사라진다.
- [ ] 모든 권한을 끈 역할도 대시보드에 들어갈 수 있고 이동이 반복되지 않는다.
- [ ] admin·manager가 `/api/role-permissions`를 부르면 403.
- [ ] 데모 초기화 뒤 기본값으로 돌아간다.

## TBD

없음(2026-12-22).
