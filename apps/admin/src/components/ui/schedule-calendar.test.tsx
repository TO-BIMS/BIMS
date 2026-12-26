import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getSchedules, updateSchedule } from '@/api/schedules';
import type { Schedule } from '@/lib/schema/schedules';

import { ScheduleCalendar } from './schedule-calendar';

vi.mock('@/api/schedules', () => ({
  createSchedule: vi.fn(),
  deleteSchedule: vi.fn(),
  getSchedules: vi.fn(),
  updateSchedule: vi.fn(),
}));
vi.mock('@/hooks/cohorts', () => ({ useCohorts: () => ({ data: [] }) }));
vi.mock('@/hooks/courses', () => ({ useCourses: () => ({ data: [] }) }));
vi.mock('@/hooks/admin-users', () => ({ useAdminUserOptions: () => ({ data: [] }) }));

const COHORT_ID = '64b0000000000000000000a1';
const LOADING = '일정을 불러오는 중입니다…';

const canceledClass: Schedule = {
  id: '64b0000000000000000000b1',
  cohortId: COHORT_ID,
  cohortName: 'FE 16기',
  cohortBadge: 'FE 16',
  adminUser: null,
  type: 'CLASS',
  title: '정규 수업',
  startAt: '2026-12-16T00:00:00.000Z',
  endAt: '2026-12-16T09:00:00.000Z',
  recurrenceId: '64b0000000000000000000c1',
  source: 'AUTO',
  canceledAt: '2026-12-10T00:00:00.000Z',
};

let container: HTMLDivElement;
let root: Root;

const dialog = () => document.querySelector('dialog');
const findButton = (name: string, parent: ParentNode = document) =>
  [...parent.querySelectorAll('button')].find(
    (button) => (button.getAttribute('aria-label') ?? button.textContent) === name,
  )!;
// 요청 상태는 다음 타이머에서 화면에 반영된다
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 20));
const click = (button: HTMLElement) =>
  act(async () => {
    button.click();
    await wait();
  });
const clickInDialog = (name: string) => click(findButton(name, dialog()!));
const field = (name: string) => dialog()!.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
const fill = (name: string, value: string) =>
  act(async () => {
    // React가 입력을 알아채도록 원래 setter로 넣는다
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
      field(name),
      value,
    );
    field(name).dispatchEvent(new Event('input', { bubbles: true }));
  });

const show = async (schedule: Schedule = canceledClass) => {
  vi.mocked(getSchedules).mockResolvedValue([schedule]);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ScheduleCalendar cohortId={COHORT_ID} today="2026-12-16" canEdit />
      </QueryClientProvider>,
    ),
  );
  // 조회는 처음 그린 뒤에 시작한다
  await act(wait);
};
const openSchedule = () => click(container.querySelector<HTMLButtonElement>('td button')!);

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 showModal이 없다
  HTMLDialogElement.prototype.showModal ??= vi.fn();
});
beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(updateSchedule).mockResolvedValue({ updatedCount: 1 });
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});
afterEach(async () => {
  await act(() => root.unmount());
  container.remove();
});

describe('일정 수정은 바꾼 항목만 보낸다 (04번)', () => {
  it('휴강인 수업의 제목만 바꿔 "이후 모두"로 저장하면 휴강과 시각을 보내지 않는다', async () => {
    await show();
    await openSchedule();
    await fill('title', '특별 수업');
    await clickInDialog('저장');
    await click(dialog()!.querySelector<HTMLInputElement>('input[value="following"]')!);
    await clickInDialog('수정');
    expect(updateSchedule).toHaveBeenCalledExactlyOnceWith(
      canceledClass.id,
      { title: '특별 수업' },
      'following',
    );
    expect(dialog()).toBeNull();
  });

  it('휴강만 풀면 canceled만 보낸다', async () => {
    await show();
    await openSchedule();
    await click(field('canceled'));
    await clickInDialog('저장');
    await clickInDialog('수정');
    expect(updateSchedule).toHaveBeenCalledExactlyOnceWith(
      canceledClass.id,
      { canceled: false },
      'one',
    );
  });

  it('종료만 바꿔도 시작과 종료를 함께 보낸다', async () => {
    await show({ ...canceledClass, recurrenceId: null });
    await openSchedule();
    await fill('endAt', '2026-12-16T17:00');
    await clickInDialog('저장');
    expect(updateSchedule).toHaveBeenCalledExactlyOnceWith(
      canceledClass.id,
      { startAt: canceledClass.startAt, endAt: '2026-12-16T08:00:00.000Z' },
      'one',
    );
  });

  it('바꾼 것이 없으면 범위를 묻지 않고 요청 없이 닫는다', async () => {
    await show();
    await openSchedule();
    await clickInDialog('저장');
    expect(dialog()).toBeNull();
    expect(updateSchedule).not.toHaveBeenCalled();
  });
});

describe('작성하던 일정 수정 내용', () => {
  it('닫았다 열어도 남고, 저장하면 바꾼 항목만 보낸 뒤 지운다', async () => {
    await show({ ...canceledClass, recurrenceId: null });
    await openSchedule();
    await fill('title', '특별 수업');
    await clickInDialog('취소');
    await openSchedule();
    expect(field('title').value).toBe('특별 수업');
    await clickInDialog('저장');
    expect(updateSchedule).toHaveBeenCalledExactlyOnceWith(
      canceledClass.id,
      { title: '특별 수업' },
      'one',
    );

    await openSchedule();
    expect(field('title').value).toBe(canceledClass.title);
    expect(dialog()!.textContent).not.toContain('작성하던 내용을 불러왔습니다.');
  });

  it('범위 창에서 취소하면 일정 모달로 돌아가고 바꾼 값이 남는다', async () => {
    await show();
    await openSchedule();
    await fill('title', '특별 수업');
    await clickInDialog('저장');
    await clickInDialog('취소');
    expect(field('title').value).toBe('특별 수업');
  });

  it('범위 창에서 Esc로 닫아도 바꾼 값이 남는다', async () => {
    await show();
    await openSchedule();
    await fill('title', '특별 수업');
    await clickInDialog('저장');
    await act(async () => void dialog()!.dispatchEvent(new Event('close')));
    expect(dialog()).toBeNull();
    await openSchedule();
    expect(field('title').value).toBe('특별 수업');
  });

  it('바꾸지 않고 닫으면 안내하지 않는다', async () => {
    await show();
    await openSchedule();
    await clickInDialog('취소');
    await openSchedule();
    expect(dialog()!.textContent).not.toContain('작성하던 내용을 불러왔습니다.');
  });
});

describe('일정 달력', () => {
  it('다른 달을 불러오는 동안 달력 틀을 두고 안내하고, 다 불러오면 안내를 지운다', async () => {
    await show();
    expect(container.textContent).not.toContain(LOADING);
    let finish: (schedules: Schedule[]) => void = () => {};
    vi.mocked(getSchedules).mockReturnValue(new Promise((resolve) => (finish = resolve)));
    await click(findButton('다음 달'));
    expect(container.querySelector('[role="status"]')?.textContent).toBe(LOADING);
    expect(container.querySelector('table')).not.toBeNull();
    await act(async () => {
      finish([]);
      await wait();
    });
    expect(container.textContent).not.toContain(LOADING);
  });

  it('저장하는 동안에는 바깥을 눌러도 모달이 닫히지 않는다', async () => {
    vi.mocked(updateSchedule).mockReturnValue(new Promise(() => {}));
    await show({ ...canceledClass, recurrenceId: null });
    await openSchedule();
    await fill('title', '특별 수업');
    await clickInDialog('저장');
    await act(async () => {
      dialog()!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      dialog()!.click();
    });
    expect(dialog()).not.toBeNull();
  });
});
