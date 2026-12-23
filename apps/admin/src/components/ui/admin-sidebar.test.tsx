import { ADMIN_PERMISSIONS, DEFAULT_ROLE_PERMISSIONS } from '@repo/db/constants';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getAdminMe } from '@/api/admin-users';
import { getPendingBlock } from '@/api/dashboard';
import type { AdminMe } from '@/lib/schema/admin-users';
import type { PendingBlock } from '@/lib/schema/dashboard';

import { AdminSidebar } from './admin-sidebar';

const mocks = vi.hoisted(() => ({ pathname: '/' }));
vi.mock('next/navigation', () => ({ usePathname: () => mocks.pathname }));
vi.mock('@/api/admin-users');
vi.mock('@/api/dashboard');

const createMe = (role: AdminMe['role'], permissions: readonly AdminMe['permissions'][number][]) =>
  ({
    id: 'a1',
    email: 'a@example.com',
    name: '김운영',
    role,
    isDemo: true,
    permissions: [...permissions],
  }) satisfies AdminMe;

const pending: PendingBlock = {
  unconfirmed: { total: 7, yesterday: 5, today: 2 },
  submitted: { total: 12, cohortNames: [] },
  reviewing: null,
  inquiries: { total: 5, over24h: 0 },
  reports: { total: 1, posts: 1, comments: 0 },
};

let container: HTMLDivElement;
let root: Root;

const render = async (pathname = '/') => {
  mocks.pathname = pathname;
  await act(async () =>
    root.render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <AdminSidebar />
      </QueryClientProvider>,
    ),
  );
};

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.mocked(getAdminMe).mockResolvedValue(createMe('super_admin', ADMIN_PERMISSIONS));
  vi.mocked(getPendingBlock).mockResolvedValue(pending);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const links = () => [...container.querySelectorAll<HTMLAnchorElement>('nav a')];
const hrefs = () => links().map((link) => link.getAttribute('href'));
const titles = () => [...container.querySelectorAll('nav p')].map((title) => title.textContent);
const textOf = (href: string) => links().find((l) => l.getAttribute('href') === href)?.textContent;
const current = () =>
  [...container.querySelectorAll('[aria-current="page"]')].map((l) => l.getAttribute('href'));

describe('AdminSidebar (ADM-00, 03번 메뉴 표)', () => {
  it('super_admin은 17개를 모두 본다', async () => {
    await render();
    await vi.waitFor(() => expect(links()).toHaveLength(17));
  });

  it('기본 권한의 manager는 8개만 보고, 빈 묶음은 제목도 없다', async () => {
    vi.mocked(getAdminMe).mockResolvedValue(createMe('manager', DEFAULT_ROLE_PERMISSIONS.manager));
    await render();
    await vi.waitFor(() =>
      expect(hrefs()).toEqual([
        '/',
        '/cms/board',
        '/cms/members',
        '/cohorts',
        '/attendance',
        '/attendance/unconfirmed',
        '/calendar',
        '/inquiries',
      ]),
    );
    expect(titles()).toEqual(['CMS', '과정 · 기수', '출결', '일정', '문의']);
  });

  it('권한 13개를 모두 가진 admin도 super_admin 전용 메뉴는 보지 못한다', async () => {
    vi.mocked(getAdminMe).mockResolvedValue(createMe('admin', ADMIN_PERMISSIONS));
    await render();
    await vi.waitFor(() => expect(links()).toHaveLength(14));
    expect(titles()).not.toContain('계정 · 권한');
  });

  it('권한을 불러오는 동안에는 모든 관리자용 메뉴만 보인다', async () => {
    vi.mocked(getAdminMe).mockReturnValue(new Promise(() => {}));
    await render();
    expect(hrefs()).toEqual(['/', '/cohorts', '/calendar']);
  });

  it.each([
    ['/', ['/']],
    ['/cms/posts/new', ['/cms/posts']],
    ['/attendance', ['/attendance']],
    ['/attendance/unconfirmed', ['/attendance/unconfirmed']],
    ['/unknown', []],
  ])('%s에서 %j만 강조한다', async (pathname, expected) => {
    await render(pathname);
    await vi.waitFor(() => expect(links()).toHaveLength(17));
    expect(current()).toEqual(expected);
  });

  it('처리 대기 숫자를 읽을 수 있는 말과 함께 보여 준다', async () => {
    await render();
    await vi.waitFor(() => expect(textOf('/applications')).toBe('신청 목록처리할 일 12건'));
    expect(textOf('/attendance/unconfirmed')).toBe('미확인 출결처리할 일 7건');
    expect(textOf('/inquiries')).toBe('문의처리할 일 5건');
  });

  it('0이거나 null이면 숫자만 숨긴다', async () => {
    vi.mocked(getPendingBlock).mockResolvedValue({
      ...pending,
      submitted: null,
      inquiries: { total: 0, over24h: 0 },
    });
    await render();
    await vi.waitFor(() => expect(textOf('/attendance/unconfirmed')).toContain('7건'));
    expect(textOf('/applications')).toBe('신청 목록');
    expect(textOf('/inquiries')).toBe('문의');
  });

  it('숫자 조회에 실패해도 메뉴는 그대로다', async () => {
    vi.mocked(getPendingBlock).mockRejectedValue(new Error('실패'));
    await render();
    await vi.waitFor(() => expect(links()).toHaveLength(17));
    expect(textOf('/inquiries')).toBe('문의');
  });
});
