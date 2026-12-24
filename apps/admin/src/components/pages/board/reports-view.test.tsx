import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { approveReport, getReports, rejectReport } from '@/api/board';
import type { AdminBoardReport, AdminBoardReportPage } from '@/lib/schema/board';

import { ReportsView } from './reports-view';

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock('@/api/board', () => ({
  approveReport: vi.fn(),
  getReports: vi.fn(),
  rejectReport: vi.fn(),
}));

const author = {
  userId: '64b0000000000000000000a1',
  nickname: '작성자',
  email: 'author@example.com',
  badges: [],
  withdrawn: false,
  status: 'ACTIVE' as const,
};
const report: AdminBoardReport = {
  id: '64b0000000000000000000b1',
  targetType: 'COMMENT',
  post: { id: '64b0000000000000000000c1', title: '달린 글 제목' },
  comment: { id: '64b0000000000000000000d1', content: '신고된 댓글' },
  targetAuthor: author,
  targetState: 'VISIBLE',
  reporter: { ...author, nickname: '신고자', email: 'reporter@example.com' },
  reason: '신고 사유',
  status: 'PENDING',
  handledBy: null,
  handledAt: null,
  createdAt: '2026-12-19T01:00:00.000Z',
};

const pageOf = (data: AdminBoardReport[]): AdminBoardReportPage => ({
  data,
  page: { page: 1, limit: 20, total: data.length, totalPages: 1 },
});

let container: HTMLDivElement;
let root: Root;

const clickButton = (parent: ParentNode, text: string) => {
  const button = [...parent.querySelectorAll('button')].find((b) => b.textContent === text);
  return act(async () => button!.click());
};
const getDialog = () => document.querySelector('dialog');

beforeEach(async () => {
  vi.clearAllMocks();
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  // 처리한 뒤에 다시 받은 "대기" 목록에는 그 신고가 없다
  vi.mocked(getReports)
    .mockResolvedValueOnce(pageOf([report]))
    .mockResolvedValue(pageOf([]));
  container = document.createElement('div');
  root = createRoot(container);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ReportsView query={{ page: 1, limit: 20, status: 'PENDING' }} />
      </QueryClientProvider>,
    ),
  );
  await vi.waitFor(() => expect(container.textContent).toContain('검토하기'));
  await clickButton(container, '검토하기');
});
afterEach(() => act(() => root.unmount()));

describe('ReportsView: "대기" 필터의 신고 목록 (10번 ADM-16)', () => {
  it('다른 관리자가 먼저 처리해 목록에서 빠져도 모달에 안내가 남는다', async () => {
    vi.mocked(rejectReport).mockRejectedValue(new Error('이미 처리한 신고입니다.'));

    await clickButton(getDialog()!, '반려');
    await vi.waitFor(() => expect(container.textContent).not.toContain('검토하기'));
    expect(getDialog()?.textContent).toContain('이미 처리한 신고입니다.');
  });

  it('승인하면 모달을 닫는다', async () => {
    vi.mocked(approveReport).mockResolvedValue({ ...report, status: 'APPROVED' });

    await clickButton(getDialog()!, '승인');
    await vi.waitFor(() => expect(getDialog()).toBeNull());
    expect(approveReport).toHaveBeenCalledWith(report.id);
  });
});
