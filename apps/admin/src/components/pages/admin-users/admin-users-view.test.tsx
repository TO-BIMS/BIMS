import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import {
  createAdminUser,
  deleteAdminUser,
  getAdminUsers,
  setAdminPassword,
  updateAdminUser,
} from '@/api/admin-users';
import { ApiError } from '@/api/core';
import type { AdminUser } from '@/lib/schema/admin-users';

import { AdminUserCreateButton } from './admin-user-create-button';
import { AdminUsersView } from './admin-users-view';

vi.mock('@/api/admin-users', () => ({
  createAdminUser: vi.fn(),
  deleteAdminUser: vi.fn(),
  getAdminUsers: vi.fn(),
  setAdminPassword: vi.fn(),
  updateAdminUser: vi.fn(),
}));

const manager: AdminUser = {
  id: '64b0000000000000000000a1',
  email: 'fe-m@example.com',
  name: 'FE 매니저',
  role: 'manager',
  isDemo: false,
  active: true,
  createdAt: '2026-12-24T01:00:00.000Z',
};
const PASSWORD = 'Abcdefgh1!';

let container: HTMLDivElement;
let root: Root;

const render = async (users: AdminUser[]) => {
  vi.mocked(getAdminUsers).mockResolvedValue(users);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <AdminUserCreateButton />
        <AdminUsersView />
      </QueryClientProvider>,
    ),
  );
  await vi.waitFor(() => expect(container.querySelector('tbody')).not.toBeNull());
};

const dialog = () => document.querySelector('dialog')!;
const clickButton = (parent: ParentNode, name: string) =>
  act(async () =>
    [...parent.querySelectorAll('button')].find((b) => b.textContent === name)!.click(),
  );
const fill = (name: string, value: string) =>
  act(async () => {
    const input = dialog().querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
    // React가 입력을 알아채도록 원래 setter로 넣는다
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 showModal이 없다
  HTMLDialogElement.prototype.showModal ??= vi.fn();
});
beforeEach(() => {
  vi.resetAllMocks();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('AdminUsersView: 관리자 계정 목록 (02번, ADM-21)', () => {
  it('데모 계정과 super_admin 행은 버튼 4개가 비활성이고 이유를 보여 준다', async () => {
    await render([
      { ...manager, id: 'demo', role: 'super_admin', isDemo: true },
      { ...manager, id: 'super', role: 'super_admin' },
      manager,
    ]);
    const rows = [...container.querySelectorAll('tbody tr')];
    const disabledCounts = rows.map((row) => row.querySelectorAll('button:disabled').length);
    expect(disabledCounts).toEqual([4, 4, 0]);
    expect(rows.map((row) => row.querySelector('div[title]')?.getAttribute('title'))).toEqual([
      '데모 계정은 변경할 수 없습니다',
      'super_admin은 변경할 수 없습니다',
      undefined,
    ]);
  });

  it.each([
    ['관리자 생성', 'tempPassword'],
    ['비밀번호 변경', 'newPassword'],
  ])('%s 모달은 비밀번호가 있어 닫았다 열면 비어 있다', async (name, field) => {
    await render([manager]);
    await clickButton(container, name);
    await fill(field, PASSWORD);
    await clickButton(dialog(), '취소');
    await clickButton(container, name);
    expect(dialog().querySelector<HTMLInputElement>(`input[name="${field}"]`)!.value).toBe('');
  });

  it('역할은 확인창에서 변경을 눌러야 바뀐다', async () => {
    await render([manager]);
    await clickButton(container, '역할 변경');
    expect(dialog().textContent).toContain(
      'FE 매니저 계정의 역할을 manager에서 admin으로 변경하시겠습니까? 권한이 바로 바뀝니다.',
    );
    expect(updateAdminUser).not.toHaveBeenCalled();

    vi.mocked(updateAdminUser).mockResolvedValue({ ...manager, role: 'admin' });
    await clickButton(dialog(), '변경');
    expect(updateAdminUser).toHaveBeenCalledWith(manager.id, { role: 'admin' });
    await vi.waitFor(() => expect(dialog()).toBeNull());
  });

  it('활성 상태는 확인창 없이 바로 바꾸고, 서버가 거절하면 그 문구를 보여 준다', async () => {
    await render([manager]);
    vi.mocked(updateAdminUser).mockRejectedValue(
      new ApiError(403, {
        code: 'DEMO_ACCOUNT_LOCKED',
        message: '데모 계정은 변경하거나 삭제할 수 없습니다.',
      }),
    );
    await clickButton(container, '비활성화');
    expect(updateAdminUser).toHaveBeenCalledWith(manager.id, { active: false });
    await vi.waitFor(() =>
      expect(container.querySelector('[role="alert"]')?.textContent).toBe(
        '데모 계정은 변경하거나 삭제할 수 없습니다.',
      ),
    );
  });

  it('삭제하면 행이 사라져도 완료 안내가 남는다', async () => {
    await render([manager]);
    await clickButton(container, '삭제');
    // Enter로 바로 지워지지 않게 첫 초점은 취소에 둔다
    expect(dialog().querySelector('[autofocus]')?.textContent).toBe('취소');
    expect(deleteAdminUser).not.toHaveBeenCalled();

    vi.mocked(deleteAdminUser).mockResolvedValue({ ok: true });
    vi.mocked(getAdminUsers).mockResolvedValue([]);
    await clickButton(dialog(), '삭제');
    await vi.waitFor(() => expect(container.querySelector('tbody tr')).toBeNull());
    expect(vi.mocked(deleteAdminUser).mock.calls[0]?.[0]).toBe(manager.id);
    expect(container.textContent).toContain('계정을 삭제했습니다.');
  });

  it('이미 지워진 계정이면(404) 행이 사라져도 서버 문구가 남는다', async () => {
    await render([manager]);
    vi.mocked(deleteAdminUser).mockRejectedValue(
      new ApiError(404, { code: 'NOT_FOUND', message: '대상을 찾을 수 없습니다.' }),
    );
    vi.mocked(getAdminUsers).mockResolvedValue([]);
    await clickButton(container, '삭제');
    await clickButton(dialog(), '삭제');
    await vi.waitFor(() => expect(container.querySelector('tbody tr')).toBeNull());
    expect(container.textContent).toContain('대상을 찾을 수 없습니다.');
  });
});

describe('비밀번호 변경 모달 (ADM-21)', () => {
  it('확인이 다르면 보내지 않고, 같으면 새 비밀번호만 보낸다', async () => {
    await render([manager]);
    vi.mocked(setAdminPassword).mockResolvedValue({ ok: true });
    await clickButton(container, '비밀번호 변경');
    await fill('newPassword', PASSWORD);
    await fill('newPasswordConfirm', `${PASSWORD}2`);
    await clickButton(dialog(), '변경');
    await vi.waitFor(() => expect(dialog().textContent).toContain('비밀번호가 일치하지 않습니다.'));
    expect(setAdminPassword).not.toHaveBeenCalled();

    await fill('newPasswordConfirm', PASSWORD);
    await clickButton(dialog(), '변경');
    await vi.waitFor(() =>
      expect(dialog().textContent).toContain('이 계정은 모든 기기에서 로그아웃됩니다.'),
    );
    expect(setAdminPassword).toHaveBeenCalledWith(manager.id, { newPassword: PASSWORD });
  });
});

describe('관리자 생성 모달 (ADM-21)', () => {
  it('이메일이 겹치면 이메일 칸에 알리고, 고쳐서 다시 보내면 완료 안내를 보여 준다', async () => {
    await render([manager]);
    await clickButton(container, '관리자 생성');
    await fill('email', manager.email);
    await fill('name', '새 매니저');
    await fill('tempPassword', PASSWORD);
    vi.mocked(createAdminUser).mockRejectedValueOnce(
      new ApiError(409, { code: 'EMAIL_TAKEN', message: '이미 사용 중인 이메일입니다.' }),
    );
    await clickButton(dialog(), '생성');
    await vi.waitFor(() => expect(dialog().querySelector('[role="alert"]')).not.toBeNull());
    // 같은 문구가 폼 아래에 한 번 더 나오지 않는다
    expect(dialog().querySelectorAll('[role="alert"]')).toHaveLength(1);
    const errorId = dialog().querySelector('[role="alert"]')!.id;
    expect(
      dialog().querySelector('input[name="email"]')!.getAttribute('aria-describedby'),
    ).toContain(errorId);

    vi.mocked(createAdminUser).mockResolvedValue(manager);
    await fill('email', 'new-m@example.com');
    await clickButton(dialog(), '생성');
    await vi.waitFor(() => expect(dialog().textContent).toContain('관리자 계정을 생성했습니다.'));
    expect(vi.mocked(createAdminUser).mock.calls[1]?.[0]).toEqual({
      email: 'new-m@example.com',
      name: '새 매니저',
      role: 'manager',
      tempPassword: PASSWORD,
    });
  });
});
