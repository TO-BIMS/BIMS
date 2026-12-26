import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { signOut } from '@/api/auth';
import { ApiError } from '@/api/core';
import { getMe, updateMe, withdraw } from '@/api/me';
import { requestMemberUpload, uploadToPresignedUrl } from '@/api/uploads';
import { commentKeys, meKeys, postKeys } from '@/lib/query/query-key';
import type { Me } from '@/lib/schema/me';

import { MyPage } from './my-page';

vi.mock('@/api/auth', () => ({ signIn: vi.fn(), signOut: vi.fn(), signUp: vi.fn() }));
vi.mock('@/api/uploads', () => ({
  requestMemberUpload: vi.fn(),
  uploadToPresignedUrl: vi.fn(),
}));
vi.mock('@/api/me', () => ({ getMe: vi.fn(), updateMe: vi.fn(), withdraw: vi.fn() }));

const me: Me = {
  id: '64b0000000000000000000a1',
  email: 'demo@example.com',
  nickname: '베카',
  image: null,
  badges: ['FE 16', 'FE 15'],
  status: 'ACTIVE',
  ban: null,
  isDemo: false,
};

const assign = vi.fn();
let container: HTMLDivElement;
let root: Root;
let queryClient: QueryClient;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 showModal과 페이지 이동이 없다
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  const fakeLocation = { assign };
  vi.stubGlobal(
    'window',
    new Proxy(window, {
      get: (target, key) => (key === 'location' ? fakeLocation : Reflect.get(target, key)),
    }),
  );
});
afterAll(() => {
  vi.unstubAllGlobals();
});
beforeEach(() => {
  vi.resetAllMocks();
  queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const render = (user: Me | null = me) =>
  act(async () => {
    queryClient.setQueryData(meKeys.all, user);
    root.render(
      <QueryClientProvider client={queryClient}>
        <MyPage />
      </QueryClientProvider>,
    );
  });
// 모달은 container 밖(body)에 뜬다
const button = (text: string) =>
  [...document.querySelectorAll('button')].find((element) => element.textContent === text);
const click = (text: string) => act(async () => button(text)!.click());
const field = (name: string) => document.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
const fill = (name: string, value: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
      field(name),
      value,
    );
    field(name).dispatchEvent(new Event('input', { bubbles: true }));
  });
const errorOf = (name: string) =>
  document.getElementById(field(name).getAttribute('aria-describedby')?.split(' ')[0] ?? '')
    ?.textContent;
const status = () => container.querySelector('[role="status"]')?.textContent;
const seedBoardCache = () => {
  queryClient.setQueryData(postKeys.detail('post-1'), {});
  queryClient.setQueryData(commentKeys.list('post-1'), {});
};
const expectBoardCacheInvalidated = () => {
  expect(queryClient.getQueryState(postKeys.detail('post-1'))?.isInvalidated).toBe(true);
  expect(queryClient.getQueryState(commentKeys.list('post-1'))?.isInvalidated).toBe(true);
};
const apiError = (httpStatus: number, code: string, message: string) =>
  new ApiError(httpStatus, { code, message });
const unauthenticated = () => apiError(401, 'UNAUTHENTICATED', '로그인이 필요합니다.');

describe('마이페이지 정보', () => {
  it('이메일과 모든 기수를 보여 주고 전화번호·성별은 없다', async () => {
    await render();
    expect(container.textContent).toContain(me.email);
    for (const badge of me.badges) expect(container.textContent).toContain(badge);
    expect(container.textContent).toContain('합격 메일의 초대 링크에서 수강을 확정한 기수입니다.');
    expect(container.textContent).not.toMatch(/전화번호|성별/);
  });

  it('기수가 없으면 참여 기수 영역을 그리지 않는다', async () => {
    await render({ ...me, badges: [] });
    expect(container.textContent).not.toContain('참여 기수');
    expect(container.textContent).not.toContain('초대 링크');
  });

  it('데모 계정은 탈퇴를 숨기고 로그아웃은 보여 준다', async () => {
    await render({ ...me, isDemo: true });
    expect(container.textContent).not.toContain('탈퇴');
    expect(button('로그아웃')).toBeDefined();
  });

  it('회원 정보가 비면(세션 만료) 로그인으로 보낸다', async () => {
    await render(null);
    expect(assign).toHaveBeenCalledWith('/login?returnTo=/mypage');
    expect(getMe).not.toHaveBeenCalled();
  });

  it('회원 조회가 실패하면 로그인으로 보내지 않고 다시 시도하게 한다', async () => {
    vi.mocked(getMe).mockRejectedValueOnce(apiError(500, 'INTERNAL', '일시적인 오류'));
    vi.mocked(getMe).mockResolvedValueOnce(me);
    await act(async () =>
      root.render(
        <QueryClientProvider client={queryClient}>
          <MyPage />
        </QueryClientProvider>,
      ),
    );
    await vi.waitFor(() => expect(container.textContent).toContain('일시적인 오류'));
    expect(assign).not.toHaveBeenCalled();

    await click('다시 시도');
    await vi.waitFor(() => expect(container.textContent).toContain(me.email));
  });
});

describe('닉네임', () => {
  it('바뀌지 않았거나 공백만 다르면 버튼을 막는다', async () => {
    await render();
    expect(button('닉네임 저장')!.disabled).toBe(true);
    await fill('nickname', ' 베카 ');
    expect(button('닉네임 저장')!.disabled).toBe(true);
    await fill('nickname', '새이름');
    expect(button('닉네임 저장')!.disabled).toBe(false);
  });

  it('규칙에 맞지 않으면 보내지 않는다', async () => {
    await render();
    await fill('nickname', '가');
    await click('닉네임 저장');
    expect(errorOf('nickname')).toBe('닉네임은 2~12자로 입력해 주세요.');
    expect(updateMe).not.toHaveBeenCalled();
  });

  it('저장하면 닉네임만 보내고 회원 정보와 글·댓글 캐시를 갱신한다', async () => {
    vi.mocked(updateMe).mockResolvedValue({ ...me, nickname: '새이름' });
    await render();
    seedBoardCache();
    await fill('nickname', '새이름');
    await click('닉네임 저장');

    await vi.waitFor(() => expect(status()).toBe('닉네임을 저장했습니다.'));
    expect(vi.mocked(updateMe).mock.calls[0]?.[0]).toEqual({ nickname: '새이름' });
    expect(queryClient.getQueryData<Me>(meKeys.all)?.nickname).toBe('새이름');
    expectBoardCacheInvalidated();
    expect(button('닉네임 저장')!.disabled).toBe(true);
  });

  const receive = async (nickname: string) => {
    await act(async () => queryClient.setQueryData(meKeys.all, { ...me, nickname }));
    await act(async () => new Promise((resolve) => setTimeout(resolve, 20)));
  };

  it('새 회원 정보가 오면 입력칸도 바뀌고 버튼은 막혀 있다', async () => {
    await render();
    await receive('다른곳');
    expect(field('nickname').value).toBe('다른곳');
    expect(button('닉네임 저장')!.disabled).toBe(true);
  });

  it('고치던 닉네임은 새 회원 정보가 와도 남는다', async () => {
    await render();
    await fill('nickname', '입력중');
    await receive('다른곳');
    expect(field('nickname').value).toBe('입력중');
    expect(button('닉네임 저장')!.disabled).toBe(false);
  });

  it('저장한 뒤에도 새 회원 정보를 따라간다', async () => {
    vi.mocked(updateMe).mockResolvedValue({ ...me, nickname: '새이름' });
    await render();
    await fill('nickname', ' 새이름 ');
    await click('닉네임 저장');
    await vi.waitFor(() => expect(status()).toBe('닉네임을 저장했습니다.'));
    expect(field('nickname').value).toBe('새이름');

    await receive('다른곳');
    expect(field('nickname').value).toBe('다른곳');
  });

  it('저장하는 동안 다시 입력한 닉네임은 지우지 않는다', async () => {
    let finish = (_: Me) => {};
    vi.mocked(updateMe).mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    await render();
    await fill('nickname', '새이름');
    await click('닉네임 저장');
    await vi.waitFor(() => expect(updateMe).toHaveBeenCalled());
    await fill('nickname', '또다른');
    await act(async () => finish({ ...me, nickname: '새이름' }));
    await vi.waitFor(() => expect(button('닉네임 저장')?.disabled).toBe(false));
    expect(field('nickname').value).toBe('또다른');
  });

  it('중복이면 서버 문구를 입력칸 아래에 보여 준다', async () => {
    const message = '이미 사용 중인 닉네임입니다.';
    vi.mocked(updateMe).mockRejectedValue(apiError(409, 'NICKNAME_TAKEN', message));
    await render();
    await fill('nickname', '새이름');
    await click('닉네임 저장');
    await vi.waitFor(() => expect(errorOf('nickname')).toBe(message));
  });

  it('401이면 로그인으로 보낸다', async () => {
    vi.mocked(updateMe).mockRejectedValue(unauthenticated());
    await render();
    await fill('nickname', '새이름');
    await click('닉네임 저장');
    await vi.waitFor(() => expect(assign).toHaveBeenCalledWith('/login?returnTo=/mypage'));
  });
});

describe('프로필 이미지', () => {
  const withImage = { ...me, image: 'https://files.example.com/profile/a.webp' };

  it('이미지가 없으면 삭제 버튼이 없고 첫 글자를 보여 준다', async () => {
    await render();
    expect(button('이미지 삭제')).toBeUndefined();
    expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe('베');
  });

  it('삭제하면 null을 보내고 글·댓글 캐시를 비우며, 입력 중인 닉네임은 그대로 둔다', async () => {
    vi.mocked(updateMe).mockResolvedValue(me);
    await render(withImage);
    seedBoardCache();
    await fill('nickname', '입력중');
    await click('이미지 삭제');

    await vi.waitFor(() => expect(container.querySelector('img')).toBeNull());
    expect(vi.mocked(updateMe).mock.calls[0]?.[0]).toEqual({ image: null });
    expectBoardCacheInvalidated();
    expect(field('nickname').value).toBe('입력중');
  });
});

describe('프로필 이미지 변경', () => {
  const file = new File(['x'], 'me.png', { type: 'image/png' });
  const issued = {
    uploadUrl: 'https://r2.example.com/put',
    key: 'temp/a.png',
    publicUrl: 'https://files.example.com/temp/a.png',
    expiresAt: '2027-01-08T00:00:00.000Z',
  };
  const choose = (picked: File) =>
    act(async () => {
      const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
      Object.defineProperty(input, 'files', { value: [picked], configurable: true });
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });

  it.each([
    [
      '형식',
      new File(['x'], 'a.pdf', { type: 'application/pdf' }),
      'jpg, png, webp, gif 이미지만 올릴 수 있습니다',
    ],
    [
      '크기',
      new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'a.png', { type: 'image/png' }),
      '5MB 이하 이미지만 올릴 수 있습니다',
    ],
  ])('%s가 맞지 않으면 보내지 않는다', async (_name, picked, message) => {
    await render();
    await choose(picked);
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(message);
    expect(requestMemberUpload).not.toHaveBeenCalled();
  });

  it('발급 → R2 → 저장 순서로 보내고 글·댓글 캐시를 비우며, 입력 중인 닉네임은 그대로 둔다', async () => {
    let finishUpload = () => {};
    vi.mocked(requestMemberUpload).mockResolvedValue(issued);
    vi.mocked(uploadToPresignedUrl).mockReturnValue(
      new Promise((resolve) => {
        finishUpload = resolve;
      }),
    );
    vi.mocked(updateMe).mockResolvedValue({
      ...me,
      image: 'https://files.example.com/profile/a.png',
    });
    await render({ ...me, image: 'https://files.example.com/profile/old.png' });
    seedBoardCache();
    await fill('nickname', '입력중');
    await choose(file);

    await vi.waitFor(() => expect(button('올리는 중…')?.disabled).toBe(true));
    expect(button('이미지 삭제')!.disabled).toBe(true);
    expect(vi.mocked(requestMemberUpload).mock.calls).toEqual([
      [{ purpose: 'PROFILE', fileName: 'me.png', mime: 'image/png', size: 1 }],
    ]);
    await vi.waitFor(() =>
      expect(uploadToPresignedUrl).toHaveBeenCalledWith(issued.uploadUrl, file),
    );
    expect(updateMe).not.toHaveBeenCalled();

    await act(async () => finishUpload());
    await vi.waitFor(() =>
      expect(container.querySelector('img')?.getAttribute('src')).toContain('profile/a.png'),
    );
    expect(vi.mocked(updateMe).mock.calls[0]?.[0]).toEqual({ image: issued.key });
    expectBoardCacheInvalidated();
    expect(field('nickname').value).toBe('입력중');
  });

  it('R2에 올리다 실패하면 안내하고 저장하지 않는다', async () => {
    vi.mocked(requestMemberUpload).mockResolvedValue(issued);
    vi.mocked(uploadToPresignedUrl).mockRejectedValue(new Error('403'));
    await render();
    await choose(file);
    await vi.waitFor(() =>
      expect(container.querySelector('[role="alert"]')?.textContent).toBe(
        '이미지를 올리지 못했습니다. 다시 시도해 주세요.',
      ),
    );
    expect(updateMe).not.toHaveBeenCalled();
  });

  it('밴 회원처럼 서버가 거절하면 서버 문구를 보여 준다', async () => {
    vi.mocked(requestMemberUpload).mockRejectedValue(
      apiError(403, 'BANNED', '커뮤니티 이용이 제한되었습니다.'),
    );
    await render();
    await choose(file);
    await vi.waitFor(() =>
      expect(container.querySelector('[role="alert"]')?.textContent).toBe(
        '커뮤니티 이용이 제한되었습니다.',
      ),
    );
  });

  it('발급에서 401이면 로그인으로 보낸다', async () => {
    vi.mocked(requestMemberUpload).mockRejectedValue(unauthenticated());
    await render();
    await choose(file);
    await vi.waitFor(() => expect(assign).toHaveBeenCalledWith('/login?returnTo=/mypage'));
  });
});

describe('로그아웃', () => {
  it('성공하면 홈을 새로 연다', async () => {
    await render();
    await click('로그아웃');
    await vi.waitFor(() => expect(assign).toHaveBeenCalledWith('/'));
  });

  it('실패하면 안내하고 이동하지 않는다', async () => {
    vi.mocked(signOut).mockRejectedValue(apiError(500, 'INTERNAL', ''));
    await render();
    await click('로그아웃');
    await vi.waitFor(() => expect(container.textContent).toContain('일시적인 오류가 발생했습니다'));
    expect(assign).not.toHaveBeenCalled();
  });
});

describe('회원 탈퇴', () => {
  const openModal = async () => {
    await render();
    await click('회원 탈퇴');
  };
  const doneTitle = () => container.querySelector('h1');

  it('비밀번호를 비우면 보내지 않는다', async () => {
    await openModal();
    await click('탈퇴하기');
    expect(errorOf('password')).toBe('비밀번호를 입력해 주세요.');
    expect(withdraw).not.toHaveBeenCalled();
  });

  it('닫았다 열면 비밀번호가 비어 있다', async () => {
    await openModal();
    await fill('password', 'pass1234');
    await click('취소');
    await click('회원 탈퇴');
    expect(document.querySelector<HTMLInputElement>('dialog input[name="password"]')!.value).toBe(
      '',
    );
  });

  it('비밀번호가 틀리면 입력칸 아래에 보여 주고 다시 보낼 수 있다', async () => {
    const message = '비밀번호가 올바르지 않습니다.';
    vi.mocked(withdraw).mockRejectedValue(apiError(400, 'INVALID_PASSWORD', message));
    await openModal();
    await fill('password', 'wrong');
    await click('탈퇴하기');
    await vi.waitFor(() => expect(errorOf('password')).toBe(message));

    await vi.waitFor(() => expect(button('탈퇴하기')!.disabled).toBe(false));
    await click('탈퇴하기');
    expect(withdraw).toHaveBeenCalledTimes(2);
  });

  it('다른 오류는 모달 안에 보여 준다', async () => {
    vi.mocked(withdraw).mockRejectedValue(apiError(500, 'INTERNAL', '일시적인 오류'));
    await openModal();
    await fill('password', 'pass1234');
    await click('탈퇴하기');
    await vi.waitFor(() =>
      expect(document.querySelector('dialog [role="alert"]')?.textContent).toBe('일시적인 오류'),
    );
  });

  it('연달아 눌러도 한 번만 보내고, 요청 중에는 취소할 수 없으며 끝나면 완료 화면이 나온다', async () => {
    let finish = () => {};
    vi.mocked(withdraw).mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    await openModal();
    await fill('password', 'pass1234');
    await act(async () => {
      button('탈퇴하기')!.click();
      button('탈퇴하기')!.click();
    });
    await vi.waitFor(() => expect(button('탈퇴 중…')?.disabled).toBe(true));
    expect(vi.mocked(withdraw).mock.calls.map(([request]) => request)).toEqual([
      { password: 'pass1234' },
    ]);

    expect(button('취소')!.disabled).toBe(true);

    await act(async () => finish());
    await vi.waitFor(() => expect(doneTitle()?.textContent).toBe('탈퇴가 완료되었습니다'));
    expect(document.activeElement).toBe(doneTitle());
    expect(queryClient.getQueryData(meKeys.all)).toBeNull();
    expect(assign).not.toHaveBeenCalled();

    await click('홈으로');
    expect(assign).toHaveBeenCalledWith('/');
  });

  it('401이면 로그인으로 보낸다', async () => {
    vi.mocked(withdraw).mockRejectedValue(unauthenticated());
    await openModal();
    await fill('password', 'pass1234');
    await click('탈퇴하기');
    await vi.waitFor(() => expect(assign).toHaveBeenCalledWith('/login?returnTo=/mypage'));
  });
});
