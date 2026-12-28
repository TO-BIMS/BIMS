import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ApiError } from '@/api/core';
import type { BoardComment } from '@/lib/schema/board';

import { CommentSection } from './comment-section';

// 댓글 삭제 확인창이 응답을 받은 뒤에 닫히는지 확인한다(코드리뷰 4번).
// 데이터·변경 훅은 가짜로 바꾸고, 삭제 응답은 respond()를 부를 때 온다
const mocks = vi.hoisted(() => ({
  respond: () => {},
  author: {} as Partial<BoardComment['author']>,
  isMine: true,
  isUserPending: false,
  createError: null as Error | null,
}));

const myComment: BoardComment = {
  id: '64b0000000000000000000c1',
  content: '내 댓글',
  author: { nickname: '데모수강생', badges: [], withdrawn: false, image: null },
  isMine: true,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

vi.mock('@/hooks/auth', () => ({
  useCurrentUser: () => ({ canWrite: true, isLoggedIn: true, isPending: mocks.isUserPending }),
}));

vi.mock('@/hooks/board', () => ({
  useComments: () => ({
    data: [
      { ...myComment, isMine: mocks.isMine, author: { ...myComment.author, ...mocks.author } },
    ],
    isPending: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useCreateComment: () => ({
    mutate: vi.fn(),
    isPending: false,
    isError: mocks.createError !== null,
    error: mocks.createError,
  }),
  useEditComment: () => ({ mutate: vi.fn(), isPending: false }),
  useReportComment: () => ({ mutateAsync: vi.fn() }),
  useDeleteComment: () => ({
    mutate: vi.fn(),
    mutateAsync: () =>
      new Promise<void>((resolve) => {
        mocks.respond = resolve;
      }),
    isPending: false,
    isError: false,
  }),
}));

let container: HTMLDivElement;
let root: Root;

// Modal은 body에 포털로 뜨고, 닫히면 dialog가 사라진다
const dialog = () => document.querySelector('dialog');
const buttonIn = (parent: ParentNode, text: string) =>
  [...parent.querySelectorAll('button')].find((button) => button.textContent === text)!;

beforeAll(() => {
  // React에 테스트 환경임을 알려 act 경고를 끈다
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에 없는 <dialog> 모달 메서드만 흉내 낸다
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
});
beforeEach(() => {
  mocks.author = {};
  mocks.isMine = true;
  mocks.isUserPending = false;
  mocks.createError = null;
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('CommentSection 댓글 삭제', () => {
  it('삭제 응답이 오기 전에는 확인창이 열려 있고, 응답을 받은 뒤 닫힌다', async () => {
    act(() => root.render(<CommentSection postId="64b0000000000000000000a1" />));
    const list = container.querySelector('ul')!;

    act(() => buttonIn(list, '삭제').click());
    expect(dialog()?.open).toBe(true);
    await act(async () => buttonIn(dialog()!, '삭제').click());
    expect(dialog()?.open).toBe(true);

    await act(async () => mocks.respond());
    expect(dialog()).toBeNull();
  });
});

describe('CommentSection 작성자 프로필', () => {
  it.each([
    ['이미지가 있으면 이미지', { image: 'https://files.example.com/profile/a.webp' }, null],
    ['이미지가 없으면 첫 글자', {}, '데'],
    ['탈퇴한 사용자는 "?"', { nickname: null, withdrawn: true }, '?'],
  ])('%s를 보여 준다', (_name, author, letter) => {
    mocks.author = author;
    act(() => root.render(<CommentSection postId="64b0000000000000000000a1" />));
    const area = container.querySelector('ul')!;
    expect(area.querySelector('img')?.getAttribute('src')).toBe(mocks.author.image);
    expect(area.querySelector('span[aria-hidden]')?.textContent ?? null).toBe(letter);
  });
});

describe('CommentSection 댓글 등록 실패', () => {
  const limited = '댓글은 10분에 10개까지 쓸 수 있습니다. 3분 후 다시 시도해 주세요.';
  it.each([
    [
      '횟수 제한이면 서버 문구',
      new ApiError(429, { code: 'RATE_LIMITED', message: limited }),
      limited,
    ],
    ['그 밖의 실패면 기본 문구', new Error('network'), '댓글을 등록하지 못했습니다.'],
  ])('%s를 보여 준다', (_name, error, message) => {
    mocks.createError = error;
    act(() => root.render(<CommentSection postId="64b0000000000000000000a1" />));
    expect(container.querySelector('form')!.textContent).toContain(message);
  });
});

describe('CommentSection 신고 버튼', () => {
  it.each([
    ['로그인 확인 중에는 보이지 않는다', true, false],
    ['확인이 끝나면 남의 댓글에 보인다', false, true],
  ])('%s', (_name, isUserPending, expected) => {
    mocks.isMine = false;
    mocks.isUserPending = isUserPending;
    act(() => root.render(<CommentSection postId="64b0000000000000000000a1" />));
    expect(Boolean(buttonIn(container.querySelector('ul')!, '신고'))).toBe(expected);
  });
});
