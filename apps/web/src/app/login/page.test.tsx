import LoginPage from './page';

// 로그인 화면은 실제 세션이 있을 때만 내보낸다(03번, 2026-12-18 PM 결정)
const mocks = vi.hoisted(() => ({
  session: null as object | null,
  redirect: vi.fn((url: string) => {
    throw new Error(`redirect:${url}`);
  }),
}));

vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }));
vi.mock('@/components/pages/auth', () => ({ LoginForm: () => null }));
vi.mock('@/lib/auth', () => ({
  getMemberSession: async () => mocks.session,
  // 허용 목록 판정 자체는 packages/auth 테스트가 확인한다
  isSafeReturnTo: (url: string) => url === '/board/write' || url === 'https://qr.bims.kr/',
}));

const render = (returnTo?: string) => LoginPage({ searchParams: Promise.resolve({ returnTo }) });

describe('/login page', () => {
  beforeEach(() => {
    mocks.session = null;
    mocks.redirect.mockClear();
  });

  it('세션이 없으면(쿠키만 남은 만료 세션 포함) 폼에 허용된 returnTo를 넘긴다', async () => {
    const page = await render('https://qr.bims.kr/');
    expect(mocks.redirect).not.toHaveBeenCalled();
    expect(page.props.children.props).toEqual({ returnTo: 'https://qr.bims.kr/' });
  });

  it('허용되지 않은 returnTo는 / 로 바꾼다', async () => {
    const page = await render('https://evil.com');
    expect(page.props.children.props).toEqual({ returnTo: '/' });
  });

  it('로그인한 사용자는 허용된 returnTo로, 아니면 / 로 보낸다', async () => {
    mocks.session = { user: { id: 'u1' } };
    await expect(render('/board/write')).rejects.toThrow('redirect:/board/write');
    await expect(render('/\\evil.com')).rejects.toThrow('redirect:/');
  });
});
