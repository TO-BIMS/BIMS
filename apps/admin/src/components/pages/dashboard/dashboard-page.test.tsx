import type { AdminRole } from '@repo/db/constants';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getStudentsBlock, getSystemBlock, getWeekBlock } from '@/api/dashboard';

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

const renderPage = (role: AdminRole) =>
  act(async () => {
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <DashboardPage role={role} today="2026-12-21" />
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

describe('DashboardPage: 역할에 맞는 블록만 그리고 API를 부른다 (15번)', () => {
  it('manager는 수강생 현황과 감사 로그를 부르지 않는다', async () => {
    await renderPage('manager');
    expect(getWeekBlock).toHaveBeenCalled();
    expect(getStudentsBlock).not.toHaveBeenCalled();
    expect(getSystemBlock).not.toHaveBeenCalled();
    expect(container.textContent).not.toContain('수강생 현황');
  });

  it('admin은 감사 로그만 부르지 않는다', async () => {
    await renderPage('admin');
    expect(getStudentsBlock).toHaveBeenCalled();
    expect(getSystemBlock).not.toHaveBeenCalled();
  });

  it('super_admin은 모두 부른다', async () => {
    await renderPage('super_admin');
    expect(getStudentsBlock).toHaveBeenCalled();
    expect(getSystemBlock).toHaveBeenCalled();
  });
});
