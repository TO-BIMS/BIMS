import type { AdminPermission } from '@repo/db/constants';
import type { IconProps } from '@repo/ui';

export type AdminMenuItem = {
  label: string;
  href: string;
  icon: IconProps['type'];
  /** 필요한 권한. 없으면 모든 관리자 */
  access?: AdminPermission | 'super_admin';
  /** 메뉴 옆 숫자로 쓸 처리 대기 값 (15번 `PendingBlock`) */
  pending?: 'submitted' | 'unconfirmed' | 'inquiries';
};

type AdminMenuGroup = { title?: string; items: AdminMenuItem[] };

/** 왼쪽 메뉴 (03번 "admin" 메뉴 표) */
export const ADMIN_MENU: AdminMenuGroup[] = [
  { items: [{ label: '대시보드', href: '/', icon: 'dashboard' }] },
  {
    title: 'CMS',
    items: [
      { label: 'Hero 배너', href: '/cms/banners', icon: 'image', access: 'CMS' },
      { label: '뉴스 · 인터뷰', href: '/cms/posts', icon: 'document', access: 'CMS' },
      { label: '게시판 관리', href: '/cms/board', icon: 'message-square', access: 'BOARD' },
      { label: '회원 관리', href: '/cms/members', icon: 'user', access: 'MEMBERS' },
    ],
  },
  {
    title: '과정 · 기수',
    items: [
      { label: '과정', href: '/courses', icon: 'book', access: 'COURSES' },
      { label: '기수', href: '/cohorts', icon: 'calendar' },
    ],
  },
  {
    title: '신청 · 선발',
    items: [
      {
        label: '신청 목록',
        href: '/applications',
        icon: 'clipboard-check',
        access: 'APPLICATIONS',
        pending: 'submitted',
      },
    ],
  },
  {
    title: '수강생',
    items: [{ label: '수강생 목록', href: '/students', icon: 'users', access: 'STUDENTS_VIEW' }],
  },
  {
    title: '출결',
    items: [
      { label: '출결 현황', href: '/attendance', icon: 'qr-code', access: 'ATTENDANCE' },
      {
        label: '미확인 출결',
        href: '/attendance/unconfirmed',
        icon: 'alert-triangle',
        access: 'ATTENDANCE',
        pending: 'unconfirmed',
      },
    ],
  },
  { title: '일정', items: [{ label: '캘린더', href: '/calendar', icon: 'calendar' }] },
  {
    title: '보고서',
    items: [{ label: '보고서 출력', href: '/reports', icon: 'file-download', access: 'REPORTS' }],
  },
  {
    title: '문의',
    items: [
      {
        label: '문의',
        href: '/inquiries',
        icon: 'message-text',
        access: 'INQUIRIES',
        pending: 'inquiries',
      },
    ],
  },
  {
    title: '계정 · 권한',
    items: [
      { label: '관리자 계정', href: '/admins', icon: 'shield', access: 'super_admin' },
      { label: '감사 로그', href: '/audit-logs', icon: 'file-text', access: 'super_admin' },
      { label: '설정', href: '/settings', icon: 'settings', access: 'super_admin' },
    ],
  },
];
