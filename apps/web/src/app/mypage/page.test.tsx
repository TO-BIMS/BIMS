import { redirect } from 'next/navigation';

import { getMemberSession, type MemberSession } from '@/lib/auth';
import { meKeys } from '@/lib/query/query-key';
import type { Me } from '@/lib/schema/me';
import { findMemberUser, toMe } from '@/lib/server/me';

import MyPagePage from './page';

vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('next/navigation', () => ({ redirect: vi.fn() }));
vi.mock('@/lib/auth', () => ({ getMemberSession: vi.fn() }));
vi.mock('@/lib/server/me', () => ({ findMemberUser: vi.fn(), toMe: vi.fn() }));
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

  it('열 때마다 회원 정보를 새로 조회해 화면에 넘긴다', async () => {
    vi.mocked(getMemberSession).mockResolvedValue({ user: { id: 'user-1' } } as MemberSession);
    vi.mocked(toMe).mockResolvedValue({ nickname: '새이름' } as Me);
    const page = await MyPagePage();
    expect(findMemberUser).toHaveBeenCalledWith('user-1');
    expect(page.props.state.queries).toMatchObject([
      { queryKey: meKeys.all, state: { data: { nickname: '새이름' } } },
    ]);
  });
});
