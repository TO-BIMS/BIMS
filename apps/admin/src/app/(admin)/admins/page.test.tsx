import { requirePageAccess } from '@/lib/auth';
import { listAdminUsers } from '@/lib/server/admin-users';
import { getRolePermissions } from '@/lib/server/role-permissions';

import AdminsPage from './page';

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({ requirePageAccess: vi.fn() }));
vi.mock('@/lib/server/admin-users', () => ({ listAdminUsers: vi.fn(async () => []) }));
vi.mock('@/lib/server/role-permissions', () => ({
  getRolePermissions: vi.fn(async () => ({ admin: [], manager: [] })),
}));

beforeEach(() => vi.clearAllMocks());

describe('관리자 계정 페이지 /admins (ADM-21)', () => {
  it('super_admin이면 목록과 역할별 권한을 미리 가져온다', async () => {
    await AdminsPage();
    expect(requirePageAccess).toHaveBeenCalledWith('super_admin');
    expect(listAdminUsers).toHaveBeenCalledOnce();
    expect(getRolePermissions).toHaveBeenCalledOnce();
  });

  it('super_admin이 아니면 대시보드로 보내고 아무것도 조회하지 않는다', async () => {
    // requirePageAccess의 redirect('/')는 예외를 던져 화면을 멈춘다
    vi.mocked(requirePageAccess).mockRejectedValue(new Error('이동 /'));
    await expect(AdminsPage()).rejects.toThrow('이동 /');
    expect(listAdminUsers).not.toHaveBeenCalled();
    expect(getRolePermissions).not.toHaveBeenCalled();
  });
});
