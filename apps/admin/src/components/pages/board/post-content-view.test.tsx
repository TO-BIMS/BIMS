import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getAdminMe } from '@/api/admin-users';
import { deleteComment, deletePost, getPost, hidePost } from '@/api/board';
import { banMember } from '@/api/members';
import { postKeys } from '@/lib/query/query-key';
import type { AdminMe } from '@/lib/schema/admin-users';
import type { AdminBoardAuthor, AdminPostDetail } from '@/lib/schema/board';

import { PostContentView } from './post-content-view';

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('@/api/admin-users', () => ({ getAdminMe: vi.fn() }));
vi.mock('@/api/members', () => ({ banMember: vi.fn() }));
vi.mock('@/api/board', () => ({
  deleteComment: vi.fn(),
  deletePost: vi.fn(),
  getPost: vi.fn(),
  hidePost: vi.fn(),
  unhidePost: vi.fn(),
}));

const author: AdminBoardAuthor = {
  userId: '64b0000000000000000000a1',
  nickname: '작성자',
  email: 'author@example.com',
  badges: [],
  withdrawn: false,
  status: 'ACTIVE',
};
const post: AdminPostDetail = {
  id: '64b0000000000000000000c1',
  title: '글 제목',
  author,
  commentCount: 1,
  hiddenAt: null,
  createdAt: '2026-12-19T01:00:00.000Z',
  updatedAt: '2026-12-19T01:00:00.000Z',
  contentHtml: '<p onclick="alert(1)">안전한 본문</p><script>alert(1)</script>',
  comments: [
    {
      id: '64b0000000000000000000d1',
      content: '<b>평문 댓글</b>',
      author,
      hiddenAt: '2026-12-19T02:00:00.000Z',
      createdAt: '2026-12-19T01:30:00.000Z',
    },
  ],
};

const me: AdminMe = {
  id: '64b0000000000000000000f1',
  email: 'admin@example.com',
  name: '데모 관리자',
  role: 'manager',
  isDemo: true,
  permissions: ['BOARD', 'MEMBERS'],
};
const listHref = '/cms/board?tab=comments&q=abc&page=2';

let container: HTMLDivElement;
let root: Root;

const render = (commentId?: string) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  queryClient.setQueryData(postKeys.detail(post.id), post);
  act(() =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <PostContentView postId={post.id} commentId={commentId} listHref={listHref} />
      </QueryClientProvider>,
    ),
  );
};

const clickButton = (root: ParentNode, text: string) => {
  const button = [...root.querySelectorAll('button')].find((b) => b.textContent === text);
  return act(async () => button!.click());
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getAdminMe).mockResolvedValue(me);
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div');
  root = createRoot(container);
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
});
afterEach(() => act(() => root.unmount()));

describe('PostContentView: 게시글·댓글 상세 페이지 (10번)', () => {
  it('본문의 위험한 HTML은 지우고 그린다', () => {
    render();
    expect(container.textContent).toContain('안전한 본문');
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('[onclick]')).toBeNull();
  });

  it('댓글은 HTML로 그리지 않고, 숨긴 댓글에는 "숨김"을 보여 준다', () => {
    render();
    const comment = container.querySelector('li')!;
    expect(comment.textContent).toContain('<b>평문 댓글</b>');
    expect(comment.textContent).toContain('숨김');
  });

  it('숨김을 누르면 이 글을 숨기고 상태를 새로 받는다', async () => {
    render();
    vi.mocked(hidePost).mockResolvedValue({ ok: true });
    vi.mocked(getPost).mockResolvedValue({ ...post, hiddenAt: '2026-12-24T01:00:00.000Z' });

    await clickButton(container, '숨김');
    expect(hidePost).toHaveBeenCalledWith(post.id);
    await vi.waitFor(() => expect(container.textContent).toContain('숨김 해제'));
  });

  it('삭제하면 보던 목록으로 간다', async () => {
    render();
    vi.mocked(deletePost).mockResolvedValue({ ok: true });
    vi.mocked(getPost).mockRejectedValue(new Error('게시글을 찾을 수 없습니다.'));

    await clickButton(container, '삭제');
    expect(deletePost).not.toHaveBeenCalled();
    await clickButton(document.querySelector('dialog')!, '삭제');
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith(listHref));
    expect(deletePost).toHaveBeenCalledWith(post.id);
  });

  it('댓글로 들어오면 맨 위에 그 댓글이 나오고 목록에서 강조하며, 삭제하면 보던 목록으로 간다', async () => {
    const comment = post.comments[0]!;
    render(comment.id);
    expect(container.querySelector('dt')?.textContent).toBe('달린 글');
    expect(container.querySelectorAll('li[aria-current="true"]')).toHaveLength(1);
    expect(container.textContent).toContain('안전한 본문');

    // 지운 뒤에 받은 글에는 그 댓글이 없어 카드가 먼저 사라진다
    vi.mocked(deleteComment).mockResolvedValue({ ok: true });
    vi.mocked(getPost).mockResolvedValue({ ...post, comments: [] });
    await clickButton(container, '삭제');
    await clickButton(document.querySelector('dialog')!, '삭제');
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith(listHref));
    expect(deleteComment).toHaveBeenCalledWith(comment.id);
  });

  it('"회원 차단"은 MEMBERS 권한이 있을 때만 보인다', async () => {
    render();
    await vi.waitFor(() => expect(container.textContent).toContain('회원 차단'));

    act(() => root.unmount());
    root = createRoot(container);
    vi.mocked(getAdminMe).mockResolvedValue({ ...me, permissions: ['BOARD'] });
    render();
    await act(async () => {});
    expect(getAdminMe).toHaveBeenCalledTimes(2);
    expect(container.textContent).not.toContain('회원 차단');
  });

  it('다른 관리자가 먼저 밴해 실패하면 버튼은 사라져도 모달에 안내가 남는다', async () => {
    render();
    await vi.waitFor(() => expect(container.textContent).toContain('회원 차단'));
    vi.mocked(banMember).mockRejectedValue(new Error('이미 이용이 제한된 회원입니다.'));
    vi.mocked(getPost).mockResolvedValue({ ...post, author: { ...author, status: 'BANNED' } });

    await clickButton(container, '회원 차단');
    const dialog = document.querySelector('dialog')!;
    const reason = dialog.querySelector('textarea')!;
    await act(async () => {
      // React가 입력을 알아채도록 원래 setter로 넣는다
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(
        reason,
        '광고 글 반복',
      );
      reason.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await clickButton(dialog, '회원 차단');
    await vi.waitFor(() => expect(container.textContent).not.toContain('회원 차단'));
    expect(document.querySelector('dialog')?.textContent).toContain(
      '이미 이용이 제한된 회원입니다.',
    );
  });

  it('이미 지운 댓글이면 안내를 보여 준다', () => {
    render('64b0000000000000000000ff');
    expect(container.textContent).toContain('삭제된 댓글입니다.');
  });
});
