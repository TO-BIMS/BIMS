import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getAuditLogs } from '@/api/audit-logs';
import type { AuditLog, AuditLogListQuery } from '@/lib/schema/audit-logs';

import { AuditLogFilter } from './audit-log-filter';
import { AuditLogsView } from './audit-logs-view';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/api/audit-logs', () => ({ getAuditLogs: vi.fn() }));

const log: AuditLog = {
  id: '64b0000000000000000000a1',
  actor: { id: '64b0000000000000000000b1', name: '데모 관리자', role: 'admin' },
  action: 'APPLICATION',
  summary: 'FE 17기 신청 검토 시작',
  createdAt: '2026-12-16T02:42:00.000Z',
};
const query: AuditLogListQuery = { action: 'REPORT', page: 2, limit: 20 };

let container: HTMLDivElement;
let root: Root;

const render = (children: ReactNode) =>
  act(async () =>
    root.render(<QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>),
  );
const renderLogs = async (data: AuditLog[], listQuery: AuditLogListQuery) => {
  const page = { page: 2, limit: 20, total: 45, totalPages: 3 };
  vi.mocked(getAuditLogs).mockResolvedValue({ data, page });
  await render(<AuditLogsView query={listQuery} />);
  await vi.waitFor(() => expect(container.textContent).not.toContain('불러오는 중'));
};
const select = () => container.querySelector('select')!;
const choose = (value: string) =>
  act(async () => {
    select().value = value;
    select().dispatchEvent(new Event('change', { bubbles: true }));
  });

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.resetAllMocks();
  container = document.createElement('div');
  root = createRoot(container);
});
afterEach(() => act(() => root.unmount()));

describe('감사 로그 (20번, ADM-23)', () => {
  it('작업 종류는 전체와 15개이고 순서가 명세와 같다', async () => {
    await render(<AuditLogFilter query={{ page: 1, limit: 20 }} />);
    expect([...select().options].map((option) => option.text).join(' / ')).toBe(
      '전체 / 관리자 계정 / 과정 / 기수 / 일정 / 신청 / 수강생 / 출결 / 콘텐츠 / 게시판 / 회원 / 문의 / 보고서 / 수업 과제 / 팀 프로젝트 / 운영 설정',
    );
    expect(select().value).toBe('');
  });

  it('종류를 바꾸면 1쪽부터 본다', async () => {
    await render(<AuditLogFilter query={query} />);
    expect(select().value).toBe('REPORT');
    await choose('CMS');
    expect(push).toHaveBeenLastCalledWith('/audit-logs?action=CMS');
    await choose('');
    expect(push).toHaveBeenLastCalledWith('/audit-logs?');
  });

  it('시각은 한국 시간이고 관리자의 역할과 내용이 보이며, 쪽을 옮겨도 종류를 유지한다', async () => {
    await renderLogs([log], query);
    expect(getAuditLogs).toHaveBeenCalledWith(query);
    expect([...container.querySelectorAll('td')].map((cell) => cell.textContent)).toEqual([
      '12-16 11:42',
      '데모 관리자 (admin)',
      'FE 17기 신청 검토 시작',
    ]);
    const hrefs = [...container.querySelectorAll('a')].map((link) => link.getAttribute('href'));
    expect(hrefs).toContain('/audit-logs?action=REPORT&page=3');
    expect(hrefs.every((href) => href?.includes('action=REPORT'))).toBe(true);
  });

  it('빈 목록은 종류를 골랐을 때만 다른 종류를 안내하고 표 머리글을 그리지 않는다', async () => {
    await renderLogs([], { page: 1, limit: 20 });
    expect(container.textContent).toBe('감사 로그가 없습니다.');
    await renderLogs([], query);
    expect(container.textContent).toBe('감사 로그가 없습니다.다른 작업 종류를 골라 보세요.');
    expect(container.querySelector('table')).toBeNull();
  });
});
