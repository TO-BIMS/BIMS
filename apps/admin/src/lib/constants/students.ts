import type { DropType, StudentGender, StudentInfoField, StudentStatus } from '@repo/db/constants';

/** 수강생 관리자 메모 길이 (07번, 2026-12-16) */
export const STUDENT_MEMO_MAX = 1000;

export const STUDENT_STATUS_LABELS: Record<StudentStatus, string> = {
  ENROLLED: '재적',
  ON_LEAVE: '휴학',
  COMPLETED: '수료',
  DROPPED: 'DROP',
};

export const STUDENT_GENDER_LABELS: Record<StudentGender, string> = { MALE: '남', FEMALE: '여' };

export const DROP_TYPE_LABELS: Record<DropType, string> = {
  PRE_START: '개강 전 취소',
  DROP_OUT: '하차',
};

/** 이력에 보이는 정보 수정 항목 이름 */
export const STUDENT_INFO_FIELD_LABELS: Record<StudentInfoField, string> = {
  name: '이름',
  email: '이메일',
  phone: '전화번호',
  gender: '성별',
};
