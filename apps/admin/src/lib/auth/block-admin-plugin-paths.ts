type Handle = (request: Request) => Promise<Response>;

// SPEC: 02 PM 결정(2026-12-17, #175) admin 플러그인 HTTP 경로는 누구에게나 403 FORBIDDEN(Better Auth 형식).
// 세션·대상은 확인하지 않는다. 우리 API가 서버에서 부르는 auth.api.*는 이 입구를 지나지 않는다
const isAdminPluginPath = (request: Request) =>
  new URL(request.url).pathname.startsWith('/api/auth/admin/');

const block =
  (handle: Handle): Handle =>
  async (request) => {
    if (isAdminPluginPath(request)) {
      return Response.json({ code: 'FORBIDDEN', message: '권한이 없습니다.' }, { status: 403 });
    }
    return handle(request);
  };

/** Better Auth Next.js 핸들러에서 `/api/auth/admin/*`만 막는다 */
export const blockAdminPluginPaths = (handler: { GET: Handle; POST: Handle }) => ({
  GET: block(handler.GET),
  POST: block(handler.POST),
});
