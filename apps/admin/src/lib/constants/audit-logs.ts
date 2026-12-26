import type { AuditAction } from '@repo/db/constants';

/** 감사 로그 작업 종류의 화면 이름 (20번). 선택 상자의 순서는 AUDIT_ACTIONS를 따른다 */
export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  ADMIN_USER: '관리자 계정',
  COURSE: '과정',
  COHORT: '기수',
  SCHEDULE: '일정',
  APPLICATION: '신청',
  STUDENT: '수강생',
  ATTENDANCE: '출결',
  CMS: '콘텐츠',
  BOARD: '게시판',
  MEMBER: '회원',
  INQUIRY: '문의',
  REPORT: '보고서',
  ASSIGNMENT: '수업 과제',
  TEAM_PROJECT: '팀 프로젝트',
  SETTINGS: '운영 설정',
};
