// 01번 데이터 모델의 상태값. Mongoose `enum:`과 Zod `z.enum()`이 같은 배열을 쓴다.

export const ADMIN_ROLES = ['super_admin', 'admin', 'manager'] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

/** 역할별로 켜고 끄는 권한. 화면 표의 순서와 같다 (21번) */
export const ADMIN_PERMISSIONS = [
  'CMS',
  'BOARD',
  'MEMBERS',
  'COURSES',
  'COHORTS_EDIT',
  'ASSIGNMENTS',
  'SCHEDULES_EDIT',
  'APPLICATIONS',
  'STUDENTS_VIEW',
  'STUDENTS_EDIT',
  'ATTENDANCE',
  'REPORTS',
  'INQUIRIES',
] as const;
export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

/** 저장한 적이 없을 때의 권한. super_admin은 항상 전부라 넣지 않는다 (21번) */
export const DEFAULT_ROLE_PERMISSIONS: { admin: AdminPermission[]; manager: AdminPermission[] } = {
  admin: [...ADMIN_PERMISSIONS],
  manager: ['BOARD', 'MEMBERS', 'ATTENDANCE', 'INQUIRIES'],
};

export const MEMBER_STATUSES = ['ACTIVE', 'BANNED'] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];

/** 게시판 신고 (10번 "신고", 2026-12-16 PM 결정) */
export const BOARD_REPORT_TARGET_TYPES = ['POST', 'COMMENT'] as const;
export type BoardReportTargetType = (typeof BOARD_REPORT_TARGET_TYPES)[number];

export const BOARD_REPORT_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const;
export type BoardReportStatus = (typeof BOARD_REPORT_STATUSES)[number];

export const CONSENT_KINDS = [
  'TERMS',
  'PRIVACY',
  'AGE_14',
  'APPLICATION',
  'LINK',
  'INQUIRY',
] as const;
export type ConsentKind = (typeof CONSENT_KINDS)[number];

export const COURSE_TEMPLATE_KEYS = ['fe', 'be', 'ai'] as const;
export type CourseTemplateKey = (typeof COURSE_TEMPLATE_KEYS)[number];

export const COHORT_STATUSES = ['RECRUITING', 'IN_PROGRESS', 'ENDED'] as const;
export type CohortStatus = (typeof COHORT_STATUSES)[number];

export const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const RECRUIT_OPTIONS = ['OFF', 'OPTIONAL', 'REQUIRED'] as const;
export type RecruitOption = (typeof RECRUIT_OPTIONS)[number];

/** 수업 / 행사 / 프로젝트 / 휴무 / 관리자 연차·병가 (04번) */
export const SCHEDULE_TYPES = ['CLASS', 'SPECIAL', 'PROJECT', 'HOLIDAY', 'LEAVE'] as const;
export type ScheduleType = (typeof SCHEDULE_TYPES)[number];

/** AUTO: 기수 수업 시간으로 자동 생성한 CLASS 일정(04번), MANUAL: 캘린더에서 직접 만든 일정 */
export const SCHEDULE_SOURCES = ['AUTO', 'MANUAL'] as const;
export type ScheduleSource = (typeof SCHEDULE_SOURCES)[number];

/** ACCEPTED = 확정 대기, CONFIRMED = 수강 확정, CANCELED = 합격 취소 (05번, 2026-12-26) */
export const APPLICATION_STATUSES = [
  'SUBMITTED',
  'REVIEWING',
  'ACCEPTED',
  'CONFIRMED',
  'REJECTED',
  'CANCELED',
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

/** 합격 취소 구분: 본인 거절 / 연락 없음 (05번) */
export const ACCEPTANCE_CANCEL_TYPES = ['DECLINED', 'NO_RESPONSE'] as const;
export type AcceptanceCancelType = (typeof ACCEPTANCE_CANCEL_TYPES)[number];

export const STUDENT_STATUSES = ['ENROLLED', 'ON_LEAVE', 'COMPLETED', 'DROPPED'] as const;
export type StudentStatus = (typeof STUDENT_STATUSES)[number];

export const STUDENT_GENDERS = ['MALE', 'FEMALE'] as const;
export type StudentGender = (typeof STUDENT_GENDERS)[number];

/** 07번 수강생 정보 수정 기록(infoHistory)의 대상 필드 */
export const STUDENT_INFO_FIELDS = ['name', 'email', 'phone', 'gender'] as const;
export type StudentInfoField = (typeof STUDENT_INFO_FIELDS)[number];

export const DROP_TYPES = ['PRE_START', 'DROP_OUT'] as const;
export type DropType = (typeof DROP_TYPES)[number];

export const ENTRY_RESULTS = ['PRESENT', 'LATE'] as const;
export type EntryResult = (typeof ENTRY_RESULTS)[number];

export const EXIT_RESULTS = ['CHECKED_OUT', 'EARLY_LEAVE'] as const;
export type ExitResult = (typeof EXIT_RESULTS)[number];

export const ATTENDANCE_FINAL_STATUSES = [
  'PRESENT',
  'LATE',
  'EARLY_LEAVE',
  'ABSENT',
  'EXCUSED',
  'UNCONFIRMED',
] as const;
export type AttendanceFinalStatus = (typeof ATTENDANCE_FINAL_STATUSES)[number];

export const ATTENDANCE_SOURCES = ['QR', 'ADMIN', 'EXTERNAL'] as const;
export type AttendanceSource = (typeof ATTENDANCE_SOURCES)[number];

/** 배너 글자 색: DARK는 어두운 글자, LIGHT는 밝은 글자 (09번) */
export const BANNER_TEXT_COLORS = ['DARK', 'LIGHT'] as const;
export type BannerTextColor = (typeof BANNER_TEXT_COLORS)[number];

export const CMS_POST_TYPES = ['NEWS', 'INTERVIEW'] as const;
export type CmsPostType = (typeof CMS_POST_TYPES)[number];

export const CMS_POST_STATUSES = ['DRAFT', 'PUBLISHED', 'HIDDEN'] as const;
export type CmsPostStatus = (typeof CMS_POST_STATUSES)[number];

export const INQUIRY_TYPES = ['APPLY', 'CURRICULUM', 'COST', 'ETC'] as const;
export type InquiryType = (typeof INQUIRY_TYPES)[number];

export const INQUIRY_STATUSES = ['OPEN', 'IN_PROGRESS', 'ANSWERED'] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

/** 과제 제출 기록 출처. 1차는 ADMIN(관리자 체크)만, STUDENT는 2차 (19번) */
export const ASSIGNMENT_SUBMISSION_SOURCES = ['ADMIN', 'STUDENT'] as const;
export type AssignmentSubmissionSource = (typeof ASSIGNMENT_SUBMISSION_SOURCES)[number];

/** 감사 로그 작업 종류 (20번 표) */
export const AUDIT_ACTIONS = [
  'ADMIN_USER',
  'COURSE',
  'COHORT',
  'SCHEDULE',
  'APPLICATION',
  'STUDENT',
  'ATTENDANCE',
  'CMS',
  'BOARD',
  'MEMBER',
  'INQUIRY',
  'REPORT',
  'ASSIGNMENT',
  'TEAM_PROJECT',
  'SETTINGS',
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export const REPORT_FORMATS = ['PDF', 'DOCX', 'XLSX'] as const;
export type ReportFormat = (typeof REPORT_FORMATS)[number];

export const REPORT_TYPES = [
  'MONTHLY_ATTENDANCE',
  'ATTENDANCE_RATE',
  'DROPOUTS',
  'ROSTER',
] as const;
export type ReportType = (typeof REPORT_TYPES)[number];
