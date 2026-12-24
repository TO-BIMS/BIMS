import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { approveReport, rejectReport } from '@/api/board';
import type { AdminBoardReport } from '@/lib/schema/board';

import { ReportReviewModal } from './report-review-modal';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('tab=reports&status=PENDING'),
}));
vi.mock('@/api/board', () => ({ approveReport: vi.fn(), rejectReport: vi.fn() }));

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
const onClose = vi.fn();

let container: HTMLDivElement;
let root: Root;

const buttonOf = (text: string) =>
  [...container.querySelectorAll('button')].find((button) => button.textContent === text);

const render = (value: AdminBoardReport) =>
  act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ReportReviewModal report={value} onClose={onClose} />
      </QueryClientProvider>,
    ),
  );

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  vi.clearAllMocks();
  container = document.createElement('div');
  root = createRoot(container);
});
afterEach(() => act(() => root.unmount()));

describe('ReportReviewModal: 신고 검토 모달 (10번 ADM-16)', () => {
  it('대기 중이면 승인·반려·취소가 있고, 승인하면 그 신고를 승인하고 닫는다', async () => {
    vi.mocked(approveReport).mockResolvedValue({ ...report, status: 'APPROVED' });
    await render(report);

    expect(buttonOf('반려')).toBeDefined();
    expect(buttonOf('취소')).toBeDefined();
    expect(container.querySelector('a')?.getAttribute('href')).toBe(
      `/cms/board/detail/${report.post.id}?commentId=${report.comment!.id}&list=tab%3Dreports%26status%3DPENDING`,
    );

    await act(async () => buttonOf('승인')!.click());
    await vi.waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(approveReport).toHaveBeenCalledWith(report.id);
    expect(rejectReport).not.toHaveBeenCalled();
  });

  it('반려에 실패하면 서버 문구를 보여 주고 닫지 않는다', async () => {
    vi.mocked(rejectReport).mockRejectedValue(new Error('이미 처리한 신고입니다.'));
    await render(report);

    await act(async () => buttonOf('반려')!.click());
    await vi.waitFor(() => expect(container.textContent).toContain('이미 처리한 신고입니다.'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('처리한 신고는 닫기만 있고, 삭제된 대상에는 본문 보기가 없다', async () => {
    await render({
      ...report,
      targetState: 'DELETED',
      status: 'REJECTED',
      handledBy: { id: '64b0000000000000000000e1', name: '데모 관리자' },
      handledAt: '2026-12-19T02:00:00.000Z',
    });

    expect([...container.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['닫기']);
    expect(container.querySelector('a')).toBeNull();
    expect(container.textContent).toContain('삭제됨');
    expect(container.textContent).toContain('데모 관리자');
  });
});
