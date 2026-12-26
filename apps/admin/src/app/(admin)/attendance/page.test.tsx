import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import {
  getAttendanceOptions,
  getScheduleAttendance,
  getUnconfirmed,
  updateAttendance,
} from '@/api/attendance';
import { getCohorts } from '@/api/cohorts';
import type { AttendanceOptions, AttendanceRow } from '@/lib/schema/attendance';

import AttendancePage from './page';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('next/headers', () => ({ headers: vi.fn() }));
vi.mock('@/lib/auth', () => ({
  requirePageAccess: async () => ({ role: 'manager' }),
}));
vi.mock('@/api/cohorts');
vi.mock('@/api/attendance');
// 서버 함수와 요청 함수는 응답이 같아서 가짜 함수 하나를 함께 쓴다
vi.mock('@/lib/server/cohorts', async () => ({
  listAdminCohorts: (await import('@/api/cohorts')).getCohorts,
}));
vi.mock('@/lib/server/attendance', async () => {
  const api = await import('@/api/attendance');
  return {
    getAttendanceOptions: api.getAttendanceOptions,
    getScheduleAttendance: api.getScheduleAttendance,
    listUnconfirmed: api.getUnconfirmed,
  };
});

const TODAY = '2026-12-11';

const createCohort = (id: string, courseId: string, status: 'IN_PROGRESS' | 'ENDED') => ({
  id,
  courseId,
  courseName: courseId,
  courseCode: courseId,
  number: 1,
  name: id,
  status,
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

const schedule: AttendanceOptions['schedules'][number] = {
  id: 's1',
  title: '정규 수업',
  startAt: '2026-12-11T00:00:00.000Z',
  endAt: '2026-12-11T09:00:00.000Z',
  canceledAt: null,
};

const createRow = (studentName: string, checkInAt: string): AttendanceRow => ({
  studentId: studentName,
  studentName,
  attendanceId: studentName,
  checkInAt,
  entryResult: 'PRESENT',
  checkOutAt: null,
  exitResult: null,
  finalStatus: 'PRESENT',
  source: 'QR',
  updatedAt: checkInAt,
});

const rows: AttendanceRow[] = [
  {
    ...createRow('최민준', '2026-12-11T01:12:00.000Z'),
    entryResult: 'LATE',
    finalStatus: 'LATE',
  },
  createRow('김하늘', '2026-12-10T23:52:00.000Z'),
  {
    ...createRow('강예린', '2026-12-11T00:30:00.000Z'),
    checkInAt: null,
    entryResult: null,
    finalStatus: 'EXCUSED',
    source: 'ADMIN',
  },
];

let container: HTMLDivElement;
let root: Root;
let queryClient: QueryClient;

const flush = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));

const renderPage = async (searchParams = {}) => {
  const page = await AttendancePage({
    params: Promise.resolve({}),
    searchParams: Promise.resolve(searchParams),
  });
  act(() => root.render(<QueryClientProvider client={queryClient}>{page}</QueryClientProvider>));
  await flush();
};

const changeSelect = async (index: number, value: string) => {
  const select = container.querySelectorAll('select')[index]!;
  act(() => {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await flush();
};

const changeDate = async (value: string) => {
  const input = container.querySelector<HTMLInputElement>('input[type="date"]')!;
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  act(() => {
    setValue.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await flush();
};

const resultSection = () => container.querySelector('section[aria-label="출결 결과"]')!;

/** 마지막으로 이동한 주소의 조건 */
const pushedQuery = () =>
  Object.fromEntries(new URL(push.mock.lastCall![0], 'http://localhost').searchParams);

beforeEach(() => {
  // jsdom에는 showModal이 없다
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-11T01:12:30.000Z') });
  vi.mocked(getCohorts).mockResolvedValue([
    createCohort('BE 9기', 'BE', 'ENDED'),
    createCohort('FE 16기', 'FE', 'IN_PROGRESS'),
    createCohort('FE 15기', 'FE', 'ENDED'),
  ]);
  vi.mocked(getAttendanceOptions).mockResolvedValue({ schedules: [schedule] });
  vi.mocked(getScheduleAttendance).mockResolvedValue({
    schedule: { ...schedule, cohortId: 'FE 16기', cohortName: 'FE 16기' },
    rows,
    serverTime: '2026-12-11T01:12:00.000Z',
  });
  vi.mocked(getUnconfirmed).mockResolvedValue([]);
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

describe('출결 현황 페이지 (08번, ADM-11)', () => {
  it('처음에는 진행 중 기수의 오늘 출결을 보여 준다', async () => {
    await renderPage();
    expect(getAttendanceOptions).toHaveBeenCalledWith('FE 16기', TODAY);
    expect(getScheduleAttendance).toHaveBeenCalledWith('s1');
    expect(container.textContent).toContain('자동 갱신');
    expect(container.querySelectorAll('tbody tr')).toHaveLength(3);
  });

  it('지난 응답 뒤에 바뀐 기록만 강조하고, 처음에는 강조하지 않는다', async () => {
    const attendance = await getScheduleAttendance('s1');
    vi.mocked(getScheduleAttendance)
      .mockResolvedValueOnce({ ...attendance, serverTime: '2026-12-11T01:11:58.000Z' })
      .mockResolvedValueOnce({ ...attendance, serverTime: '2026-12-11T01:12:03.000Z' });
    await renderPage();
    expect(container.textContent).not.toContain('방금 새 스캔');

    act(() => void queryClient.invalidateQueries());
    await flush();
    await flush();
    expect(container.textContent).toContain('최민준 · 입실 10:12 · 지각');
    const newRows = [...container.querySelectorAll('tbody tr')].filter((tr) =>
      tr.textContent?.includes('방금'),
    );
    expect(newRows).toHaveLength(1);
  });

  it('두 명이 함께 찍으면 더 늦게 찍은 사람을 안내하고 두 줄 모두 강조한다', async () => {
    const attendance = await getScheduleAttendance('s1');
    const [late, onTime] = rows as [AttendanceRow, AttendanceRow];
    const checkedOut: AttendanceRow = {
      ...onTime,
      checkOutAt: '2026-12-11T06:20:00.000Z',
      exitResult: 'EARLY_LEAVE',
      updatedAt: '2026-12-11T06:20:00.000Z',
    };
    vi.mocked(getScheduleAttendance)
      .mockResolvedValueOnce({ ...attendance, serverTime: '2026-12-11T01:11:58.000Z' })
      .mockResolvedValueOnce({
        ...attendance,
        rows: [late, checkedOut],
        serverTime: '2026-12-11T06:20:03.000Z',
      });
    await renderPage();
    act(() => void queryClient.invalidateQueries());
    await flush();
    await flush();
    expect(container.textContent).toContain('김하늘 · 퇴실 15:20 · 조퇴');
    expect(container.textContent).not.toContain('최민준 · 입실');
    const newRows = [...container.querySelectorAll('tbody th')].filter((th) =>
      th.textContent?.includes('방금'),
    );
    expect(newRows).toHaveLength(2);
  });

  it('하루에 수업이 2개면 수업 선택 상자가 보이고, 휴강이 아닌 수업을 먼저 고른다', async () => {
    vi.mocked(getAttendanceOptions).mockResolvedValue({
      schedules: [
        { ...schedule, id: 's0', canceledAt: '2026-12-09T00:00:00.000Z' },
        schedule,
        { ...schedule, id: 's2', title: '보강' },
      ],
    });
    await renderPage();
    expect(getScheduleAttendance).toHaveBeenLastCalledWith('s1');
    await changeSelect(2, 's2');
    expect(pushedQuery()).toMatchObject({ cohortId: 'FE 16기', scheduleId: 's2' });

    await renderPage({ scheduleId: 's2' });
    expect(getScheduleAttendance).toHaveBeenLastCalledWith('s2');
  });

  it('미확인 건수를 버튼에 보여 준다', async () => {
    vi.mocked(getUnconfirmed).mockResolvedValue([
      {
        attendanceId: null,
        studentId: '김하늘',
        studentName: '김하늘',
        cohortId: 'FE 16기',
        cohortName: 'FE 16기',
        scheduleId: 's0',
        date: '2026-12-10',
        startAt: '2026-12-10T00:00:00.000Z',
        reason: 'NO_CHECK_IN',
      },
    ]);
    await renderPage();
    expect(container.querySelector('header a')!.textContent).toBe('미확인 출결 1건 보기');
  });

  it('과정을 바꾸면 그 과정의 기수만 보이고 기수를 다시 골라야 한다', async () => {
    await renderPage();
    await changeSelect(0, 'BE');
    expect(pushedQuery()).toEqual({ courseId: 'BE', cohortId: '', date: TODAY, scheduleId: '' });

    await renderPage(pushedQuery());
    expect(container.querySelectorAll('select')[1]!.textContent).toBe('기수 선택BE 9기 (종료)');
    expect(container.textContent).toContain('과정과 기수를 선택해 주세요.');
  });

  it('지난 날짜는 자동 갱신하지 않고, 지우거나 미래를 넣으면 오늘로 돌아간다', async () => {
    await renderPage({ date: '2026-12-10' });
    expect(getAttendanceOptions).toHaveBeenLastCalledWith('FE 16기', '2026-12-10');
    expect(container.textContent).toContain('지난 날짜 · 자동 갱신 안 함');

    await changeDate('2026-12-12');
    expect(pushedQuery().date).toBe(TODAY);
    await changeDate('');
    expect(pushedQuery().date).toBe(TODAY);
  });

  it.each(['2026-12-12', '2026-99-99'])('주소의 날짜가 %s이면 오늘을 보여 준다', async (date) => {
    await renderPage({ date });
    expect(getAttendanceOptions).toHaveBeenLastCalledWith('FE 16기', TODAY);
  });

  it('첫 조회가 실패하면 서버 문구와 다시 시도 버튼을 보여 준다', async () => {
    vi.mocked(getCohorts).mockRejectedValue(new Error('일시적인 오류가 발생했습니다.'));
    queryClient.setDefaultOptions({ queries: { retry: false } });
    await renderPage();
    await flush();
    expect(resultSection().querySelector('[role="alert"]')!.textContent).toBe(
      '일시적인 오류가 발생했습니다.다시 시도',
    );
  });

  it('수업이 없으면 표 대신 안내를 보여 준다', async () => {
    vi.mocked(getAttendanceOptions).mockResolvedValue({ schedules: [] });
    await renderPage();
    expect(resultSection().textContent).toContain('이 날짜에는 수업이 없습니다.');
    expect(getScheduleAttendance).not.toHaveBeenCalled();
  });

  it('휴강이면 표 대신 안내를 보여 준다', async () => {
    vi.mocked(getAttendanceOptions).mockResolvedValue({
      schedules: [{ ...schedule, canceledAt: '2026-12-09T00:00:00.000Z' }],
    });
    await renderPage();
    expect(resultSection().textContent).toContain('휴강한 수업입니다.');
    expect(getScheduleAttendance).not.toHaveBeenCalled();
  });

  const openEditModal = async () => {
    await renderPage();
    const button = container.querySelector<HTMLButtonElement>(
      'button[aria-label="김하늘 출결 수정"]',
    )!;
    act(() => button.click());
  };

  const submitReason = async (reason: string) => {
    const textarea = document.querySelector('textarea')!;
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!;
    act(() => {
      setValue.call(textarea, reason);
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => document.querySelector('form')!.requestSubmit());
    for (let step = 0; step < 3; step += 1) await flush();
  };

  it('사유를 비우면 저장하지 않고, 쓰면 저장한 뒤 표를 다시 불러오고 창을 닫는다', async () => {
    vi.mocked(updateAttendance).mockResolvedValue();
    await openEditModal();
    await submitReason(' ');
    expect(document.body.textContent).toContain('사유를 입력해 주세요.');
    expect(updateAttendance).not.toHaveBeenCalled();

    await submitReason(' 병원 진료 ');
    expect(vi.mocked(updateAttendance).mock.calls[0]![0]).toEqual({
      scheduleId: 's1',
      studentId: '김하늘',
      finalStatus: 'PRESENT',
      reason: '병원 진료',
    });
    expect(getScheduleAttendance).toHaveBeenCalledTimes(2);
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('저장에 실패하면 서버 문구를 보여 주고 창을 닫지 않는다', async () => {
    vi.mocked(updateAttendance).mockRejectedValue(new Error('하차한 수강생입니다.'));
    await openEditModal();
    await submitReason('병원 진료');
    expect(document.body.textContent).toContain('하차한 수강생입니다.');
    expect(document.querySelector('textarea')).not.toBeNull();
  });

  it('아직 시작하지 않은 수업은 수정할 수 없다', async () => {
    const attendance = await getScheduleAttendance('s1');
    vi.mocked(getScheduleAttendance).mockResolvedValue({
      ...attendance,
      serverTime: '2026-12-10T23:59:00.000Z',
    });
    await renderPage();
    const buttons = [...container.querySelectorAll<HTMLButtonElement>('tbody button')];
    expect(buttons.every((button) => button.disabled)).toBe(true);
  });

  it('관리자가 공결로 고치면 입실 기록이 없어도 최종 결과에 보인다', async () => {
    await renderPage();
    const row = [...container.querySelectorAll('tbody tr')].find((tr) =>
      tr.textContent?.includes('강예린'),
    );
    expect(row?.textContent).toContain('기록 없음');
    expect(row?.textContent).toContain('공결');
    expect(row?.textContent).toContain('관리자 수정');
  });
});
