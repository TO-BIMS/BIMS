// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { blockAdminPluginPaths } from './block-admin-plugin-paths';

const ok = vi.fn(async () => new Response('ok'));
const handler = blockAdminPluginPaths({ GET: ok, POST: ok });
const request = (path: string, method = 'POST') =>
  new Request(`http://localhost${path}`, { method, headers: { cookie: 'admin.session_token=x' } });

describe('blockAdminPluginPaths', () => {
  it.each([
    '/api/auth/admin/create-user',
    '/api/auth/admin/remove-user',
    '/api/auth/admin/set-role',
    '/api/auth/admin/set-user-password',
  ])('%s는 세션과 관계없이 403 FORBIDDEN', async (path) => {
    ok.mockClear();
    const response = await handler.POST(request(path));

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ code: 'FORBIDDEN', message: '권한이 없습니다.' });
    expect(ok).not.toHaveBeenCalled();
  });

  it('GET /api/auth/admin/list-users도 403', async () => {
    const response = await handler.GET(request('/api/auth/admin/list-users', 'GET'));
    expect(response.status).toBe(403);
  });

  it.each([
    ['POST', '/api/auth/sign-in/email'],
    ['POST', '/api/auth/sign-out'],
    ['GET', '/api/auth/get-session'],
  ] as const)('%s %s는 그대로 넘긴다', async (method, path) => {
    ok.mockClear();
    const response = await handler[method](request(path, method));

    expect(await response.text()).toBe('ok');
    expect(ok).toHaveBeenCalledOnce();
  });
});
