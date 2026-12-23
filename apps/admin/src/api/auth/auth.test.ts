import { signIn } from './auth';

const signInEmail = vi.hoisted(() => vi.fn());
vi.mock('@repo/auth/client', () => ({ authClient: { signIn: { email: signInEmail } } }));

const request = { email: 'a@example.com', password: 'x' };

describe('관리자 signIn', () => {
  it('rememberMe 없이 보내고 성공하면 그대로 끝난다', async () => {
    signInEmail.mockResolvedValue({ data: {}, error: null });
    await expect(signIn(request)).resolves.toBeUndefined();
    expect(signInEmail).toHaveBeenCalledWith(request);
  });

  it('차단 429는 서버 문구와 retryAfterSec를 살린다', async () => {
    const error = { status: 429, code: 'RATE_LIMITED', message: '15분 후', retryAfterSec: 900 };
    signInEmail.mockResolvedValue({ data: null, error });
    await expect(signIn(request)).rejects.toMatchObject(error);
  });

  it('code가 없는 기본 제한 429도 RATE_LIMITED로 바꾼다', async () => {
    signInEmail.mockResolvedValue({ data: null, error: { status: 429, message: 'Too many' } });
    await expect(signIn(request)).rejects.toMatchObject({
      code: 'RATE_LIMITED',
      retryAfterSec: undefined,
    });
  });
});
