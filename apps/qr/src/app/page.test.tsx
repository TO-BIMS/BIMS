import { renderToStaticMarkup } from 'react-dom/server';

import { getMemberSession } from '@/lib/auth';
import { getQrMe } from '@/lib/server/attendance';

import HomePage from './page';

vi.mock('next/headers', () => ({ headers: async () => new Headers({ host: 'preview.test' }) }));
vi.mock('next/navigation', () => ({
  redirect: (url: string) => {
    throw new Error(`이동: ${url}`);
  },
}));
vi.mock('@/lib/auth', () => ({ getMemberSession: vi.fn() }));
vi.mock('@/lib/server/attendance', () => ({ getQrMe: vi.fn() }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe('qr page 접근 (08번)', () => {
  it('세션이 없으면 web 로그인으로 보내고 QR 주소로 돌아오게 한다', async () => {
    vi.stubEnv('APP_BASE_URL', 'https://bims.test');
    vi.stubEnv('QR_BASE_URL', 'https://qr.bims.test');
    vi.mocked(getMemberSession).mockResolvedValue(null);
    await expect(HomePage()).rejects.toThrow(
      '이동: https://bims.test/login?returnTo=https%3A%2F%2Fqr.bims.test',
    );
    expect(getQrMe).not.toHaveBeenCalled();
  });

  it('APP_BASE_URL이 없는 Preview에서는 이동하지 않고 안내를 보인다', async () => {
    vi.stubEnv('APP_BASE_URL', '');
    vi.mocked(getMemberSession).mockResolvedValue(null);
    expect(renderToStaticMarkup(await HomePage())).toContain('로그인이 필요합니다.');
    expect(getQrMe).not.toHaveBeenCalled();
  });

  it('로그인했으면 내 QR을 미리 불러오고, QR_BASE_URL이 없으면 요청 주소를 쓴다', async () => {
    vi.stubEnv('QR_BASE_URL', '');
    vi.mocked(getMemberSession).mockResolvedValue({ user: { id: 'u1' } } as Awaited<
      ReturnType<typeof getMemberSession>
    >);
    await HomePage();
    expect(getQrMe).toHaveBeenCalledWith('u1', 'http://preview.test');
  });
});
