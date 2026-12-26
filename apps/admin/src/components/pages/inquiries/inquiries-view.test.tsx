import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { redirect } from 'next/navigation';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getInquiries, getInquiry } from '@/api/inquiries';
import type { AdminInquiryListItem } from '@/lib/schema/inquiries';

import { InquiriesView } from './inquiries-view';

// 답변을 쓰는 중에 자동 재조회가 실패해도 쓰던 답변이 남는지 확인한다
vi.mock('@/api/inquiries', () => ({ getInquiries: vi.fn(), getInquiry: vi.fn() }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
  useSearchParams: () => new URLSearchParams('status=OPEN&page=2'),
}));

const inquiry: AdminInquiryListItem = {
  id: '64b0000000000000000000a1',
  type: 'ETC',
  name: '홍길동',
  email: 'a@example.com',
  course: null,
  contentPreview: '문의합니다',
  status: 'OPEN',
  createdAt: '2026-12-20T00:00:00.000Z',
  repliedAt: null,
};

let container: HTMLDivElement;
let root: Root;
let queryClient: QueryClient;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(async () => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  vi.mocked(getInquiries).mockResolvedValue({
    data: [inquiry],
    page: { page: 1, limit: 20, total: 1, totalPages: 1 },
  });
  vi.mocked(getInquiry).mockResolvedValue({
    ...inquiry,
    content: '문의합니다',
    statusHistory: [],
    reply: null,
  });
  await act(async () =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <InquiriesView query={{}} />
      </QueryClientProvider>,
    ),
  );
  await vi.waitFor(() => expect(container.querySelector('textarea')).not.toBeNull());
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

it('보던 문의가 목록에서 빠져 빈 쪽이 되어도 옮기지 않고 쓰던 답변을 남긴다', async () => {
  const textarea = container.querySelector('textarea')!;
  // React가 입력으로 알아채도록 원래 setter로 값을 넣고 이벤트를 보낸다
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(
    textarea,
    '쓰던 답변',
  );
  act(() => textarea.dispatchEvent(new Event('input', { bubbles: true })));
  vi.mocked(getInquiries).mockResolvedValue({
    data: [],
    page: { page: 2, limit: 20, total: 20, totalPages: 1 },
  });
  await act(async () => {
    await queryClient.refetchQueries();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  expect(redirect).not.toHaveBeenCalled();
  expect(container.querySelector('textarea')?.value).toBe('쓰던 답변');
});

describe('InquiriesView 재조회 실패', () => {
  it.each([
    ['목록', getInquiries],
    ['상세', getInquiry],
  ])('%s 재조회가 실패해도 쓰던 답변이 남는다', async (_name, request) => {
    const textarea = container.querySelector('textarea')!;
    textarea.value = '쓰던 답변';

    vi.mocked(request).mockRejectedValue(new Error('네트워크 오류'));
    await act(async () => {
      await queryClient.refetchQueries();
      // TanStack Query는 결과를 다음 타이머에 화면으로 알린다
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(container.querySelector('[role="alert"]')).toBeNull();
    // 다시 그려졌다면 새 입력칸이라 같은 요소가 아니다
    expect(container.querySelector('textarea')).toBe(textarea);
  });
});
