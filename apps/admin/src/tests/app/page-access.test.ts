import { OperationSettings } from '@repo/db';
import { ADMIN_PERMISSIONS, DEFAULT_ROLE_PERMISSIONS } from '@repo/db/constants';
import { QueryClient } from '@tanstack/react-query';

import AttendancePage from '@/app/(admin)/attendance/page';
import UnconfirmedPage from '@/app/(admin)/attendance/unconfirmed/page';
import AuditLogsPage from '@/app/(admin)/audit-logs/page';
import CalendarPage from '@/app/(admin)/calendar/page';
import BannerEditPage from '@/app/(admin)/cms/banners/[id]/edit/page';
import BannerNewPage from '@/app/(admin)/cms/banners/new/page';
import BannersPage from '@/app/(admin)/cms/banners/page';
import MembersPage from '@/app/(admin)/cms/members/page';
import PostEditPage from '@/app/(admin)/cms/posts/[id]/page';
import PostNewPage from '@/app/(admin)/cms/posts/new/page';
import PostsPage from '@/app/(admin)/cms/posts/page';
import CohortsPage from '@/app/(admin)/cohorts/page';
import InquiriesPage from '@/app/(admin)/inquiries/page';
import HomePage from '@/app/(admin)/page';
import ReportsPage from '@/app/(admin)/reports/page';
import ReportPreviewPage from '@/app/(admin)/reports/preview/page';
import SettingsPage from '@/app/(admin)/settings/page';
import PreviewPage from '@/app/cms/preview/page';
import { auth } from '@/lib/auth/auth';
import { auditLogKeys, dashboardKeys } from '@/lib/query/query-key';

// 권한 판정은 진짜를 쓰고, 세션과 저장된 권한만 가짜로 바꾼다. 미리 가져오기는 불렀는지만 본다
vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  redirect: (url: string) => {
    throw new Error(`이동 ${url}`);
  },
}));
vi.mock('@/lib/auth/auth', () => ({ auth: { api: { getSession: vi.fn() } } }));
vi.mock('@repo/db', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@repo/db')>()),
  connectDB: vi.fn(),
}));

const prefetch = vi.spyOn(QueryClient.prototype, 'prefetchQuery').mockResolvedValue();
const findOne = vi.spyOn(OperationSettings.collection, 'findOne');

const loginAs = (role: string | null) =>
  vi.mocked(auth.api.getSession).mockResolvedValue((role && { user: { role } }) as never);
const savePermissions = (admin: string[], manager: string[]) =>
  findOne.mockResolvedValue({ rolePermissions: { admin, manager } } as never);

const props = {
  params: Promise.resolve({ id: 'a'.repeat(24) }),
  searchParams: Promise.resolve({}),
} as never;

const PAGES = [
  ['/cms/banners', 'CMS', () => BannersPage()],
  ['/cms/banners/new', 'CMS', () => BannerNewPage()],
  ['/cms/banners/[id]/edit', 'CMS', () => BannerEditPage(props)],
  ['/cms/posts', 'CMS', () => PostsPage(props)],
  ['/cms/posts/new', 'CMS', () => PostNewPage(props)],
  ['/cms/posts/[id]', 'CMS', () => PostEditPage(props)],
  ['/cms/members', 'MEMBERS', () => MembersPage(props)],
  ['/cms/preview', 'CMS', () => PreviewPage()],
  ['/attendance', 'ATTENDANCE', () => AttendancePage(props)],
  ['/attendance/unconfirmed', 'ATTENDANCE', () => UnconfirmedPage(props)],
  ['/inquiries', 'INQUIRIES', () => InquiriesPage(props)],
  ['/reports', 'REPORTS', () => ReportsPage(props)],
  ['/reports/preview', 'REPORTS', () => ReportPreviewPage()],
] as const;

beforeEach(() => {
  prefetch.mockClear();
  findOne.mockResolvedValue(null as never);
});

describe.each(PAGES)('화면 접근: %s (%s)', (_path, permission, open) => {
  const others = DEFAULT_ROLE_PERMISSIONS.admin.filter((item) => item !== permission);

  it('세션이 없으면 로그인 화면으로 보내고 미리 가져오지 않는다', async () => {
    loginAs(null);
    await expect(open()).rejects.toThrow(/^이동 \/login$/);
    expect(prefetch).not.toHaveBeenCalled();
  });

  it('이 권한만 끈 admin은 대시보드로 보내고 미리 가져오지 않는다', async () => {
    loginAs('admin');
    savePermissions(others, [permission]);
    await expect(open()).rejects.toThrow(/^이동 \/$/);
    expect(prefetch).not.toHaveBeenCalled();
  });

  it('이 권한만 켠 manager는 들어온다', async () => {
    loginAs('manager');
    savePermissions(others, [permission]);
    await expect(open()).resolves.toBeDefined();
  });
});

describe.each([
  ['/audit-logs', () => AuditLogsPage(props)],
  ['/settings', () => SettingsPage()],
])('super_admin 화면 접근: %s', (_path, open) => {
  it('세션이 없으면 로그인 화면으로 보내고 미리 가져오지 않는다', async () => {
    loginAs(null);
    await expect(open()).rejects.toThrow(/^이동 \/login$/);
    expect(prefetch).not.toHaveBeenCalled();
  });

  it.each(['admin', 'manager'])('모든 권한을 켠 %s도 대시보드로 보낸다', async (role) => {
    loginAs(role);
    savePermissions([...ADMIN_PERMISSIONS], [...ADMIN_PERMISSIONS]);
    await expect(open()).rejects.toThrow(/^이동 \/$/);
    expect(prefetch).not.toHaveBeenCalled();
  });

  it('super_admin은 들어온다', async () => {
    loginAs('super_admin');
    await expect(open()).resolves.toBeDefined();
    expect(prefetch).toHaveBeenCalledOnce();
  });
});

it.each([
  [
    { action: 'REPORT', page: '2' },
    { action: 'REPORT', page: 2, limit: 20 },
  ],
  [
    { action: 'WRONG', page: '2' },
    { page: 1, limit: 20 },
  ],
  [
    { action: 'REPORT', page: '0' },
    { page: 1, limit: 20 },
  ],
] as const)('감사 로그 주소 %j는 %j로 조회한다', async (searchParams, query) => {
  loginAs('super_admin');
  await AuditLogsPage({ searchParams: Promise.resolve(searchParams) } as never);
  expect(prefetch).toHaveBeenCalledWith(
    expect.objectContaining({ queryKey: auditLogKeys.list(query) }),
  );
});

describe('모든 관리자에게 열린 화면', () => {
  it.each(['admin', 'manager'])(
    '모든 권한을 끈 %s도 대시보드, 캘린더, 기수 목록이 열린다',
    async (role) => {
      loginAs(role);
      savePermissions([], []);
      await expect(HomePage()).resolves.toBeDefined();
      await expect(CalendarPage(props)).resolves.toBeDefined();
      await expect(CohortsPage()).resolves.toBeDefined();
    },
  );

  it.each([
    ['대시보드', () => HomePage()],
    ['캘린더', () => CalendarPage(props)],
    ['기수 목록', () => CohortsPage()],
  ])('세션이 없으면 %s도 로그인 화면으로 보내고 미리 가져오지 않는다', async (_name, open) => {
    loginAs(null);
    await expect(open()).rejects.toThrow(/^이동 \/login$/);
    expect(prefetch).not.toHaveBeenCalled();
  });

  it('권한을 끄면 다음 요청부터 막는다', async () => {
    loginAs('admin');
    savePermissions(['CMS'], []);
    await expect(BannersPage()).resolves.toBeDefined();
    savePermissions([], []);
    await expect(BannersPage()).rejects.toThrow(/^이동 \/$/);
  });

  it('대시보드의 수강생 현황은 STUDENTS_VIEW가 있을 때만 미리 가져온다', async () => {
    const students = expect.objectContaining({ queryKey: dashboardKeys.students() });
    savePermissions([], ['STUDENTS_VIEW']);

    loginAs('admin');
    await HomePage();
    expect(prefetch).not.toHaveBeenCalledWith(students);

    loginAs('manager');
    await HomePage();
    expect(prefetch).toHaveBeenCalledWith(students);
  });
});
