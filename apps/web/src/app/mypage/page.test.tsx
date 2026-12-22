import { redirect } from 'next/navigation';

import { getMemberSession, type MemberSession } from '@/lib/auth';

import MyPagePage from './page';

vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('next/navigation', () => ({ redirect: vi.fn() }));
vi.mock('@/lib/auth', () => ({ getMemberSession: vi.fn() }));
vi.mock('@/components/pages/me', () => ({ MyPage: () => null }));

describe('/mypage', () => {
  it('세션이 만료됐으면 로그인으로 보낸다', async () => {
    vi.mocked(getMemberSession).mockResolvedValue(null);
    await MyPagePage();
    expect(redirect).toHaveBeenCalledWith('/login?returnTo=/mypage');
  });

  it('세션이 있으면 보내지 않는다', async () => {
    vi.mocked(redirect).mockClear();
    vi.mocked(getMemberSession).mockResolvedValue({ user: { id: 'user-1' } } as MemberSession);
    await MyPagePage();
    expect(redirect).not.toHaveBeenCalled();
  });
});
