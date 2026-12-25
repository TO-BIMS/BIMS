import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import type { PostDetail as PostDetailData } from '@/lib/schema/board';

import { PostDetail } from './post-detail';

// 글 삭제는 응답을 기다려 성공했을 때만 목록으로 이동하는지 확인한다(코드리뷰 4번).
// 데이터·변경 훅은 가짜로 바꾸고, 삭제 결과는 테스트마다 mocks.deleteResult로 정한다
const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  deleteResult: (): Promise<void> => Promise.resolve(),
  // 신고 버튼 테스트는 글 주인·밴 여부를 바꿔 본다
  isMine: true,
  author: {} as Partial<PostDetailData['author']>,
  user: { canWrite: true, isLoggedIn: true, isBanned: false, isPending: false },
}));

const myPost: PostDetailData = {
  id: '64b0000000000000000000a1',
  title: '내 글',
  author: { nickname: '데모수강생', badges: [], withdrawn: false, image: null },
  commentCount: 0,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  contentHtml: '<p>본문</p>',
  imageKeys: [],
  isMine: true,
};

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock('@/hooks/auth', () => ({ useCurrentUser: () => mocks.user }));

vi.mock('@/hooks/board', () => ({
  usePost: () => ({
    data: { ...myPost, isMine: mocks.isMine, author: { ...myPost.author, ...mocks.author } },
    isPending: false,
    isError: false,
  }),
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
  await act(async () => buttonIn(document.querySelector('dialog')!, '삭제').click());
};

beforeAll(() => {
  // React에 테스트 환경임을 알려 act 경고를 끈다
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에 없는 <dialog> 모달 메서드만 흉내 낸다
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
});
beforeEach(() => {
  mocks.push.mockClear();
  mocks.isMine = true;
  mocks.author = {};
  mocks.user = { canWrite: true, isLoggedIn: true, isBanned: false, isPending: false };
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('PostDetail 글 삭제', () => {
  it('확인창의 첫 초점은 취소에 둔다(Enter로 바로 지워지지 않게)', () => {
    act(() => root.render(<PostDetail postId={myPost.id} />));
    act(() => buttonIn(container.querySelector('article')!, '삭제').click());
    const dialog = document.querySelector('dialog')!;
    expect(buttonIn(dialog, '취소').hasAttribute('autofocus')).toBe(true);
    expect(buttonIn(dialog, '삭제').hasAttribute('autofocus')).toBe(false);
  });

  it('삭제에 성공하면 목록으로 이동한다', async () => {
    mocks.deleteResult = () => Promise.resolve();
    await deletePost();
    expect(mocks.push).toHaveBeenCalledWith('/board');
  });

  it('삭제에 실패하면 목록으로 이동하지 않고 확인창을 닫는다', async () => {
    mocks.deleteResult = () => Promise.reject(new Error('삭제 실패'));
    await deletePost();
    expect(mocks.push).not.toHaveBeenCalled();
    // Modal은 닫히면 dialog가 사라진다
    expect(document.querySelector('dialog')).toBeNull();
  });
});

// SPEC: 10 신고는 남의 글만, 밴 회원은 신고할 수 없다
describe('PostDetail 신고 버튼', () => {
  const hasReportButton = () => {
    act(() => root.render(<PostDetail postId={myPost.id} />));
    return Boolean(buttonIn(container.querySelector('article')!, '신고'));
  };

  it('내 글에는 신고 버튼이 없다', () => {
    expect(hasReportButton()).toBe(false);
  });

  it('남의 글에는 신고 버튼이 있다', () => {
    mocks.isMine = false;
    expect(hasReportButton()).toBe(true);
  });

  it('밴 회원에게는 남의 글이어도 신고 버튼이 없다', () => {
    mocks.isMine = false;
    mocks.user = { canWrite: false, isLoggedIn: true, isBanned: true, isPending: false };
    expect(hasReportButton()).toBe(false);
  });

  it('로그인 확인 중에는 신고 버튼을 보이지 않는다', () => {
    mocks.isMine = false;
    mocks.user = { canWrite: false, isLoggedIn: false, isBanned: false, isPending: true };
    expect(hasReportButton()).toBe(false);
  });
});

describe('PostDetail 작성자 프로필', () => {
  it.each([
    ['이미지가 있으면 이미지', { image: 'https://files.example.com/profile/a.webp' }, null],
    ['이미지가 없으면 첫 글자', {}, '데'],
    ['탈퇴한 사용자는 "?"', { nickname: null, withdrawn: true }, '?'],
  ])('%s를 보여 준다', (_name, author, letter) => {
    mocks.author = author;
    act(() => root.render(<PostDetail postId={myPost.id} />));
    const area = container.querySelector('article')!;
    expect(area.querySelector('img')?.getAttribute('src')).toBe(mocks.author.image);
    expect(area.querySelector('span[aria-hidden]')?.textContent ?? null).toBe(letter);
  });
});
