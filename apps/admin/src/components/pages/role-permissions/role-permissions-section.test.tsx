import { ADMIN_PERMISSIONS, DEFAULT_ROLE_PERMISSIONS } from '@repo/db/constants';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getRolePermissions, saveRolePermissions } from '@/api/role-permissions';

import { RolePermissionsSection } from './role-permissions-section';

vi.mock('@/api/role-permissions', () => ({
  getRolePermissions: vi.fn(),
  saveRolePermissions: vi.fn(),
}));

let container: HTMLDivElement;
let root: Root;

const checkbox = (label: string) =>
  container.querySelector<HTMLInputElement>(`input[aria-label^="${label}"]`)!;
const button = (name: string) =>
  [...container.querySelectorAll('button')].find((b) => b.textContent === name)!;
const click = (element: HTMLElement) => act(async () => element.click());

beforeEach(async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.resetAllMocks();
  vi.mocked(getRolePermissions).mockResolvedValue({
    admin: [...ADMIN_PERMISSIONS],
    manager: ['BOARD'],
  });
  vi.mocked(saveRolePermissions).mockImplementation(async (request) => request);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <RolePermissionsSection />
      </QueryClientProvider>,
    ),
  );
  await vi.waitFor(() => expect(container.querySelector('table')).not.toBeNull());
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('RolePermissionsSection: 역할별 권한 (21번, ADM-21)', () => {
  it('super_admin은 모두 체크된 채 비활성이다', () => {
    const boxes = [
      ...container.querySelectorAll<HTMLInputElement>('input[aria-label^="super_admin"]'),
    ];
    expect(boxes).toHaveLength(13);
    expect(boxes.every((box) => box.checked && box.disabled)).toBe(true);
  });

  it('"수정"을 켜면 "보기"도 켜지고, "보기"를 끄면 "수정"도 꺼진다', async () => {
    const view = () => checkbox('manager 수강생 정보 보기').checked;
    const edit = () => checkbox('manager 수강생 정보 수정').checked;
    await click(checkbox('manager 수강생 정보 수정'));
    expect([view(), edit()]).toEqual([true, true]);
    await click(checkbox('manager 수강생 정보 보기'));
    expect([view(), edit()]).toEqual([false, false]);
  });

  it('바뀐 것이 있을 때만 저장할 수 있고, 두 역할을 모두 보낸다', async () => {
    expect(button('저장').disabled).toBe(true);
    await click(checkbox('manager 문의 관리'));
    expect(button('저장').disabled).toBe(false);
    // 껐다 켜서 순서만 달라진 것은 바뀐 것이 아니다
    await click(checkbox('manager 문의 관리'));
    await click(checkbox('admin CMS'));
    await click(checkbox('admin CMS'));
    expect(button('저장').disabled).toBe(true);

    await click(checkbox('manager 문의 관리'));
    await click(button('저장'));
    await vi.waitFor(() => expect(container.textContent).toContain('역할별 권한을 저장했습니다.'));
    const request = vi.mocked(saveRolePermissions).mock.calls[0]![0];
    expect(new Set(request.admin)).toEqual(new Set(ADMIN_PERMISSIONS));
    expect(request.manager).toEqual(['BOARD', 'INQUIRIES']);
    expect(button('저장').disabled).toBe(true);
    expect(checkbox('manager 문의 관리').checked).toBe(true);
  });

  it('"기본값으로 되돌리기"는 체크만 바꾸고 저장하지 않는다', async () => {
    await click(button('기본값으로 되돌리기'));
    expect(container.querySelectorAll('input[aria-label^="manager"]:checked')).toHaveLength(
      DEFAULT_ROLE_PERMISSIONS.manager.length,
    );
    expect(button('저장').disabled).toBe(false);
    expect(saveRolePermissions).not.toHaveBeenCalled();
  });

  it('저장에 실패하면 서버 문구를 보여 주고 바꾼 체크를 남긴다', async () => {
    vi.mocked(saveRolePermissions).mockRejectedValue(new Error('권한이 없습니다.'));
    await click(checkbox('manager 문의 관리'));
    await click(button('저장'));
    await vi.waitFor(() => expect(container.textContent).toContain('권한이 없습니다.'));
    expect(checkbox('manager 문의 관리').checked).toBe(true);
    expect(button('저장').disabled).toBe(false);
  });
});
