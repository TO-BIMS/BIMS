# 01. 데이터 모델

> 출처: 콘텐츠 기획서 4~9장, 개발 가이드 11·13장. 모델은 `packages/db`에 Mongoose 모델 + Zod 스키마로 둔다.

모든 컬렉션은 `createdAt`, `updatedAt`(Mongoose timestamps)을 가진다. `_id`는 ObjectId. 시간은 UTC `Date`.

## 회원·관리자 (Better Auth)

Better Auth가 만드는 `user`, `session`, `account`, `verification`, `rateLimit` 컬렉션을 쓴다. 회원 인스턴스와 관리자 인스턴스는 **컬렉션 이름을 분리**한다(예: 관리자는 `admin_user`, `admin_session`, `admin_account`). 구체 방법은 Better Auth 설정 시 확인.

### 회원 user 추가 필드

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `email` | string | 아이디. 소문자 정규화. 탈퇴 시 `withdrawn+<userId>@deleted.local`로 바꿔 같은 이메일 재가입 허용 |
| `name` | string | **닉네임**(게시판 노출). Better Auth 기본 필드를 닉네임으로 사용. 2~12자, unique(대소문자 구분 없음), 탈퇴 시 `withdrawn-<userId>` |
| `image` | string? | 프로필 이미지 키 (`profile/<uuid>.webp`, 공개 버킷) |
| `status` | `'ACTIVE' \| 'BANNED'` | 기본 ACTIVE |
| `ban` | `{ reason, bannedBy, bannedAt, expiresAt? }`? | 차단 정보. 탈퇴 시 삭제(10번, 2026-12-16 PM 결정) |
| `withdrawnAt` | Date? | 탈퇴 시각. 탈퇴 시 로그인 불가 처리 |
| `consents` | `Consent[]` | 가입 동의 기록 (16번 명세) |
| `isDemo` | boolean | 기본 false. 공개 데모 회원 계정(`demo-student`, `member`)만 true. 비밀번호·이메일 변경·탈퇴 불가(02·10번). 값은 시드만 쓴다 |

### 관리자 admin_user 추가 필드

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `role` | `'super_admin' \| 'admin' \| 'manager'` | |
| `deletedAt` | Date? | super_admin이 계정을 지운 시각. 이름만 "<이름>(삭제됨)"으로 남긴다(02번 "관리자 계정 삭제", 2026-12-16 PM 결정) |
| `isDemo` | boolean | 데모 계정(3개). **역할과 관계없이** 비밀번호·이메일 변경, 역할 변경, 비활성화, 삭제 불가(02번). 초기화 때 원래 상태로 덮어쓴다. 값은 시드만 쓰고 `POST /api/admin-users`로 만든 계정은 항상 false |

### admin_login_failures

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `ip` | string | unique |
| `count` | number | 연속 실패 횟수 |
| `blockedUntil` | Date? | 차단 해제 시각 |
| `purgeAt` | Date | TTL 인덱스 (마지막 실패 + 1일) |

### email_daily_counts

메일 하루 발송 수(13번 `EMAIL_DAILY_LIMIT`). 서버리스라 메모리로 셀 수 없어 DB에 둔다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `date` | string | unique. KST 날짜 `'YYYY-MM-DD'` |
| `count` | number | 그날 발송을 시도한 수 |
| `expiresAt` | Date | TTL 인덱스. 날짜 + 7일 |

### email_verifications

이메일 인증번호(13번 "이메일 인증번호", 2026-12-28 PM 결정). 번호를 다시 받으면 같은 문서를 덮어쓴다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `key` | string | unique. `<용도>:<이메일>` (용도: `APPLICATION`, `INQUIRY`, `SIGN_UP`, `LINK`) |
| `codeHash` | string | 인증번호의 HMAC. 원래 번호는 저장하지 않는다 |
| `attempts` | number | 확인을 시도한 수. 5번까지 |
| `expiresAt` | Date | TTL 인덱스. 만든 뒤 10분 |

### public_form_rate_limits

공개 POST 횟수 제한 기록(00번 "공개 POST 보호"). QR 스캔 횟수 제한(회원당, 08번)도 같은 컬렉션을 쓴다(2026-12-14). 글·댓글 작성 제한(10번)과 인증번호 발송 제한(13번)도 같다(2026-12-28). Vercel 서버리스는 메모리 저장이 요청마다 사라지므로 DB에 둔다. 모델 `PublicFormRateLimit`.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `key` | string | unique. `<폼 이름>:<IP>` (폼 이름: `APPLICATION`, `APPLICATION_UPLOAD`, `INQUIRY`) 또는 `QR_SCAN:<userId>` |
| `count` | number | 현재 창의 요청 수 |
| `windowStart` | Date | 창 시작 시각(UTC) |
| `expiresAt` | Date | TTL 인덱스. 창이 끝나면 자동 삭제 |

### job_locks

예약 작업이 겹쳐 실행되지 않게 하는 잠금(17번 데모 초기화, 2026-12-18). 초기화·시드 대상이 아니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `name` | string | unique. 작업 이름(`'demo-reset'`) |
| `expiresAt` | Date | 이 시각이 지나면 다른 실행이 잠금을 가져갈 수 있다(시작 + 6분) |

## 과정·기수·일정

### courses

`code`(예: FE, unique), `name`, `slug`(관리자 입력, unique, `/^[a-z0-9-]+$/`, 수정 가능. 기수는 `courseId`로만 연결되므로 slug를 바꾸면 모든 기수 주소가 함께 바뀜. 이전 slug는 저장하지 않음), `templateKey`(Mongoose enum `'fe' | 'be' | 'ai'`, 여러 과정이 같은 템플릿을 써도 됨), `summary`, `thumbnailKey`(과정 썸네일, 필수. R2 `cms/courses/`, 메인 홈 과정 카드 이미지 (2026-12-20 PM 결정)), `order`, `isVisible`(비공개 처리). 기수가 있으면 삭제 불가.

### cohorts

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `courseId` | ObjectId | |
| `number` | number | 기수 번호 (16) |
| `name` | string | 표시명 (예: "FE 16기", 야간반이면 "FE 16기 야간") |
| `capacity` | number | 정원 |
| `recruitStartAt`, `recruitEndAt` | Date | 모집 기간 |
| `startDate`, `endDate` | Date | 교육 기간 |
| `status` | `'RECRUITING' \| 'IN_PROGRESS' \| 'ENDED'` | 운영 상태 (관리자가 변경). 수료일이 지나면 저장된 값과 상관없이 종료로 계산한다(04번, 2026-12-24) |
| `classTime` | `{ days: ('MON'|'TUE'|'WED'|'THU'|'FRI'|'SAT'|'SUN')[], start: 'HH:mm', end: 'HH:mm' }` | 상세 페이지 표시용 수업 시간 (KST). 출결 판정은 `schedules` 기준 |
| `instructors` | `{ name: string, imageKey: string, order: number }[]` | 강사진. 이미지는 R2 `cms/instructors/`. 이름·경력이 들어 있는 통이미지이고 대체 텍스트는 `{name} 강사님의 프로필 이미지`(2026-12-21 PM 결정) |
| `classManagerIds` | ObjectId[] | 담당 클래스 매니저(`admin_user`, role manager). 기본 빈 배열 (04번, 2026-12-15) |
| `adminIds` | ObjectId[] | 담당 관리자(`admin_user`, role admin). 기본 빈 배열 (04번, 2026-12-15) |
| `options.portfolio` | `'OFF' \| 'OPTIONAL' \| 'REQUIRED'` | 모집 옵션 |
| `options.essay` | `'OFF' \| 'OPTIONAL' \| 'REQUIRED'` | 모집 옵션 |
| `optionsLockedAt` | Date? | 첫 신청 시각. 이후 옵션 변경 불가 |

사용자 화면의 모집 표시(예정 / 모집 중 / 마감)는 저장하지 않고 **서버 시각과 모집 기간으로 계산**한다.

### schedules (캘린더)

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `cohortId` | ObjectId? | 기수 일정. 전체 일정이면 null. CLASS는 필수 |
| `type` | `'CLASS' \| 'SPECIAL' \| 'PROJECT' \| 'HOLIDAY' \| 'LEAVE'` | 수업 / 행사 / 프로젝트 / 휴무 / 관리자 연차·병가(2026-12-15). QR은 CLASS만 |
| `adminUserId` | ObjectId? | LEAVE의 대상 관리자. LEAVE만 필수 (2026-12-15) |
| `title` | string? | LEAVE는 저장하지 않는다. 다른 유형은 필수 (2026-12-21) |
| `startAt`, `endAt` | Date | 시작·종료 (UTC). CLASS는 같은 날, 그 밖은 여러 날 가능 |
| `recurrenceId` | ObjectId? | 반복 일정 묶음 (반복은 개별 문서로 펼쳐 저장) |
| `canceledAt` | Date? | 휴강 처리. 공휴일의 자동 수업 일정은 만들 때부터 값이 있다(04번 "공휴일", 2026-12-16) |
| `source` | `'AUTO' \| 'MANUAL'` | `AUTO`: 기수 수업 시간으로 자동 생성한 CLASS 일정(04번). 수업 시간이 바뀌면 오늘 이후의 `AUTO`만 다시 만든다. 캘린더에서 직접 만든 일정은 `MANUAL`. 기본 `MANUAL` |

모집·교육·팀 프로젝트 기간의 시작일과 종료일, 공휴일 안내는 여기에 저장하지 않고 조회할 때 만든다(04번).

## 신청·수강생·초대

### applications

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `cohortId` | ObjectId | |
| `name` | string | |
| `email` | string | 소문자 정규화. `(cohortId, email)` unique |
| `portfolio` | `{ key, fileName, size, mime, deletedAt?, deleteError? }`? | R2 `applications/` |
| `essay` | string? | ≤ 1000자 |
| `status` | `'SUBMITTED' \| 'REVIEWING' \| 'ACCEPTED' \| 'CONFIRMED' \| 'REJECTED' \| 'CANCELED'` | 접수 / 검토 중(2026-12-15) / 확정 대기 / 수강 확정 / 불합격 / 합격 취소 (2026-12-26 PM 결정) |
| `reviewedBy`, `reviewedAt` | ObjectId?, Date? | 검토를 시작한 관리자와 시각 (05번). 검토 없이 바로 결정하면 비어 있음 |
| `decidedBy`, `decidedAt` | ObjectId?, Date? | |
| `confirmedAt` | Date? | 학생이 수강을 확정한 시각 (2026-12-26) |
| `studentId` | ObjectId? | 수강 확정 때 생성된 수강생 (2026-12-26) |
| `cancel` | `{ type: 'DECLINED' \| 'NO_RESPONSE', memo?, canceledBy, canceledAt }`? | 합격 취소 기록. 본인 거절 / 연락 없음 (2026-12-26) |
| `consent` | `Consent` | 신청 동의 |

삭제하지 않는다(통계용).

### students

**수강을 확정한 사람만 문서가 있다.** 승인할 때가 아니라 학생이 초대 링크에서 "수강 확정하기"를 누를 때 만든다. 그래서 수강생을 조회하거나 세는 코드는 확정 대기자를 따로 뺄 필요가 없다 (2026-12-26 PM 결정).

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `cohortId` | ObjectId | |
| `applicationId` | ObjectId | |
| `name`, `email` | string | 신청서 값 |
| `phone` | string? | 수강 확정 시 입력. 수강생 API에 노출 금지 |
| `gender` | `'MALE' \| 'FEMALE'`? | 수강 확정 시 입력(남 / 여). 관리자 수정 가능(경고 확인 후) |
| `userId` | ObjectId? | 연결된 회원. 계정 연결을 해제했거나 회원이 탈퇴하면 null이고 수강생 상태는 그대로다 |
| `linkedAt` | Date? | |
| `status` | `'ENROLLED' \| 'ON_LEAVE' \| 'COMPLETED' \| 'DROPPED'` | 재적, 휴학, 수료, DROP |
| `drop` | `{ type: 'PRE_START' \| 'DROP_OUT', reason, droppedBy, droppedAt, restoredBy?, restoredAt? }`? | 복귀해도 지우지 않고 `restored*`를 채운다(07번) |
| `statusHistory` | `{ from, to, by, at, reason? }[]` | |
| `infoHistory` | `{ field: 'name' \| 'email' \| 'phone' \| 'gender', from, to, by, at }[]` | 관리자가 수강생 정보를 고친 기록(07번). `from`·`to`는 바뀌기 전·후 값(없으면 null) |
| `memos` | `{ _id, content, by, at }[]` | 관리자 메모(특이사항, 07번, 2026-12-16 PM 결정). 관리자에게만 보인다 |
| `linkConsent` | `Consent`? | 수강 확정 시 개인정보 동의 |

기수 뱃지와 QR 출결은 `userId`가 있고 `status != 'DROPPED'`인 수강생에게만 준다.

### invite_codes

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `code` | string | unique, 추측 불가한 임의 문자열(예: 24자 이상 base62) |
| `applicationId`, `cohortId` | ObjectId | 코드는 신청에 붙는다. 계정을 다시 연결할 때 만드는 코드도 그 수강생의 `applicationId`를 쓴다 (2026-12-26) |
| `expiresAt` | Date | 발급 + 30일 |
| `usedAt`, `usedBy` | Date?, ObjectId? | |
| `revokedAt` | Date? | 재발급·합격 취소·DROP 시. 연결 해제는 코드를 바꾸지 않는다(이미 사용된 코드라 계속 "사용됨", 2026-12-16 PM 결정) |
| `emailFailedAt` | Date? | 승인·재발송의 초대 메일이 가지 않은 시각(`EmailResult`가 `SENT`가 아닐 때). 있으면 60초 재발송 제한을 적용하지 않는다. 코드는 그대로 유효하다 (2026-12-26 PM 결정) |

TTL로 지우지 않는다(관리자 화면에 "만료" 상태를 보여야 함). 상태는 계산: 사용됨 > 무효 > 만료 > 유효.

## 출결

### cohort_qr

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `cohortId` | ObjectId | unique. 기수마다 1개 |
| `token` | string | unique, 추측 불가. 시간 제한 없음 |
| `rotatedAt`, `rotatedBy` | Date?, ObjectId? | 재발급 기록 (제안 기능용, 1차는 비워 둠) |

### attendances

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `scheduleId`, `cohortId`, `studentId` | ObjectId | `(scheduleId, studentId)` unique |
| `checkInAt` | Date? | 입실 스캔 서버 시각 |
| `entryResult` | `'PRESENT' \| 'LATE'`? | |
| `checkOutAt` | Date? | 퇴실·조퇴 스캔 서버 시각 |
| `exitResult` | `'CHECKED_OUT' \| 'EARLY_LEAVE'`? | |
| `finalStatus` | `'PRESENT' \| 'LATE' \| 'EARLY_LEAVE' \| 'ABSENT' \| 'EXCUSED' \| 'UNCONFIRMED'` | 아래 계산 규칙 |
| `source` | `'QR' \| 'ADMIN' \| 'EXTERNAL'` | 마지막 변경 출처 |
| `history` | `{ field, from, to, by, at, reason? }[]` | 관리자 수정 이력 |

삭제하지 않는다. 계산 규칙은 08번 명세. 저장된 `finalStatus`는 스캔 시점 결과 또는 관리자 확정값이고, 응답·집계는 항상 `computeFinalStatus`로 다시 계산한다(08번).

## 과제·팀 프로젝트 (2026-12-15 PM 결정, 19번)

### assignments

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `cohortId` | ObjectId | |
| `round` | number | 차수(1차~n차). `(cohortId, round)` unique |
| `title`, `description` | string | |
| `dueAt` | Date | 마감 |

### assignment_submissions

문서가 있으면 제출, 없으면 미제출이다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `assignmentId`, `cohortId`, `studentId` | ObjectId | `(assignmentId, studentId)` unique |
| `submittedAt` | Date | |
| `source` | `'ADMIN' \| 'STUDENT'` | 1차는 관리자 체크(`ADMIN`)만. `STUDENT`는 2차 수강생 제출용 |
| `checkedBy` | ObjectId? | 체크한 관리자 |
| `file` | `{ key, fileName, size, mime }`? | R2 비공개 버킷 `assignments/`. 1차에는 시드에만 있음 |

### team_projects

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `cohortId` | ObjectId | |
| `round` | number | 차수. `(cohortId, round)` unique |
| `title` | string | |
| `startDate`, `endDate` | Date | 프로젝트 기간 (날짜만, 00번 "시간") |
| `teams` | `Team[]` | 아래. 팀마다 `_id`를 가진다 |

`Team`: `number`, `name?`(명칭·별명), `projectName?`, `topic?`, `repoUrl?`, `siteUrl?`, `progress`(0~100, 기본 0), `memo?`, `members: { studentId, role }[]`.

## CMS

### banners

`imageKey`(정식 `cms/` 키, 공개 버킷. 메인 배너 PC 배경 이미지, 2026-12-22), `mobileImageKey?`(모바일 배경 이미지, 같은 규칙. 등록할 때 필수이고 없는 옛 문서만 PC 이미지를 쓴다, 2026-12-23 PM 결정), `textColor`(`DARK`·`LIGHT`, 기본 `DARK`, 2026-12-23 PM 결정), `alt`, `subtitle`·`title`·`description`(배너 문구, 모두 필수, 2026-12-16), `linkUrl?`, `order`(0부터), `isActive`. 최대 8개(활성 여부와 무관하게 전체 8개).

### cms_posts

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `type` | `'NEWS' \| 'INTERVIEW'` | 뉴스, 수강생 인터뷰(후기) |
| `title` | string | |
| `cohortId` | ObjectId? | 인터뷰 주인공의 기수. **INTERVIEW는 필수, NEWS는 없음**(카드의 기수 뱃지, 09번, 2026-12-15) |
| `contentHtml` | string | sanitize된 HTML |
| `thumbnailKey` | string? | 썸네일 이미지 키 (`cms/`, 공개 버킷) |
| `imageKeys` | string[] | 본문 이미지 키 (`cms/`, 글당 5개 이하). 글 삭제·수정으로 빠진 이미지를 R2에서 지울 때 쓴다 |
| `status` | `'DRAFT' \| 'PUBLISHED' \| 'HIDDEN'` | |
| `publishedAt` | Date? | 처음 게시한 시각 (정렬 기준) |
| `hiddenAt` | Date? | 비공개로 바꾼 시각. HIDDEN일 때만 있고 다시 게시하면 지운다 (2026-12-21 PM 결정) |
| `authorId` | ObjectId | 관리자 |

## 커뮤니티

### board_posts / board_comments

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `authorId` | ObjectId? | 탈퇴 시 null |
| `authorWithdrawn` | boolean | 탈퇴 시 true → "탈퇴한 사용자" 표시 |
| `title`, `contentHtml` (글만) | string | sanitize한 HTML |
| `imageKeys` (글만) | string[] | 본문 이미지 (`board/`) |
| `content` (댓글만) | string | **평문** 1~500자. HTML·이미지 없음(2026-12-11 확정) |
| `postId` (댓글만) | ObjectId | |
| `hiddenAt`, `hiddenBy` | Date?, ObjectId? | 관리자 숨김 |
| `deletedAt` | Date? | 삭제(soft) |

작성자 닉네임과 기수 뱃지는 저장하지 않고 조회 시 `user`와 `students`에서 계산한다(뱃지 부여 대상은 10번 "기수 뱃지": 수강생만, 차단 중·탈퇴는 제외).

### board_reports (2026-12-16 PM 결정)

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `targetType` | `'POST' \| 'COMMENT'` | |
| `targetId` | ObjectId | 신고한 글 또는 댓글 |
| `postId` | ObjectId | 글 신고면 `targetId`와 같음, 댓글 신고면 그 댓글이 달린 글 |
| `reporterId` | ObjectId? | 신고한 회원. 탈퇴 시 null |
| `reason` | string | 평문 1~300자 |
| `status` | `'PENDING' \| 'APPROVED' \| 'REJECTED'` | 기본 `PENDING` |
| `handledBy`, `handledAt` | ObjectId?, Date? | 처리한 관리자와 시각 |

처리 규칙은 10번 "신고".

## 문의

### inquiries

`name`, `email`, `type`(`'APPLY' | 'CURRICULUM' | 'COST' | 'ETC'`), `courseId?`, `content`, `status`(`'OPEN' | 'IN_PROGRESS' | 'ANSWERED'`), `consent`, `statusHistory { from, to, by, at }[]`(관리자가 상태를 바꿀 때만 추가. 접수 때는 빈 배열이고 네 값 모두 필수, 2026-12-16). `reply { body, sentBy, sentAt }`?(답변 메일 발송 후).

## 기타

### audit_logs (2026-12-15 PM 결정, 20번)

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `actorId` | ObjectId | 작업한 관리자 |
| `actorName`, `actorRole` | string, AdminRole | 기록 시점 값 |
| `action` | `AUDIT_ACTIONS` | 20번 표의 값 |
| `targetId` | ObjectId? | 대상 문서 |
| `summary` | string | 화면에 보이는 한 문장. 이메일·전화번호 금지 |

수정·삭제하지 않는다.

### operation_settings (2026-12-15 PM 결정, 20번)

문서 하나(`key: 'default'`, unique). `attendanceRateMin`, `consecutiveAbsenceAlert`, `lateCountAlert`(number), `updatedBy`(ObjectId?). 없으면 `DEFAULT_OPERATION_SETTINGS`. 역할별 권한 `rolePermissions`(`{ admin: string[], manager: string[] }`, 선택)도 이 문서에 둔다. 값이 없으면 `DEFAULT_ROLE_PERMISSIONS`이며, 빈 배열로 읽히지 않게 한다(21번, 2026-12-22 PM 결정).

### report_exports

`type`(`'MONTHLY_ATTENDANCE' | 'ATTENDANCE_RATE' | 'DROPOUTS' | 'ROSTER'`, 14번 보고서 4종), `cohortId`, `format`(`'PDF' | 'DOCX' | 'XLSX'`), `periodFrom`, `periodTo`, `exportedBy`, `exportedAt`.

### Consent (임베디드)

`{ kind: 'TERMS' | 'PRIVACY' | 'AGE_14' | 'APPLICATION' | 'LINK' | 'INQUIRY', version: string, agreedAt: Date }`

## 인덱스 요약

- `applications (cohortId, email)` unique
- `students (cohortId)`, `students (userId)`
- `invite_codes (code)` unique
- `cohort_qr (cohortId)` unique, `(token)` unique
- `attendances (scheduleId, studentId)` unique
- `admin_login_failures (ip)` unique, `purgeAt` TTL
- `public_form_rate_limits (key)` unique, `expiresAt` TTL
- `email_daily_counts (date)` unique, `expiresAt` TTL
- `email_verifications (key)` unique, `expiresAt` TTL
- `job_locks (name)` unique
- `user (name)` unique, collation `{ locale: 'en', strength: 2 }`(대소문자 구분 없음). Better Auth 컬렉션이라 Mongoose `syncIndexes`가 만들지 않는다. development는 `pnpm seed`가 만들고, production은 PM이 Atlas에서 한 번 직접 만든다(2026-12-13 확정). 데모 초기화(17번)도 없으면 만든다(#205). 직접 만들 때는 이름을 기본값 `name_1`로 두고 unique·collation을 위와 똑같이 맞춘다. 다르면 초기화가 같은 인덱스를 만들다 실패한다. 만들기 전에 대소문자만 다른 닉네임 중복이 없는지 확인한다.
- `schedules (cohortId, startAt)`
- `assignments (cohortId, round)` unique, `assignment_submissions (assignmentId, studentId)` unique
- `team_projects (cohortId, round)` unique
- `audit_logs (createdAt)` 내림차순
- `operation_settings (key)` unique
- `courses (code)` unique, `courses (slug)` unique
- `cohorts (courseId, number)` unique (2026-12-17, #68. `courseId`만으로 찾는 조회도 이 인덱스를 쓴다)
- `board_comments (postId)`
- `board_reports (targetType, targetId, reporterId)` unique, `reporterId`가 ObjectId인 문서만(partial. 탈퇴로 null이 된 신고끼리 부딪히지 않게)
- `board_reports (status, createdAt)`
