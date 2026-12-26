import type { AdminPermission } from '@repo/db/constants';

/** 권한의 화면 이름 (21번 "권한 목록"). 표의 순서는 ADMIN_PERMISSIONS를 따른다 */
export const ADMIN_PERMISSION_LABELS: Record<AdminPermission, string> = {
  CMS: 'CMS 콘텐츠 관리 (배너, 뉴스 · 인터뷰)',
  BOARD: '게시판 관리',
  MEMBERS: '회원 관리',
  COURSES: '과정 관리',
  COHORTS_EDIT: '기수 등록 · 수정',
  ASSIGNMENTS: '과제 · 팀 프로젝트 기록',
  SCHEDULES_EDIT: '일정 등록 · 수정 · 삭제',
  APPLICATIONS: '신청 관리 (조회, 합격, 불합격, 합격 취소)',
  STUDENTS_VIEW: '수강생 정보 보기 (목록, 상세, 연락처)',
  STUDENTS_EDIT: '수강생 정보 수정 (정보, 하차, 메모)',
  ATTENDANCE: '출결 관리 (현황, 미확인 확정)',
  REPORTS: '보고서 출력',
  INQUIRIES: '문의 관리',
};
