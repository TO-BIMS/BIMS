import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import type { BoardComment, PostDetail as PostDetailData } from '@/lib/schema/board';

import { PostDetail } from './post-detail';

const mocks = vi.hoisted(() => ({ reportPost: vi.fn(), reportComment: vi.fn() }));

const AUTHOR = { nickname: '회원', badges: [], withdrawn: false, image: null };
const AT = '2026-12-01T00:00:00.000Z';
const makeComment = (id: string): BoardComment => ({
  id,
  content: id,
  author: AUTHOR,
  isMine: false,
  createdAt: AT,
  updatedAt: AT,
});
const post: PostDetailData = {
  id: '64b0000000000000000000a1',
  title: '글',
  author: AUTHOR,
  commentCount: 2,
  createdAt: AT,
  updatedAt: AT,
  contentHtml: '<p>본문</p>',
  imageKeys: [],
  isMine: false,
};

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/hooks/auth', () => ({
  useCurrentUser: () => ({ canWrite: true, isLoggedIn: true, isBanned: false, isPending: false }),
}));
vi.mock('@/hooks/board', () => ({
  usePost: () => ({ data: post, isPending: false, isError: false }),
  useDeletePost: () => ({ isPending: false, isError: false }),
  useReportPost: () => ({ mutateAsync: mocks.reportPost }),
  useComments: () => ({ data: ['댓글A', '댓글B'].map(makeComment), isPending: false }),
  useCreateComment: () => ({ mutate: vi.fn(), isPending: false }),
  useEditComment: () => ({ mutate: vi.fn(), isPending: false }),
  useDeleteComment: () => ({ isPending: false, isError: false }),
  useReportComment: () => ({ mutateAsync: mocks.reportComment }),
}));
vi.mock('./post-content', () => ({ PostContent: () => null }));

const NOTICE = '작성하던 내용을 불러왔습니다.';

let container: HTMLDivElement;
let root: Root;

const dialog = () => document.querySelector('dialog');
const click = (parent: ParentNode, name: string, index = 0) =>
  act(async () =>
    [...parent.querySelectorAll('button')]
      .filter(({ textContent }) => textContent === name)
      [index]!.click(),
  );
// 신고 버튼은 글, 댓글A, 댓글B 순서로 나온다
const openReport = (index: number) => click(container, '신고', index);
const reason = () => dialog()!.querySelector('textarea')!;
const write = (value: string) =>
  act(async () => {
    // React가 입력을 알아채도록 원래 setter로 넣는다
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(
      reason(),
      value,
    );
    reason().dispatchEvent(new Event('input', { bubbles: true }));
  });

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 showModal이 없다
  HTMLDialogElement.prototype.showModal ??= vi.fn();
});
beforeEach(async () => {
  vi.resetAllMocks();
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
  await act(async () => root.render(<PostDetail postId={post.id} />));
});
afterEach(async () => {
  await act(() => root.unmount());
  container.remove();
});

describe('신고 모달의 작성하던 사유', () => {
  it.each([
    ['취소', () => click(dialog()!, '취소')],
    ['Esc', () => act(async () => void dialog()!.dispatchEvent(new Event('close')))],
    [
      '바깥 클릭',
      () =>
        act(async () => {
          dialog()!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
          dialog()!.click();
        }),
    ],
  ])('%s로 닫았다 열면 남고, 다른 댓글과 글에는 보이지 않는다', async (_way, close) => {
    await openReport(1);
    await write('댓글A 사유');
    await close();
    expect(dialog()).toBeNull();

    for (const other of [0, 2]) {
      await openReport(other);
      expect(reason().value).toBe('');
      expect(dialog()!.textContent).not.toContain(NOTICE);
      await click(dialog()!, '취소');
    }
    await openReport(1);
    expect(reason().value).toBe('댓글A 사유');
    expect(dialog()!.textContent).toContain(NOTICE);
  });

  it.each([
    ['글', 0, mocks.reportPost],
    ['댓글', 1, mocks.reportComment],
  ])('%s 신고에 실패하면 사유가 남고, 성공하면 지운다', async (_name, index, report) => {
    report.mockRejectedValueOnce(new Error('실패')).mockResolvedValue({ ok: true });
    await openReport(index);
    await write('광고예요');
    await click(dialog()!, '신고');
    expect(dialog()!.textContent).toContain('신고하지 못했습니다');
    await click(dialog()!, '취소');

    await openReport(index);
    expect(reason().value).toBe('광고예요');
    expect(dialog()!.textContent).not.toContain('신고하지 못했습니다');
    await click(dialog()!, '신고');
    expect(dialog()!.textContent).toContain('신고가 접수되었습니다.');
    await click(dialog()!, '확인');

    await openReport(index);
    expect(reason().value).toBe('');
    expect(dialog()!.textContent).not.toContain(NOTICE);
  });
});
