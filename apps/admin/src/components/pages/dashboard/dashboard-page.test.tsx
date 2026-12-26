import {
  ADMIN_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  type AdminPermission,
  type AdminRole,
} from '@repo/db/constants';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getPendingBlock, getStudentsBlock, getSystemBlock, getWeekBlock } from '@/api/dashboard';
import type { PendingBlock } from '@/lib/schema/dashboard';

import { DashboardPage } from './dashboard-page';

// 응답이 오지 않는 요청으로 두고 어떤 블록을 그리고 부르는지만 본다
vi.mock('@/api/dashboard', () => {
  const pending = () => vi.fn(() => new Promise(() => {}));
  return {
    getCohortsBlock: pending(),
    getPendingBlock: pending(),
    getStudentsBlock: pending(),
    getSystemBlock: pending(),
    getTodayBlock: pending(),
    getWeekBlock: pending(),
  };
});

let container: HTMLDivElement;
let root: Root;

const renderPage = (role: AdminRole, permissions: readonly AdminPermission[]) =>
  act(async () => {
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <DashboardPage role={role} permissions={[...permissions]} today="2026-12-21" />
      </QueryClientProvider>,
    );
  });

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  vi.clearAllMocks();
  container = document.createElement('div');
  root = createRoot(container);
});
afterEach(() => act(() => root.unmount()));

describe('DashboardPage: 권한에 맞는 블록만 그리고 API를 부른다 (15번)', () => {
  it('기본 권한의 manager는 수강생 현황과 감사 로그를 부르지 않는다', async () => {
    await renderPage('manager', DEFAULT_ROLE_PERMISSIONS.manager);
    expect(getWeekBlock).toHaveBeenCalled();
    expect(getStudentsBlock).not.toHaveBeenCalled();
    expect(getSystemBlock).not.toHaveBeenCalled();
    expect(container.textContent).not.toContain('수강생 현황');
  });

  it('admin은 감사 로그만 부르지 않는다', async () => {
    await renderPage('admin', DEFAULT_ROLE_PERMISSIONS.admin);
    expect(getStudentsBlock).toHaveBeenCalled();
    expect(getSystemBlock).not.toHaveBeenCalled();
  });

  it('super_admin은 모두 부른다', async () => {
    await renderPage('super_admin', ADMIN_PERMISSIONS);
    expect(getStudentsBlock).toHaveBeenCalled();
    expect(getSystemBlock).toHaveBeenCalled();
  });
});

it('권한이 없어도 캘린더 이동을 누르면 캘린더로 간다 (15번)', async () => {
  await renderPage('manager', []);
  const link = [...container.querySelectorAll('a')].find((a) => a.textContent === '캘린더 이동');
  expect(link?.getAttribute('href')).toBe('/calendar');
});

describe('DashboardPage: 역할 이름이 아니라 저장된 권한으로 판단한다 (21번)', () => {
  const pending: PendingBlock = {
    unconfirmed: { total: 7, yesterday: 5, today: 2 },
    submitted: null,
    reviewing: null,
    inquiries: { total: 5, over24h: 1 },
    reports: { total: 2, posts: 1, comments: 1 },
  };
  const rows = () => [...container.querySelectorAll('li')].map((row) => row.textContent);

  it('STUDENTS_VIEW를 켠 manager는 수강생 현황을 보고, 끈 admin은 보지 못한다', async () => {
    await renderPage('admin', []);
    expect(getStudentsBlock).not.toHaveBeenCalled();
    await renderPage('manager', ['STUDENTS_VIEW']);
    expect(getStudentsBlock).toHaveBeenCalled();
  });

  it.each([
    ['ATTENDANCE', '미확인 출결'],
    ['INQUIRIES', '미처리 문의'],
    ['BOARD', '게시판 신고'],
  ] as const)('처리 대기는 %s만 있으면 %s 줄만 보인다', async (permission, label) => {
    vi.mocked(getPendingBlock).mockResolvedValueOnce(pending);
    await renderPage('admin', [permission]);
    await vi.waitFor(() => expect(rows()).toHaveLength(1));
    expect(rows()[0]).toContain(label);
  });

  it.each([
    ['ATTENDANCE', '/attendance/unconfirmed'],
    ['INQUIRIES', '/inquiries?status=OPEN'],
    ['BOARD', '/cms/board?tab=reports'],
  ] as const)('%s 줄을 누르면 %s로 간다', async (permission, href) => {
    vi.mocked(getPendingBlock).mockResolvedValueOnce(pending);
    await renderPage('manager', [permission]);
    await vi.waitFor(() =>
      expect(container.querySelector('li a')?.getAttribute('href')).toBe(href),
    );
  });

  it('보일 줄이 없으면 안내를 보여 준다', async () => {
    vi.mocked(getPendingBlock).mockResolvedValueOnce(pending);
    await renderPage('manager', []);
    await vi.waitFor(() => expect(container.textContent).toContain('볼 수 있는 항목이 없습니다.'));
    expect(rows()).toEqual([]);
  });

  it('신청 접수와 검토 대기를 누르면 그 상태의 신청 목록으로 간다', async () => {
    vi.mocked(getPendingBlock).mockResolvedValueOnce({
      ...pending,
      submitted: { total: 3, cohortNames: ['FE 17기'] },
      reviewing: { total: 2, withPortfolio: 1 },
    });
    await renderPage('admin', ['APPLICATIONS']);
    await vi.waitFor(() => expect(rows()).toHaveLength(2));
    const hrefs = [...container.querySelectorAll('li a')].map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(['/applications?status=SUBMITTED', '/applications?status=REVIEWING']);
  });

  it('신청 접수만 볼 수 있으면 안내 없이 그 줄을 보여 준다', async () => {
    vi.mocked(getPendingBlock).mockResolvedValueOnce({
      ...pending,
      submitted: { total: 3, cohortNames: ['FE 17기'] },
    });
    await renderPage('manager', ['APPLICATIONS']);
    await vi.waitFor(() => expect(rows()).toHaveLength(1));
    expect(container.textContent).not.toContain('볼 수 있는 항목이 없습니다.');
  });
});
