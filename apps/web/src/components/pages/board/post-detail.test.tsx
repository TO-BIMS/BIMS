import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import type { PostDetail as PostDetailData } from '@/lib/schema/board';

import { PostDetail } from './post-detail';

// 글 삭제는 응답을 기다려 성공했을 때만 목록으로 이동하는지 확인한다(코드리뷰 4번).
// 데이터·변경 훅은 가짜로 바꾸고, 삭제 결과는 테스트마다 mocks.deleteResult로 정한다
const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  deleteResult: (): Promise<void> => Promise.resolve(),
}));

const myPost: PostDetailData = {
  id: '64b0000000000000000000a1',
  title: '내 글',
  author: { nickname: '데모수강생', badges: [], withdrawn: false },
  commentCount: 0,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  contentHtml: '<p>본문</p>',
  imageKeys: [],
  isMine: true,
};

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push }),
  notFound: vi.fn(),
}));

vi.mock('@/hooks/auth', () => ({ useCurrentUser: () => ({ canWrite: true }) }));

vi.mock('@/hooks/board', () => ({
  usePost: () => ({ data: myPost, isPending: false, isError: false }),
  useReportPost: () => ({ mutateAsync: vi.fn() }),
  useDeletePost: () => ({
    mutate: vi.fn(),
    mutateAsync: () => mocks.deleteResult(),
    isPending: false,
    isError: false,
  }),
}));

// 삭제 흐름만 보려고 댓글 영역·본문은 비운다
vi.mock('./comment-section', () => ({ CommentSection: () => null }));
vi.mock('./post-content', () => ({ PostContent: () => null }));

let container: HTMLDivElement;
let root: Root;

const buttonIn = (parent: ParentNode, text: string) =>
  [...parent.querySelectorAll('button')].find((button) => button.textContent === text)!;

const deletePost = async () => {
  act(() => root.render(<PostDetail postId={myPost.id} />));
  act(() => buttonIn(container.querySelector('article')!, '삭제').click());
  await act(async () => buttonIn(container.querySelector('dialog')!, '삭제').click());
};

beforeAll(() => {
  // React에 테스트 환경임을 알려 act 경고를 끈다
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에 없는 <dialog> 모달 메서드만 흉내 낸다
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
  };
});
beforeEach(() => {
  mocks.push.mockClear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('PostDetail 글 삭제', () => {
  it('삭제에 성공하면 목록으로 이동한다', async () => {
    mocks.deleteResult = () => Promise.resolve();
    await deletePost();
    expect(mocks.push).toHaveBeenCalledWith('/board');
  });

  it('삭제에 실패하면 목록으로 이동하지 않고 확인창을 닫는다', async () => {
    mocks.deleteResult = () => Promise.reject(new Error('삭제 실패'));
    await deletePost();
    expect(mocks.push).not.toHaveBeenCalled();
    expect(container.querySelector('dialog')!.open).toBe(false);
  });
});
