import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getUnconfirmed } from '@/api/attendance';
import { getCohorts } from '@/api/cohorts';
import type { UnconfirmedItem } from '@/lib/schema/attendance';

import UnconfirmedAttendancePage from './page';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('next/headers', () => ({ headers: vi.fn() }));
const access = vi.hoisted(() => ({ canViewStudent: false }));
vi.mock('@/lib/auth', () => ({ requirePageAccess: async () => ({ role: 'manager' }) }));
vi.mock('@/lib/server/role-permissions', () => ({
  canAccess: async (_role: string, permission: string) =>
    permission === 'STUDENTS_VIEW' && access.canViewStudent,
}));
vi.mock('@/api/cohorts');
vi.mock('@/api/attendance');
// 서버 함수와 요청 함수는 응답이 같아서 가짜 함수 하나를 함께 쓴다
vi.mock('@/lib/server/cohorts', async () => ({
  listAdminCohorts: (await import('@/api/cohorts')).getCohorts,
}));
vi.mock('@/lib/server/attendance', async () => ({
  listUnconfirmed: (await import('@/api/attendance')).getUnconfirmed,
}));

const createCohort = (id: string, courseId: string) => ({
  id,
  courseId,
  courseName: `${courseId} 과정`,
  courseCode: courseId,
  number: 1,
  name: id,
  status: 'IN_PROGRESS' as const,
  recruitState: 'CLOSED' as const,
  recruitStartAt: '2026-01-01T00:00:00.000Z',
  recruitEndAt: '2026-01-02T00:00:00.000Z',
  startDate: '2026-02-01',
  endDate: '2026-12-31',
  capacity: 30,
  studentCount: 18,
  applicationCount: null,
  acceptedCount: 0,
  createdAt: '2026-12-01T00:00:00.000Z',
});

const createItem = (
  studentName: string,
  cohortId: string,
  date: string,
  reason: UnconfirmedItem['reason'],
): UnconfirmedItem => ({
  attendanceId: null,
  studentId: studentName,
  studentName,
  cohortId,
  cohortName: cohortId,
  scheduleId: `${cohortId}-${date}`,
  date,
  startAt: `${date}T00:00:00.000Z`,
  reason,
});

let container: HTMLDivElement;
let root: Root;

const flush = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));

const renderPage = async (searchParams = {}) => {
  const page = await UnconfirmedAttendancePage({
    params: Promise.resolve({}),
    searchParams: Promise.resolve(searchParams),
  });
  // 앱의 QueryProvider와 같은 값. 서버가 채운 데이터를 바로 다시 부르지 않는다
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 60 * 1000, retry: false } },
  });
  act(() => root.render(<QueryClientProvider client={queryClient}>{page}</QueryClientProvider>));
  await flush();
};

const rowTexts = () => [...container.querySelectorAll('tbody tr')].map((row) => row.textContent);
const resultSection = () => container.querySelector('section[aria-label="미확인 목록"]')!;

beforeEach(() => {
  // jsdom에는 showModal이 없다
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.mocked(getCohorts).mockResolvedValue([
    createCohort('FE 16기', 'FE'),
    createCohort('FE 15기', 'FE'),
    createCohort('BE 8기', 'BE'),
  ]);
  vi.mocked(getUnconfirmed).mockResolvedValue([
    createItem('강예린', 'FE 16기', '2026-12-11', 'NO_CHECK_IN'),
    createItem('장도현', 'FE 16기', '2026-12-10', 'NO_CHECK_OUT'),
    createItem('오유나', 'FE 15기', '2026-12-10', 'NO_CHECK_IN'),
    createItem('권시우', 'BE 8기', '2026-12-09', 'NO_CHECK_OUT'),
  ]);
  push.mockClear();
  access.canViewStudent = false;
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

describe('미확인 출결 페이지 (08번, ADM-12)', () => {
  it('처음에는 모든 기수의 미확인을 이름·기수·수업일·사유 순서로 보여 준다', async () => {
    await renderPage();
    expect(getUnconfirmed).toHaveBeenCalledWith();
    expect(rowTexts()).toEqual([
      '강예린FE 16기2026-12-11입실 없음확정',
      '장도현FE 16기2026-12-10퇴실 없음확정',
      '오유나FE 15기2026-12-10입실 없음확정',
      '권시우BE 8기2026-12-09퇴실 없음확정',
    ]);
    const selects = container.querySelectorAll('select');
    expect([...selects].map((select) => select.selectedOptions[0]?.text)).toEqual([
      '모든 과정',
      '모든 기수',
      '전체',
    ]);
    expect(selects[1]!.disabled).toBe(true);
  });

  it('과정·기수·사유는 받은 목록에서 거른다', async () => {
    await renderPage({ courseId: 'FE' });
    expect(rowTexts()).toHaveLength(3);

    await renderPage({ courseId: 'FE', cohortId: 'FE 16기', reason: 'NO_CHECK_OUT' });
    expect(rowTexts()).toEqual(['장도현FE 16기2026-12-10퇴실 없음확정']);
  });

  it('모르는 사유는 무시하고, 맞는 항목이 없으면 안내를 보여 준다', async () => {
    await renderPage({ reason: 'constructor' });
    expect(rowTexts()).toHaveLength(4);

    await renderPage({ courseId: 'AI' });
    expect(resultSection().textContent).toBe('확정할 미확인 출결이 없습니다.');
  });

  it('과정을 바꾸면 기수는 모든 기수로 돌아가고 고른 값을 주소에 남긴다', async () => {
    await renderPage({ courseId: 'FE', cohortId: 'FE 16기', reason: 'NO_CHECK_IN' });
    const select = container.querySelector('select')!;
    act(() => {
      select.value = 'BE';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(push).toHaveBeenCalledWith('/attendance/unconfirmed?courseId=BE&reason=NO_CHECK_IN');
  });

  it('STUDENTS_VIEW 권한이 있을 때만 수강생 상세로 가는 "수강생 정보"가 보인다', async () => {
    await renderPage();
    expect(container.querySelector('a[href^="/students/"]')).toBeNull();

    access.canViewStudent = true;
    await renderPage();
    const link = container.querySelector('a[aria-label="장도현 수강생 정보"]');
    expect(link?.getAttribute('href')).toBe('/students/장도현');
    expect(link?.textContent).toBe('수강생 정보');
    // 이름은 링크가 아니다
    expect(container.querySelector('tbody th a')).toBeNull();
  });

  it('확정을 누르면 미확인 사유와 조퇴를 포함한 결과 5개가 있는 출결 확정 모달이 열린다', async () => {
    await renderPage();
    const button = container.querySelector<HTMLButtonElement>(
      'button[aria-label="장도현 2026-12-10 출결 확정"]',
    )!;
    act(() => button.click());
    const dialog = document.querySelector('dialog[open]')!;
    expect(dialog.querySelector('h2')?.textContent).toBe('출결 확정');
    expect(dialog.textContent).toContain('장도현 · 2026-12-10 (목) · 퇴실 없음');
    expect(dialog.textContent).not.toContain('지금 결과');
    const labels = [...dialog.querySelectorAll('label')].map((label) => label.textContent);
    expect(labels).toEqual(expect.arrayContaining(['출석', '지각', '조퇴', '결석', '공결']));
  });

  it('목록을 못 받으면 서버 문구와 다시 시도 버튼을 보여 준다', async () => {
    vi.mocked(getUnconfirmed).mockRejectedValue(new Error('일시적인 오류가 발생했습니다.'));
    await renderPage();
    await flush();
    expect(resultSection().querySelector('[role="alert"]')?.textContent).toBe(
      '일시적인 오류가 발생했습니다.다시 시도',
    );
  });
});
