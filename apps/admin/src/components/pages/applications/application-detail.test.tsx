import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getApplication, getPortfolioUrl, reviewApplication } from '@/api/applications';
import type { AdminApplicationDetail } from '@/lib/schema/applications';

import { ApplicationDetail } from './application-detail';

vi.mock('@/api/applications', () => ({
  getApplication: vi.fn(),
  getPortfolioUrl: vi.fn(),
  reviewApplication: vi.fn(),
}));

const admin = { id: '64b0000000000000000000b1', name: '김운영' };
const submitted: AdminApplicationDetail = {
  id: '64b0000000000000000000a1',
  cohortId: '64b0000000000000000000c1',
  cohortName: 'FE 17기',
  name: '박서연',
  email: 'seoyeon@example.com',
  status: 'SUBMITTED',
  hasPortfolio: true,
  hasEssay: true,
  createdAt: '2026-12-10T05:22:00.000Z',
  decidedAt: null,
  essay: '첫 줄\n둘째 줄',
  portfolio: {
    fileName: '포트폴리오_박서연.pdf',
    size: 4.2 * 1024 * 1024,
    mime: 'application/pdf',
    state: 'AVAILABLE',
    deleteError: null,
  },
  reviewedBy: null,
  reviewedAt: null,
  decidedBy: null,
  studentId: null,
};
const reviewing: AdminApplicationDetail = {
  ...submitted,
  status: 'REVIEWING',
  reviewedBy: admin,
  reviewedAt: '2026-12-11T01:00:00.000Z',
};
const rejected: AdminApplicationDetail = {
  ...submitted,
  status: 'REJECTED',
  decidedBy: admin,
  decidedAt: '2026-12-12T01:00:00.000Z',
};

let container: HTMLDivElement;
let root: Root;

const findButton = (text: string) =>
  [...container.querySelectorAll('button')].find((button) => button.textContent === text);
const render = async (application: AdminApplicationDetail) => {
  vi.mocked(getApplication).mockResolvedValue(application);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ApplicationDetail id={application.id} />
      </QueryClientProvider>,
    ),
  );
  await vi.waitFor(() => expect(container.textContent).toContain('박서연'));
};

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  vi.resetAllMocks();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

describe('신청 상세 (ADM-08)', () => {
  it('신청 정보, 파일 크기, 자소서 글자 수를 보여 준다', async () => {
    await render(submitted);
    expect(container.textContent).toContain('2026.12.10 14:22');
    expect(container.textContent).toContain('4.2MB');
    expect(container.textContent).toContain('8 / 1000자');
    expect(container.textContent).not.toContain('김운영');
  });

  it('제출하지 않은 항목은 없다고 안내한다', async () => {
    await render({ ...submitted, essay: null, portfolio: null });
    expect(container.textContent).toContain('제출한 포트폴리오가 없습니다.');
    expect(container.textContent).toContain('제출한 자기소개서가 없습니다.');
    expect(container.textContent).not.toContain('파일은 바로 삭제돼요');
  });

  it('검토 시작은 접수 상태에만 있고, 연달아 눌러도 한 번만 요청한다', async () => {
    await render(submitted);
    let finish = (_: AdminApplicationDetail) => {};
    vi.mocked(reviewApplication).mockReturnValue(new Promise((resolve) => (finish = resolve)));

    await act(async () => findButton('검토 시작')!.click());
    await vi.waitFor(() => expect(findButton('검토 시작')!.disabled).toBe(true));
    await act(async () => findButton('검토 시작')!.click());

    // 다시 조회가 끝나지 않아도 응답만으로 버튼이 사라진다
    vi.mocked(getApplication).mockReturnValue(new Promise(() => {}));
    await act(async () => finish(reviewing));
    await vi.waitFor(() => expect(findButton('검토 시작')).toBeUndefined());
    expect(container.textContent).toContain('2026.12.11 10:00 · 김운영');
    expect(reviewApplication).toHaveBeenCalledTimes(1);
  });

  it('다른 관리자가 먼저 검토를 시작했으면 서버 문구와 최신 상태를 보여 준다', async () => {
    await render(submitted);
    vi.mocked(reviewApplication).mockRejectedValue(new Error('이미 검토 중인 신청입니다.'));
    vi.mocked(getApplication).mockResolvedValue(reviewing);

    await act(async () => findButton('검토 시작')!.click());
    await vi.waitFor(() => expect(findButton('검토 시작')).toBeUndefined());
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      '이미 검토 중인 신청입니다.',
    );
  });

  it('처리된 신청은 삭제에 실패한 파일도 다운로드할 수 없다', async () => {
    await render(rejected);
    expect(findButton('다운로드')).toBeUndefined();
    expect(container.textContent).not.toContain('파일은 바로 삭제돼요');
    expect(container.textContent).toContain('2026.12.12 10:00 · 김운영');
  });

  it('삭제된 파일은 "파일 삭제됨"으로 보여 준다', async () => {
    await render({ ...rejected, portfolio: { ...rejected.portfolio!, state: 'DELETED' } });
    expect(container.textContent).toContain('파일 삭제됨');
    expect(container.textContent).not.toContain('포트폴리오_박서연.pdf');
  });

  it('다운로드는 새 탭에서 열고, 실패하면 탭을 닫고 서버 문구를 보여 준다', async () => {
    await render(reviewing);
    const tab = { opener: {}, location: { href: '' }, close: vi.fn() };
    vi.spyOn(window, 'open').mockReturnValue(tab as never);
    vi.mocked(getPortfolioUrl).mockResolvedValueOnce({
      url: 'https://r2/file',
      expiresAt: '2026-12-26T00:05:00.000Z',
    });
    await act(async () => findButton('다운로드')!.click());
    expect(tab.location.href).toBe('https://r2/file');

    vi.mocked(getPortfolioUrl).mockRejectedValueOnce(new Error('파일이 삭제되었습니다.'));
    await act(async () => findButton('다운로드')!.click());
    expect(tab.close).toHaveBeenCalled();
    expect(container.querySelector('[role="alert"]')?.textContent).toBe('파일이 삭제되었습니다.');
  });
});
