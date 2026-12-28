import { ApiError } from '@repo/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';

import { getMemberSession, type MemberSession } from '@/lib/auth';
import type { InviteInfo } from '@/lib/schema/invites';
import { getInviteInfo } from '@/lib/server/invites';

import InvitePage from './page';

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('@/lib/auth', () => ({ getMemberSession: vi.fn() }));
vi.mock('@/lib/server/invites', () => ({ getInviteInfo: vi.fn() }));

const CODE = 'test_code-1';
const session = { user: { id: 'user-1', name: '베카' } } as MemberSession;
const invite: InviteInfo = {
  state: 'VALID',
  cohortName: 'FE 16기',
  cohortBadge: 'FE 16',
  expiresAt: '2027-01-08T00:00:00.000Z',
  linkedToMe: false,
  needsEmailCode: true,
};

const open = async () => {
  const page = await InvitePage({
    params: Promise.resolve({ code: CODE }),
    searchParams: Promise.resolve({}),
  });
  const container = document.createElement('div');
  container.innerHTML = renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>{page}</QueryClientProvider>,
  );
  return {
    text: container.textContent ?? '',
    title: container.querySelector('h1')?.textContent,
    links: [...container.querySelectorAll('a')].map((link) => link.getAttribute('href')),
    hasForm: container.querySelector('form') !== null,
  };
};

describe('/invite/[code]', () => {
  beforeEach(() => {
    vi.stubEnv('QR_BASE_URL', 'https://qr.example.com');
    vi.mocked(getMemberSession).mockResolvedValue(session);
    vi.mocked(getInviteInfo).mockResolvedValue(invite);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('없는 코드는 안내 카드를 보여 준다', async () => {
    vi.mocked(getInviteInfo).mockRejectedValue(new ApiError(404, 'NOT_FOUND', '없음'));
    const { title, links, hasForm } = await open();

    expect(title).toBe('존재하지 않는 초대 링크입니다.');
    expect(links).toEqual(['/']);
    expect(hasForm).toBe(false);
  });

  it('DB 오류는 없는 코드로 숨기지 않는다', async () => {
    vi.mocked(getInviteInfo).mockRejectedValue(new Error('DB 오류'));
    await expect(open()).rejects.toThrow('DB 오류');
  });

  it('이미 내가 수강을 확정한 코드는 USED여도 완료 화면과 같은 버튼을 보여 준다', async () => {
    vi.mocked(getInviteInfo).mockResolvedValue({ ...invite, state: 'USED', linkedToMe: true });
    const { title, links, hasForm } = await open();

    expect(getInviteInfo).toHaveBeenCalledWith(CODE, expect.objectContaining({ id: 'user-1' }));
    expect(title).toBe('이미 수강을 확정했습니다.');
    expect(links).toEqual(['/mypage', 'https://qr.example.com']);
    expect(hasForm).toBe(false);
  });

  it.each([
    ['USED', '이미 사용된 코드입니다.', ['/']],
    ['REVOKED', '더 이상 사용할 수 없는 초대 링크입니다.', ['/', '/contact']],
    ['EXPIRED', '만료된 초대 링크입니다.', ['/', '/contact']],
  ] as const)(
    '%s는 로그인과 상관없이 안내하고, 재발급 안내는 만료·무효에만 보인다',
    async (state, message, expectedLinks) => {
      vi.mocked(getInviteInfo).mockResolvedValue({ ...invite, state });
      for (const current of [session, null]) {
        vi.mocked(getMemberSession).mockResolvedValue(current);
        const { title, text, links, hasForm } = await open();

        expect(title).toBe(message);
        expect(links).toEqual(expectedLinks);
        expect(text.includes('재발급이 필요하면 문의하기로 요청해 주세요.')).toBe(state !== 'USED');
        expect(hasForm).toBe(false);
      }
    },
  );

  it('비로그인은 로그인·회원가입 뒤 이 링크로 돌아온다', async () => {
    vi.mocked(getMemberSession).mockResolvedValue(null);
    const { text, links, hasForm } = await open();

    expect(getInviteInfo).toHaveBeenCalledWith(CODE, undefined);
    expect(text).toContain('T/O Camp FE 16기');
    expect(links).toEqual([
      '/login?returnTo=%2Finvite%2Ftest_code-1',
      '/signup?returnTo=%2Finvite%2Ftest_code-1',
    ]);
    expect(hasForm).toBe(false);
  });

  it('로그인했으면 닉네임과 기수가 있는 입력 폼을 보여 준다', async () => {
    const { text, hasForm } = await open();

    expect(hasForm).toBe(true);
    expect(text).toContain('베카 계정으로 T/O Camp FE 16기 수강을 확정합니다');
  });
});
