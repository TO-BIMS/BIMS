import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { Mock } from 'vitest';

import { getScheduleAttendance, updateAttendance } from '@/api/attendance';
import { createAssignment, getAssignments, updateAssignment } from '@/api/cohort-detail';
import { banMember } from '@/api/members';
import { createSchedule } from '@/api/schedules';
import { AttendanceBoard } from '@/components/pages/attendance/attendance-board';
import { AuthorBanButton } from '@/components/pages/board/author-ban-button';
import { CohortAssignments } from '@/components/pages/cohort-detail/cohort-assignments';
import type { AttendanceRow } from '@/lib/schema/attendance';
import type { AdminBoardAuthor } from '@/lib/schema/board';
import type { Assignment } from '@/lib/schema/cohort-detail';

import { CalendarCreateButton } from './calendar-create-button';

vi.mock('@/api/attendance', () => ({ getScheduleAttendance: vi.fn(), updateAttendance: vi.fn() }));
vi.mock('@/api/cohort-detail', () => ({
  createAssignment: vi.fn(),
  deleteAssignment: vi.fn(),
  getAssignments: vi.fn(),
  getSubmissions: async () => [],
  updateAssignment: vi.fn(),
}));
vi.mock('@/api/members', () => ({ banMember: vi.fn() }));
vi.mock('@/api/schedules', () => ({ createSchedule: vi.fn() }));
vi.mock('@/hooks/cohorts', () => ({ useCohorts: () => ({ data: [] }) }));
vi.mock('@/hooks/admin-users', () => ({
  useAdminMe: () => ({ data: { permissions: ['MEMBERS'] } }),
  useAdminUserOptions: () => ({ data: [] }),
}));

const NOTICE = '작성하던 내용을 불러왔습니다.';
const RESET = '처음부터 다시 작성';
const COHORT_ID = '64b0000000000000000000a1';
const AT = '2026-12-16T00:00:00.000Z';

const makeAuthor = (userId: string): AdminBoardAuthor => ({
  userId,
  nickname: '회원',
  email: null,
  badges: [],
  withdrawn: false,
  status: 'ACTIVE',
});
const makeRow = (studentId: string): AttendanceRow => ({
  studentId,
  studentName: studentId,
  attendanceId: null,
  checkInAt: AT,
  entryResult: 'PRESENT',
  checkOutAt: AT,
  exitResult: 'CHECKED_OUT',
  finalStatus: 'PRESENT',
  source: 'QR',
  updatedAt: AT,
});
const makeAssignment = (round: number): Assignment => ({
  id: `과제${round}`,
  round,
  title: `이름${round}`,
  description: '',
  dueAt: AT,
  submittedCount: 0,
  studentCount: 2,
});

let container: HTMLDivElement;
let root: Root;
let queryClient: QueryClient;

// 요청 상태는 다음 타이머에서 화면에 반영된다
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 20));
const dialog = () => document.querySelector('dialog');
const click = (parent: ParentNode, name: string, index = 0) =>
  act(async () => {
    [...parent.querySelectorAll('button')]
      .filter(({ textContent }) => textContent === name)
      [index]!.click();
    await wait();
  });
const field = (name: string) =>
  dialog()!.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`)!;
const fill = (name: string, value: string) =>
  act(async () => {
    // React가 입력을 알아채도록 원래 setter로 넣는다
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field(name)), 'value')!.set!.call(
      field(name),
      value,
    );
    field(name).dispatchEvent(new Event('input', { bubbles: true }));
  });
const show = async (children: ReactNode) => {
  await act(async () =>
    root.render(<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>),
  );
  // 조회는 처음 그린 뒤에 시작한다
  await act(wait);
};

const CLOSE_WAYS = {
  취소: () => click(dialog()!, '취소'),
  Esc: () => act(async () => void dialog()!.dispatchEvent(new Event('close'))),
  '바깥 클릭': () =>
    act(async () => {
      dialog()!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      dialog()!.click();
    }),
};

type ModalCase = {
  page: ReactNode;
  openName: string;
  name: string;
  submitName: string;
  /** 저장에 필요한 나머지 칸 */
  others?: [string, string][];
  request: Mock;
};
const CASES: Record<string, ModalCase> = {
  일정: {
    page: <CalendarCreateButton cohortId={COHORT_ID} today="2026-12-16" />,
    openName: '일정 등록',
    name: 'title',
    submitName: '등록',
    request: vi.mocked(createSchedule),
  },
  '회원 차단': {
    page: <AuthorBanButton author={makeAuthor('m1')} />,
    openName: '회원 차단',
    name: 'reason',
    submitName: '회원 차단',
    request: vi.mocked(banMember),
  },
  '출결 수정': {
    page: <AttendanceBoard scheduleId="s1" date="2026-12-16" isToday={false} />,
    openName: '수정',
    name: 'reason',
    submitName: '저장',
    request: vi.mocked(updateAttendance),
  },
  과제: {
    page: <CohortAssignments cohortId={COHORT_ID} cohortBadge="FE 16" canEdit />,
    openName: '과제 등록',
    name: 'title',
    submitName: '등록',
    others: [['dueAt', '2026-12-20T18:00']],
    request: vi.mocked(createAssignment),
  },
};

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 showModal이 없다
  HTMLDialogElement.prototype.showModal ??= vi.fn();
});
beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(getAssignments).mockResolvedValue([1, 2].map(makeAssignment));
  vi.mocked(getScheduleAttendance).mockResolvedValue({
    schedule: {
      id: 's1',
      cohortId: COHORT_ID,
      cohortName: 'FE 16기',
      title: '정규 수업',
      startAt: AT,
      endAt: AT,
      canceledAt: null,
    },
    rows: ['가영', '나영'].map(makeRow),
    serverTime: '2026-12-17T00:00:00.000Z',
  });
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});
afterEach(async () => {
  await act(() => root.unmount());
  container.remove();
});

describe.each(Object.entries(CASES))('%s 모달의 작성하던 내용', (_name, modalCase) => {
  const { page, openName, name, submitName, others = [], request } = modalCase;
  const open = () => click(container, openName);

  it.each(Object.entries(CLOSE_WAYS))('%s로 닫았다 열면 그대로 남는다', async (_way, close) => {
    await show(page);
    await open();
    expect(dialog()!.textContent).not.toContain(NOTICE);
    await fill(name, '쓰던 내용');
    await close();
    expect(dialog()).toBeNull();

    await open();
    expect(field(name).value).toBe('쓰던 내용');
    expect(dialog()!.textContent).toContain(NOTICE);
  });

  it('"처음부터 다시 작성"을 누르면 비우고, 다시 열어도 비어 있다', async () => {
    await show(page);
    await open();
    await fill(name, '쓰던 내용');
    await click(dialog()!, '취소');
    await open();
    await click(dialog()!, RESET);
    expect(field(name).value).toBe('');
    expect(dialog()!.textContent).not.toContain(NOTICE);

    await click(dialog()!, '취소');
    await open();
    expect(field(name).value).toBe('');
    expect(dialog()!.textContent).not.toContain(NOTICE);
  });

  it('저장에 실패하면 남기고, 성공하면 지운다', async () => {
    request.mockRejectedValueOnce(new Error('저장 실패'));
    request.mockResolvedValue({ ...makeAssignment(3), ok: true });
    await show(page);
    await open();
    await fill(name, '쓰던 내용');
    for (const [otherName, value] of others) await fill(otherName, value);
    await click(dialog()!, submitName);
    expect(dialog()!.textContent).toContain('저장 실패');
    await click(dialog()!, '취소');

    await open();
    expect(field(name).value).toBe('쓰던 내용');
    expect(dialog()!.textContent).not.toContain('저장 실패');
    await click(dialog()!, submitName);
    expect(dialog()).toBeNull();
    expect(request).toHaveBeenCalledTimes(2);

    await open();
    expect(field(name).value).toBe('');
    expect(dialog()!.textContent).not.toContain(NOTICE);
  });
});

describe('대상마다 따로 기억한다', () => {
  it('출결: 다른 수강생에게는 보이지 않는다', async () => {
    await show(CASES['출결 수정']!.page);
    await click(container, '수정', 0);
    await fill('reason', '가영 사유');
    await click(dialog()!, '취소');
    await click(container, '수정', 1);
    expect(field('reason').value).toBe('');
    await click(dialog()!, '취소');
    await click(container, '수정', 0);
    expect(field('reason').value).toBe('가영 사유');
  });

  it('회원 차단: 다른 회원에게는 보이지 않는다', async () => {
    await show(<AuthorBanButton author={makeAuthor('m1')} />);
    await click(container, '회원 차단');
    await fill('reason', 'm1 사유');
    await click(dialog()!, '취소');
    await show(<AuthorBanButton author={makeAuthor('m2')} />);
    await click(container, '회원 차단');
    expect(field('reason').value).toBe('');
  });

  it('과제: 차수마다 따로 기억하고, 바꾸지 않은 칸은 새 서버 값으로 보여 준다', async () => {
    await show(CASES['과제']!.page);
    await click(container, '수정');
    await fill('title', '고치던 이름');
    await click(dialog()!, '취소');
    await click(container, '1차');
    await click(container, '수정');
    expect(field('title').value).toBe('이름1');
    await click(dialog()!, '취소');

    vi.mocked(getAssignments).mockResolvedValue([
      makeAssignment(1),
      { ...makeAssignment(2), description: '새 설명' },
    ]);
    await act(async () => {
      await queryClient.invalidateQueries();
      await wait();
    });
    await click(container, '2차');
    await click(container, '수정');
    expect(field('title').value).toBe('고치던 이름');
    expect(field('description').value).toBe('새 설명');

    vi.mocked(updateAssignment).mockResolvedValue(makeAssignment(2));
    await click(dialog()!, '저장');
    await click(container, '수정');
    expect(dialog()!.textContent).not.toContain(NOTICE);
  });
});
