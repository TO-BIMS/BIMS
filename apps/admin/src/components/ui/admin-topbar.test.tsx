import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getAdminMe } from '@/api/admin-users';
import { signOut } from '@/api/auth';
import { ApiError } from '@/api/core';

import { AdminTopbar } from './admin-topbar';

vi.mock('@/api/admin-users');
vi.mock('@/api/auth', () => ({ signIn: vi.fn(), signOut: vi.fn() }));

const assign = vi.fn();
let container: HTMLDivElement;
let root: Root;

beforeEach(async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  assign.mockReset();
  vi.stubGlobal('location', { assign });
  vi.mocked(getAdminMe).mockResolvedValue({
    id: 'a1',
    email: 'a@example.com',
    name: '김운영',
    role: 'manager',
    isDemo: true,
    permissions: [],
  });
  container = document.createElement('div');
  root = createRoot(container);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <AdminTopbar />
      </QueryClientProvider>,
    ),
  );
});
afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
});

const clickSignOut = () => act(async () => container.querySelector('button')!.click());

describe('AdminTopbar (ADM-00)', () => {
  it('역할과 이름을 보여 준다', async () => {
    await vi.waitFor(() => expect(container.textContent).toBe('manager김김운영로그아웃'));
  });

  it('로그아웃하면 로그인 화면을 새로 연다', async () => {
    vi.mocked(signOut).mockResolvedValue();
    await clickSignOut();
    await vi.waitFor(() => expect(assign).toHaveBeenCalledWith('/login'));
  });

  it('로그아웃에 실패하면 이동하지 않고 안내를 보여 준다', async () => {
    vi.mocked(signOut).mockRejectedValue(new ApiError(500, { code: 'INTERNAL', message: 'x' }));
    await clickSignOut();
    await vi.waitFor(() =>
      expect(container.textContent).toContain(
        '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
      ),
    );
    expect(assign).not.toHaveBeenCalled();
    expect(container.querySelector('button')!.disabled).toBe(false);
  });
});
