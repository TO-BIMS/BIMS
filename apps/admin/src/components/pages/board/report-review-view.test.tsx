import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { approveReport, getPost, getReport, rejectReport } from '@/api/board';
import { postKeys, reportKeys } from '@/lib/query/query-key';
import type { AdminBoardReport, AdminPostDetail } from '@/lib/schema/board';

import { ReportReviewView } from './report-review-view';

vi.mock('@/api/board', () => ({
  approveReport: vi.fn(),
  getPost: vi.fn(),
  getReport: vi.fn(),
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
const post: AdminPostDetail = {
  ...report.post,
  author,
  commentCount: 2,
  hiddenAt: null,
  createdAt: '2026-12-19T00:00:00.000Z',
  updatedAt: '2026-12-19T00:00:00.000Z',
  contentHtml: '<p>글 본문</p>',
  comments: ['64b0000000000000000000d0', report.comment!.id].map((id) => ({
    id,
    content: id === report.comment!.id ? '신고된 댓글' : '다른 댓글',
    author,
    hiddenAt: null,
    createdAt: '2026-12-19T00:30:00.000Z',
  })),
};
const handled = {
  handledBy: { id: '64b0000000000000000000e1', name: '데모 관리자' },
  handledAt: '2026-12-19T02:00:00.000Z',
};

let container: HTMLDivElement;
let root: Root;

const buttonTexts = () => [...container.querySelectorAll('button')].map((b) => b.textContent);
const clickButton = (text: string) =>
  act(async () =>
    [...container.querySelectorAll('button')].find((b) => b.textContent === text)!.click(),
  );

const render = (value: AdminBoardReport) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  queryClient.setQueryData(reportKeys.detail(report.id), value);
  if (value.targetState !== 'DELETED') queryClient.setQueryData(postKeys.detail(post.id), post);
  act(() =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <ReportReviewView reportId={report.id} />
      </QueryClientProvider>,
    ),
  );
};

beforeEach(() => {
  vi.clearAllMocks();
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.mocked(getPost).mockResolvedValue(post);
  container = document.createElement('div');
  root = createRoot(container);
});
afterEach(() => act(() => root.unmount()));

describe('ReportReviewView: 신고 검토 페이지 (10번 ADM-16)', () => {
  it('신고 내용과 글을 함께 보여 주고, 신고된 댓글만 강조한다', () => {
    render(report);
    expect(container.textContent).toContain('신고자 · reporter@example.com');
    expect(container.textContent).toContain('신고 사유');
    expect(container.textContent).toContain('글 본문');
    const current = container.querySelectorAll('li[aria-current="true"]');
    expect(current).toHaveLength(1);
    expect(current[0]!.textContent).toContain('신고된 댓글');
  });

  it('승인하면 이 페이지에서 버튼이 처리자와 처리 시각으로 바뀐다', async () => {
    render(report);
    expect(buttonTexts()).toEqual(['승인', '반려']);
    const approved: AdminBoardReport = { ...report, ...handled, status: 'APPROVED' };
    vi.mocked(approveReport).mockResolvedValue(approved);
    vi.mocked(getReport).mockResolvedValue(approved);

    await clickButton('승인');
    await vi.waitFor(() => expect(container.textContent).toContain('데모 관리자'));
    expect(approveReport).toHaveBeenCalledWith(report.id);
    expect(rejectReport).not.toHaveBeenCalled();
    expect(buttonTexts()).toEqual([]);
  });

  it('다른 관리자가 먼저 처리했으면 안내와 처리자를 보여 준다', async () => {
    render(report);
    vi.mocked(rejectReport).mockRejectedValue(new Error('이미 처리한 신고입니다.'));
    vi.mocked(getReport).mockResolvedValue({ ...report, ...handled, status: 'APPROVED' });

    await clickButton('반려');
    await vi.waitFor(() => expect(container.textContent).toContain('데모 관리자'));
    expect(container.textContent).toContain('이미 처리한 신고입니다.');
    expect(buttonTexts()).toEqual([]);
  });

  it('대상이 삭제됐으면 본문 대신 안내를 보여 주고, 승인·반려는 할 수 있다', () => {
    render({ ...report, targetState: 'DELETED' });
    expect(container.textContent).toContain('삭제된 글 또는 댓글입니다.');
    expect(getPost).not.toHaveBeenCalled();
    expect(buttonTexts()).toEqual(['승인', '반려']);
  });
});
