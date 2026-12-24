import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getAdminUserOptions } from '@/api/admin-users';
import { getCohorts } from '@/api/cohorts';
import { ApiError } from '@/api/core';
import { getCourses } from '@/api/courses';
import { createSchedule, deleteSchedule, getSchedules, updateSchedule } from '@/api/schedules';
import type { AdminCourse } from '@/lib/schema/courses';
import type { Schedule } from '@/lib/schema/schedules';

import CalendarPage from './page';

const push = vi.hoisted(() => vi.fn());
const access = vi.hoisted(() => ({ canEdit: true }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('next/headers', () => ({ headers: vi.fn() }));
vi.mock('@/lib/auth', async () => ({
  hasAdminRole: (await import('@/lib/auth/has-admin-role')).hasAdminRole,
  getAdminSession: () => ({ user: { role: 'manager' } }),
}));
vi.mock('@/lib/server/role-permissions', () => ({
  canAccess: async (_role: string, permission: string) =>
    permission === 'SCHEDULES_EDIT' && access.canEdit,
}));
vi.mock('@/api/admin-users');
vi.mock('@/api/cohorts');
vi.mock('@/api/courses');
vi.mock('@/api/schedules');
// 서버 함수와 요청 함수는 응답이 같아서 가짜 함수 하나를 함께 쓴다
vi.mock('@/lib/server/cohorts', async () => ({
  listAdminCohorts: (await import('@/api/cohorts')).getCohorts,
}));
vi.mock('@/lib/server/courses', async () => ({
  listAdminCourses: (await import('@/api/courses')).getCourses,
}));
vi.mock('@/lib/server/schedules', async () => ({
  listSchedules: (await import('@/api/schedules')).getSchedules,
}));

const cohort = {
  id: 'cohort-fe16',
  courseId: 'course-fe',
  courseName: '프론트엔드 개발자 과정',
  courseCode: 'FE',
  number: 16,
  name: 'FE 16기',
  status: 'IN_PROGRESS' as const,
  recruitState: 'CLOSED' as const,
  recruitStartAt: '2026-01-01T00:00:00.000Z',
  recruitEndAt: '2026-01-02T00:00:00.000Z',
  startDate: '2026-02-01',
  endDate: '2027-03-31',
  capacity: 30,
  studentCount: 18,
  applicationCount: null,
  acceptedCount: 0,
  createdAt: '2026-12-01T00:00:00.000Z',
};

const course = { id: 'course-fe', code: 'FE', name: '프론트엔드 개발자 과정' } as AdminCourse;

const schedule = (fields: Partial<Schedule>): Schedule => ({
  id: 'event-1',
  cohortId: null,
  cohortName: null,
  adminUser: null,
  type: 'SPECIAL',
  title: '온라인 설명회',
  // KST 2026-12-03 19:00 ~ 21:00
  startAt: '2026-12-03T10:00:00.000Z',
  endAt: '2026-12-03T12:00:00.000Z',
  recurrenceId: null,
  source: 'MANUAL',
  canceledAt: null,
  ...fields,
});

const MAIN_SCHEDULES = [
  schedule({}),
  // 서버가 만든 항목(누를 수 없음)
  schedule({
    id: null,
    cohortId: cohort.id,
    cohortName: 'FE 16기',
    type: 'TEAM_PROJECT',
    title: 'FE 16기 2차 팀 프로젝트 시작',
    startAt: '2026-12-16T15:00:00.000Z',
    endAt: '2026-12-16T15:00:00.000Z',
    source: null,
  }),
  // 12-24에 3개: 2개만 보이고 "+1개 더"
  ...['채용 설명회', '취업 특강', '멘토링'].map((title, index) =>
    schedule({
      id: `event-24-${index}`,
      title,
      startAt: '2026-12-24T05:00:00.000Z',
      endAt: '2026-12-24T07:00:00.000Z',
    }),
  ),
  schedule({
    id: 'leave-1',
    type: 'LEAVE',
    title: '데모 관리자',
    adminUser: { id: 'admin-1', name: '데모 관리자' },
    startAt: '2026-12-16T00:00:00.000Z',
    endAt: '2026-12-16T09:00:00.000Z',
  }),
];

// KST 2026-12-17 09:00 ~ 18:00, 매일 반복 수업 중 하나
const LESSON = schedule({
  id: 'lesson-17',
  cohortId: cohort.id,
  cohortName: 'FE 16기',
  type: 'CLASS',
  title: 'FE 16기 정규 수업',
  startAt: '2026-12-17T00:00:00.000Z',
  endAt: '2026-12-17T09:00:00.000Z',
  recurrenceId: 'recurrence-1',
  source: 'AUTO',
});

let container: HTMLDivElement;
let root: Root;
let queryClient: QueryClient;

const flush = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));

const renderPage = async (searchParams = {}) => {
  const page = await CalendarPage({
    params: Promise.resolve({}),
    searchParams: Promise.resolve(searchParams),
  });
  act(() => root.render(<QueryClientProvider client={queryClient}>{page}</QueryClientProvider>));
  await flush();
};

const findButton = (label: string) =>
  [...document.querySelectorAll('button')].find((element) => element.textContent === label);
const click = async (label: string) => {
  act(() => findButton(label)!.click());
  await flush();
};
const dialog = () => document.querySelector('dialog[open]');
const typeInto = async (input: HTMLInputElement, value: string) => {
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  act(() => {
    setValue.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await flush();
};

beforeEach(() => {
  // jsdom에는 showModal이 없다
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  // KST 2026-12-16 10:00
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-16T01:00:00.000Z') });
  access.canEdit = true;
  vi.mocked(getCohorts).mockResolvedValue([cohort]);
  vi.mocked(getCourses).mockResolvedValue([course]);
  vi.mocked(getSchedules).mockImplementation(async (query) =>
    query.cohortId ? [LESSON] : MAIN_SCHEDULES,
  );
  vi.mocked(getAdminUserOptions).mockResolvedValue([
    { id: 'admin-1', name: '데모 관리자', role: 'admin' },
  ]);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  // 앱의 QueryProvider와 같은 값. 서버가 채운 데이터를 바로 다시 부르지 않는다
  queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60 * 1000 } } });
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.resetAllMocks();
});

describe('캘린더 화면 (04번, ADM-06)', () => {
  it('주요 일정을 이번 달 범위로 불러오고, 서버가 만든 항목은 누를 수 없다', async () => {
    await renderPage();
    expect(getSchedules).toHaveBeenCalledWith({ from: '2026-11-29', to: '2027-01-02' });
    expect(container.querySelector('h2')?.textContent).toBe('2026년 12월');
    expect(container.querySelector('[aria-current="date"]')?.textContent).toContain('16오늘');
    expect(findButton('행사 · 온라인 설명회 · 전체')).toBeDefined();
    const projectStart = [...container.querySelectorAll('li > span')].find(
      (element) => element.textContent === 'FE 16기 2차 팀 프로젝트 시작',
    );
    // 기수 있는 일정은 과정 색(FE)
    expect(projectStart?.className).toContain('bg-badge-fe');
  });

  it('하루 3개부터는 2개만 보이고 "+N개 더"로 모두 본다', async () => {
    await renderPage();
    await click('+1개 더');
    expect(dialog()?.querySelector('h2')?.textContent).toBe('12.24 (목) 일정 3개');
  });

  it('다음 달로 옮기면 그 달 범위로 다시 불러온다', async () => {
    await renderPage();
    act(() => container.querySelector<HTMLButtonElement>('[aria-label="다음 달"]')!.click());
    await flush();
    expect(container.querySelector('h2')?.textContent).toBe('2027년 1월');
    expect(getSchedules).toHaveBeenLastCalledWith({ from: '2026-12-27', to: '2027-02-06' });
  });

  it('과정만 고르면 일정 등록이 비활성이고, 다시 주요 일정을 고르면 기수를 비운다', async () => {
    await renderPage({ courseId: 'course-fe' });
    expect(findButton('일정 등록')?.disabled).toBe(true);
    const select = container.querySelector('select')!;
    act(() => {
      select.value = 'MAIN';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(push).toHaveBeenCalledWith('/calendar?courseId=&cohortId=');
  });

  it('제목 없이 등록하면 막고, 채우면 지금 보는 캘린더로 등록한다', async () => {
    vi.mocked(createSchedule).mockResolvedValue({ createdCount: 1, recurrenceId: null });
    await renderPage();
    await click('일정 등록');
    await click('등록');
    expect(dialog()?.textContent).toContain('제목을 입력해 주세요.');
    expect(createSchedule).not.toHaveBeenCalled();

    await typeInto(dialog()!.querySelector('input[name="title"]')!, '채용 설명회');
    await click('등록');
    expect(createSchedule).toHaveBeenCalledWith({
      cohortId: null,
      type: 'SPECIAL',
      title: '채용 설명회',
      // 오늘 KST 09:00 ~ 18:00
      startAt: '2026-12-16T00:00:00.000Z',
      endAt: '2026-12-16T09:00:00.000Z',
    });
    expect(dialog()).toBeNull();
  });

  it('반복 수업을 저장하면 범위를 고르고, 이후 모두로 수정한다', async () => {
    vi.mocked(updateSchedule).mockResolvedValue({ updatedCount: 3 });
    await renderPage({ courseId: 'course-fe', cohortId: cohort.id });
    await click('수업 · 09:00 ~ 18:00');
    expect(dialog()?.querySelector('h2')?.textContent).toBe('일정 수정FE 16기');
    await click('저장');
    expect(dialog()?.querySelector('h2')?.textContent).toBe('반복 일정 수정');

    act(() => dialog()!.querySelector<HTMLInputElement>('input[value="following"]')!.click());
    await click('수정');
    expect(updateSchedule).toHaveBeenCalledWith(
      'lesson-17',
      {
        type: 'CLASS',
        title: 'FE 16기 정규 수업',
        startAt: LESSON.startAt,
        endAt: LESSON.endAt,
        canceled: false,
      },
      'following',
    );
  });

  it('삭제에 실패하면 서버 문구를 모달에 보여 준다', async () => {
    vi.mocked(deleteSchedule).mockRejectedValue(
      new Error('출결 기록이 있는 일정은 삭제할 수 없습니다. 휴강으로 처리해 주세요.'),
    );
    await renderPage();
    await click('행사 · 온라인 설명회 · 전체');
    await click('삭제');
    expect(deleteSchedule).toHaveBeenCalledWith('event-1', 'one');
    expect(dialog()?.textContent).toContain('출결 기록이 있는 일정은 삭제할 수 없습니다.');
  });

  it('서버가 400으로 막으면 칸별 이유까지 보여 준다', async () => {
    vi.mocked(updateSchedule).mockRejectedValue(
      new ApiError(400, {
        code: 'VALIDATION_ERROR',
        message: '입력값을 확인해 주세요.',
        fields: { endAt: '종료 시각은 시작 시각보다 늦어야 합니다.' },
      }),
    );
    await renderPage();
    await click('행사 · 온라인 설명회 · 전체');
    await click('저장');
    expect(updateSchedule).toHaveBeenCalledWith(
      'event-1',
      expect.objectContaining({ type: 'SPECIAL', title: '온라인 설명회' }),
      'one',
    );
    // 실패가 화면에 반영될 때까지 기다린다
    await vi.waitFor(() =>
      expect(dialog()?.querySelector('[role="alert"]')?.textContent).toContain(
        '종료 시각은 시작 시각보다 늦어야 합니다.',
      ),
    );
    expect(dialog()?.querySelector('[role="alert"]')?.textContent).toContain(
      '입력값을 확인해 주세요.',
    );
  });

  it('연차·병가를 열면 기존 관리자가 골라져 있고 유형은 바꿀 수 없다', async () => {
    await renderPage();
    await click('연차·병가 · 데모 관리자');
    // 관리자 목록은 모달을 연 뒤에 불러온다
    await flush();
    const selects = dialog()!.querySelectorAll('select');
    expect(selects[0]!.disabled).toBe(true);
    expect(selects[1]!.selectedOptions[0]?.text).toBe('데모 관리자');
    expect(dialog()?.textContent).not.toContain('제목');
  });

  it('SCHEDULES_EDIT 권한이 없으면 등록 버튼이 없고 일정을 글로만 본다', async () => {
    access.canEdit = false;
    await renderPage();
    expect(container.textContent).toContain('조회만 가능해요');
    expect(container.textContent).not.toContain('manager');
    expect(findButton('일정 등록')).toBeUndefined();
    await click('연차·병가 · 데모 관리자');
    expect(dialog()?.querySelector('h2')?.textContent).toBe('일정 보기전체');
    expect(dialog()?.textContent).toContain('2026.12.16 (수) 09:00 ~ 18:00');
    expect(dialog()?.querySelector('input')).toBeNull();
    expect(getAdminUserOptions).not.toHaveBeenCalled();
  });
});
