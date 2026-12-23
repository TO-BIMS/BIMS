import LoginPage from './page';

const mocks = vi.hoisted(() => ({
  session: null as object | null,
  redirect: vi.fn((url: string) => {
    throw new Error(`redirect:${url}`);
  }),
}));

vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }));
vi.mock('@/components/pages/auth', () => ({ LoginForm: () => null }));
vi.mock('@/lib/auth', () => ({ getAdminSession: async () => mocks.session }));

describe('/login page', () => {
  it('세션이 없으면(쿠키만 남은 만료 세션 포함) 로그인 화면을 보여 준다', async () => {
    mocks.session = null;
    await LoginPage();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it('이미 로그인했으면 / 로 보낸다', async () => {
    mocks.session = { user: { id: 'a1' } };
    await expect(LoginPage()).rejects.toThrow('redirect:/');
  });
});
