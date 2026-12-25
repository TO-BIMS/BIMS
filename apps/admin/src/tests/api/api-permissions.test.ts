// @vitest-environment node
import { beforeEach, expect, it, vi } from 'vitest';

import { requireAdmin } from '@/lib/auth';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn(), auth: {}, adminAuthHandler: {} }));
// 요청 검사를 건너뛰고 handler만 바로 불러 어떤 권한을 확인하는지 본다
vi.mock('@repo/api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@repo/api')>()),
  createRouteHandler: (config: object) => config,
}));

const ALL = undefined;
const STAFF = ['COHORTS_EDIT', 'SCHEDULES_EDIT'];

/** 21번 "API별 권한" 표. 새 API는 여기에 추가해야 테스트가 통과한다 */
const API_PERMISSIONS: Record<string, Record<string, unknown>> = {
  'admin-users': { GET: 'super_admin', POST: 'super_admin' },
  'admin-users/[id]': { PATCH: 'super_admin', DELETE: 'super_admin' },
  'admin-users/[id]/password': { POST: 'super_admin' },
  'admin-users/me': { GET: ALL },
  'admin-users/options': { GET: STAFF },
  applications: { GET: 'APPLICATIONS' },
  'applications/[id]': { GET: 'APPLICATIONS' },
  'applications/[id]/accept': { POST: 'APPLICATIONS' },
  'applications/[id]/cancel': { POST: 'APPLICATIONS' },
  'applications/[id]/invite': { POST: 'APPLICATIONS' },
  'applications/[id]/portfolio': { GET: 'APPLICATIONS', DELETE: 'APPLICATIONS' },
  'applications/[id]/reject': { POST: 'APPLICATIONS' },
  'applications/[id]/review': { POST: 'APPLICATIONS' },
  'assignments/[id]': { PATCH: 'ASSIGNMENTS', DELETE: 'ASSIGNMENTS' },
  'assignments/[id]/submissions': { GET: ALL },
  'assignments/[id]/submissions/[studentId]': { PUT: 'ASSIGNMENTS' },
  'assignments/[id]/submissions/[studentId]/file': { GET: ALL },
  attendances: { GET: 'ATTENDANCE', PUT: 'ATTENDANCE' },
  'attendances/options': { GET: 'ATTENDANCE' },
  'attendances/unconfirmed': { GET: 'ATTENDANCE' },
  'audit-logs': { GET: 'super_admin' },
  banners: { GET: 'CMS', POST: 'CMS' },
  'banners/[id]': { PATCH: 'CMS', DELETE: 'CMS' },
  'banners/order': { PUT: 'CMS' },
  'board/comments': { GET: 'BOARD' },
  'board/comments/[id]': { DELETE: 'BOARD' },
  'board/comments/[id]/hide': { POST: 'BOARD' },
  'board/comments/[id]/unhide': { POST: 'BOARD' },
  'board/posts': { GET: 'BOARD' },
  'board/posts/[id]': { GET: 'BOARD', DELETE: 'BOARD' },
  'board/posts/[id]/hide': { POST: 'BOARD' },
  'board/posts/[id]/unhide': { POST: 'BOARD' },
  'board/reports': { GET: 'BOARD' },
  'board/reports/[id]': { GET: 'BOARD' },
  'board/reports/[id]/approve': { POST: 'BOARD' },
  'board/reports/[id]/reject': { POST: 'BOARD' },
  'cms-posts': { GET: 'CMS', POST: 'CMS' },
  'cms-posts/[id]': { GET: 'CMS', PATCH: 'CMS', DELETE: 'CMS' },
  'cms-posts/[id]/hide': { POST: 'CMS' },
  'cms-posts/[id]/publish': { POST: 'CMS' },
  cohorts: { GET: ALL, POST: 'COHORTS_EDIT' },
  'cohorts/[id]': { GET: ALL, PATCH: 'COHORTS_EDIT' },
  'cohorts/[id]/assignments': { GET: ALL, POST: 'ASSIGNMENTS' },
  'cohorts/[id]/monitor': { GET: ALL },
  'cohorts/[id]/students': { GET: ALL },
  'cohorts/[id]/team-projects': { GET: ALL, POST: 'ASSIGNMENTS' },
  courses: { GET: ALL, POST: 'COURSES' },
  'courses/[id]': { PATCH: 'COURSES', DELETE: 'COURSES' },
  'dashboard/cohorts': { GET: ALL },
  'dashboard/pending': { GET: ALL },
  'dashboard/students': { GET: 'STUDENTS_VIEW' },
  'dashboard/system': { GET: 'super_admin' },
  'dashboard/today': { GET: ALL },
  'dashboard/week': { GET: ALL },
  inquiries: { GET: 'INQUIRIES' },
  'inquiries/[id]': { GET: 'INQUIRIES', PATCH: 'INQUIRIES' },
  'inquiries/[id]/reply': { POST: 'INQUIRIES' },
  members: { GET: 'MEMBERS' },
  'members/[id]/ban': { POST: 'MEMBERS' },
  'members/[id]/unban': { POST: 'MEMBERS' },
  reports: { POST: 'REPORTS' },
  'reports/exports': { GET: 'REPORTS' },
  'reports/preview': { POST: 'REPORTS' },
  'role-permissions': { GET: 'super_admin', PUT: 'super_admin' },
  schedules: { GET: ALL, POST: 'SCHEDULES_EDIT' },
  'schedules/[id]': { PATCH: 'SCHEDULES_EDIT', DELETE: 'SCHEDULES_EDIT' },
  settings: { GET: 'super_admin', PUT: 'super_admin' },
  students: { GET: 'STUDENTS_VIEW' },
  'students/[id]': { GET: 'STUDENTS_VIEW', PATCH: 'STUDENTS_EDIT' },
  'students/[id]/attendance': { GET: 'STUDENTS_VIEW' },
  'students/[id]/drop': { POST: 'STUDENTS_EDIT' },
  'students/[id]/invite': { POST: 'STUDENTS_EDIT' },
  'students/[id]/memos': { POST: 'STUDENTS_EDIT' },
  'students/[id]/memos/[memo-id]': { DELETE: 'STUDENTS_EDIT' },
  'students/[id]/restore': { POST: 'STUDENTS_EDIT' },
  'students/[id]/status': { POST: 'STUDENTS_EDIT' },
  'students/[id]/unlink': { POST: 'STUDENTS_EDIT' },
  'team-projects/[id]': { PATCH: 'ASSIGNMENTS', DELETE: 'ASSIGNMENTS' },
  'team-projects/[id]/teams': { POST: 'ASSIGNMENTS' },
  'team-projects/[id]/teams/[teamId]': { PUT: 'ASSIGNMENTS', DELETE: 'ASSIGNMENTS' },
  // purpose마다 다르다. 아래에서 따로 확인한다
  'uploads/admin': { POST: ALL },
};

/** requireAdmin을 쓰지 않는 API와 이유 */
const EXCEPTIONS: Record<string, string> = {
  'auth/[...all]': 'Better Auth의 로그인·로그아웃·세션 경로',
  'cron/demo-reset': 'Vercel Cron만 부르고 CRON_SECRET으로 확인한다',
};

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
type Handler = { handler: (input: object) => Promise<unknown> };
const files = import.meta.glob<Record<string, Handler>>('../../app/api/**/route.ts', {
  eager: true,
});
const routes = Object.entries(files).map(([file, route]) => ({
  path: file.replace('../../app/api/', '').replace('/route.ts', ''),
  route,
}));
const checked = routes.filter(({ path }) => !(path in EXCEPTIONS));

const accessOf = async ({ handler }: Handler, body = {}) => {
  vi.mocked(requireAdmin).mockClear();
  const input = { request: new Request('http://localhost'), params: {}, query: {}, body };
  await expect(handler(input)).rejects.toThrow('권한 확인');
  return vi.mocked(requireAdmin).mock.calls[0]![1];
};

beforeEach(() => {
  vi.mocked(requireAdmin).mockRejectedValue(new Error('권한 확인'));
});

it('모든 API가 표나 예외 목록에 있다', () => {
  expect(routes.map(({ path }) => path).sort()).toEqual(
    [...Object.keys(API_PERMISSIONS), ...Object.keys(EXCEPTIONS)].sort(),
  );
});

it.each(checked)('$path', async ({ path, route }) => {
  const actual: Record<string, unknown> = {};
  for (const method of METHODS) {
    if (route[method]) actual[method] = await accessOf(route[method]);
  }
  expect(actual).toStrictEqual(API_PERMISSIONS[path]);
});

it.each([
  ['BANNER', 'CMS'],
  ['CMS_BODY', 'CMS'],
  ['CMS_THUMBNAIL', 'CMS'],
  ['COURSE_THUMBNAIL', 'COURSES'],
  ['INSTRUCTOR', 'COHORTS_EDIT'],
])('업로드 %s는 %s 권한', async (purpose, permission) => {
  const upload = routes.find(({ path }) => path === 'uploads/admin')!;
  expect(await accessOf(upload.route.POST!, { purpose })).toBe(permission);
});
