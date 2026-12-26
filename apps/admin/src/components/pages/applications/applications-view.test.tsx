import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getApplications } from '@/api/applications';
import type { AdminApplicationListItem, ApplicationListQuery } from '@/lib/schema/applications';

import { ApplicationsView } from './applications-view';

vi.mock('@/api/applications', () => ({ getApplications: vi.fn() }));
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('status=REVIEWING&page=2'),
}));

const application: AdminApplicationListItem = {
  id: '64b0000000000000000000a1',
  cohortId: '64b0000000000000000000c1',
  cohortName: 'FE 17기',
  cohortBadge: 'FE 17',
  name: '박서연',
  email: 'seoyeon@example.com',
  status: 'SUBMITTED',
  hasPortfolio: true,
  hasEssay: true,
  createdAt: '2026-12-10T15:00:00.000Z',
  decidedAt: null,
  invite: null,
};

let container: HTMLDivElement;
let root: Root;

const render = (query: Partial<ApplicationListQuery> = {}) =>
  act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ApplicationsView query={{ page: 1, limit: 20, ...query }} />
      </QueryClientProvider>,
    ),
  );
const mockList = (data: AdminApplicationListItem[], total = data.length, totalPages = 1) =>
  vi
    .mocked(getApplications)
    .mockResolvedValue({ data, page: { page: 1, limit: 20, total, totalPages } });
const waitForText = (text: string) =>
  vi.waitFor(() => expect(container.textContent).toContain(text));

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('신청 목록 (ADM-07)', () => {
  it('줄마다 신청 내용과 목록 조건을 유지한 상세 보기 링크를 보여 준다', async () => {
    mockList([
      application,
      { ...application, id: '64b0000000000000000000a2', status: 'REVIEWING' },
      { ...application, id: '64b0000000000000000000a3', status: 'ACCEPTED' },
      { ...application, id: '64b0000000000000000000a4', status: 'REJECTED' },
    ]);
    await render();
    await waitForText('박서연');

    const rows = [...container.querySelectorAll('tbody tr')].map((row) =>
      [...row.querySelectorAll('td')].map((cell) => cell.textContent),
    );
    expect(rows[0]).toEqual([
      '박서연',
      'seoyeon@example.com',
      'FE 17',
      '2026.12.11',
      '접수',
      '상세 보기',
    ]);
    expect(rows.map((row) => row[4])).toEqual(['접수', '검토 중', '확정 대기', '불합격']);
    expect(container.querySelector('tbody a')?.getAttribute('href')).toBe(
      `/applications/${application.id}?list=${encodeURIComponent('status=REVIEWING&page=2')}`,
    );
    expect(container.querySelector('nav')).toBeNull();
  });

  it('확정 대기 줄은 초대 만료 → 메일 미전송 → 확정 대기 중 하나만 보여 준다', async () => {
    const accepted: AdminApplicationListItem = {
      ...application,
      status: 'ACCEPTED',
      invite: { state: 'VALID', expiresAt: '2027-01-21T15:00:00.000Z', emailFailed: false },
    };
    mockList([
      {
        ...accepted,
        id: '1',
        invite: { ...accepted.invite!, state: 'EXPIRED', emailFailed: true },
      },
      { ...accepted, id: '2', invite: { ...accepted.invite!, emailFailed: true } },
      { ...accepted, id: '3' },
      { ...accepted, id: '4', status: 'CONFIRMED', invite: null },
    ]);
    await render();
    await waitForText('박서연');

    const statuses = [...container.querySelectorAll('tbody tr')].map(
      (row) => row.querySelectorAll('td')[4]!.textContent,
    );
    expect(statuses).toEqual(['초대 만료', '메일 미전송', '확정 대기', '수강 확정']);
  });

  it('2쪽 이상이면 조건을 유지한 페이지네이션을 보여 준다', async () => {
    mockList([application], 21, 2);
    await render({ status: 'SUBMITTED' });
    await waitForText('박서연');
    expect(
      container.querySelector('a[href="/applications?status=SUBMITTED&page=2"]'),
    ).not.toBeNull();
  });

  it('조회 중에는 빈 목록이라고 하지 않는다', async () => {
    vi.mocked(getApplications).mockReturnValue(new Promise(() => {}));
    await render();
    expect(container.textContent).toBe('신청을 불러오는 중입니다…');
  });

  it('신청이 없을 때와 조건에 맞는 신청이 없을 때의 안내가 다르다', async () => {
    mockList([]);
    await render();
    await waitForText('신청 내역이 없습니다.');
    expect(container.textContent).toContain('모집이 시작되면 이곳에 신청이 쌓입니다.');

    await render({ cohortId: application.cohortId });
    await waitForText('검색 결과가 없습니다.');
    expect(container.querySelector('a')?.getAttribute('href')).toBe('/applications');
  });
});
