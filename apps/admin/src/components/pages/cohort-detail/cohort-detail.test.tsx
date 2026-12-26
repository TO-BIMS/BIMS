import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getCohortMonitor, getCohortStudents } from '@/api/cohort-detail';
import type { CohortMonitorDetail, CohortStudent } from '@/lib/schema/cohort-detail';
import type { AdminCohortDetail } from '@/lib/schema/cohorts';

import { CohortDetailHeader } from './cohort-detail-header';
import { CohortMonitoring } from './cohort-monitoring';
import { CohortStudentList } from './cohort-student-list';

vi.mock('@/api/cohort-detail', () => ({ getCohortMonitor: vi.fn(), getCohortStudents: vi.fn() }));

const ID = '64b0000000000000000000a1';
const RISK_ID = '64b0000000000000000000b1';

const inProgress: CohortMonitorDetail = {
  cohort: {
    id: ID,
    courseCode: 'FE',
    courseName: '프론트엔드',
    number: 16,
    name: 'FE 16기',
    status: 'IN_PROGRESS',
    recruitState: 'CLOSED',
    recruitStartAt: '2026-08-23T15:00:00.000Z',
    recruitEndAt: '2026-09-18T14:59:59.000Z',
    startDate: '2026-10-05',
    endDate: '2027-03-31',
  },
  dday: { kind: 'END', date: '2027-03-31', days: 97 },
  risks: [
    {
      studentId: RISK_ID,
      name: '박민준',
      attendanceRate: 94.2,
      consecutiveAbsences: 0,
      lateCount: 5,
      reasons: ['LATE_COUNT'],
    },
  ],
  learning: {
    progressRate: 41,
    attendanceRate: 93.8,
    projectProgress: null,
    assignmentSubmitRate: null,
    missingAssignments: null,
  },
  completion: { met: 26, total: 28, completed: 0 },
  enrollment: { confirmed: 29, total: 30 },
  recruitment: {
    received: 48,
    reviewed: 48,
    accepted: 30,
    rejected: 18,
    capacity: 30,
    receivedRate: 160,
    waiting: [],
    waitingCount: 0,
  },
  today: {
    cohortId: ID,
    cohortName: 'FE 16기',
    cohortBadge: 'FE 16',
    courseCode: 'FE',
    state: 'IN_CLASS',
    isTeamProject: false,
    startAt: '2026-12-24T00:00:00.000Z',
    endAt: '2026-12-24T09:00:00.000Z',
    total: 28,
    present: 24,
    late: 2,
    unconfirmed: 2,
    rate: 86,
  },
  week: [],
  monthlyAttendance: [
    { month: '2026-10', rate: 95.2 },
    { month: '2026-11', rate: null },
  ],
  criteria: { attendanceRateMin: 80, consecutiveAbsenceAlert: 3, lateCountAlert: 4 },
};
const recruiting: CohortMonitorDetail = {
  ...inProgress,
  risks: null,
  learning: null,
  completion: null,
  today: null,
  monthlyAttendance: null,
};
const ended: CohortMonitorDetail = {
  ...inProgress,
  dday: null,
  risks: null,
  enrollment: null,
  today: null,
  week: null,
};

const student: CohortStudent = {
  id: RISK_ID,
  name: '박민준',
  status: 'ENROLLED',
  attendanceRate: 94.2,
  lateCount: 5,
  isRisk: true,
};

let container: HTMLDivElement;
let root: Root;

const render = (node: ReactNode) =>
  act(async () => {
    root.render(<QueryClientProvider client={new QueryClient()}>{node}</QueryClientProvider>);
  });
const cardTitles = () => [...container.querySelectorAll('h2')].map((title) => title.textContent);
const showMonitoring = async (monitor: CohortMonitorDetail) => {
  vi.mocked(getCohortMonitor).mockResolvedValue(monitor);
  await render(<CohortMonitoring cohortId={ID} today="2026-12-24" />);
  await vi.waitFor(() => expect(cardTitles().length).toBeGreaterThan(0));
};
const showStudents = async (
  students: CohortStudent[],
  monitor = inProgress,
  canViewStudents = false,
) => {
  vi.mocked(getCohortMonitor).mockResolvedValue(monitor);
  vi.mocked(getCohortStudents).mockResolvedValue(students);
  await render(<CohortStudentList cohortId={ID} canViewStudents={canViewStudents} />);
  await vi.waitFor(() => expect(container.textContent).not.toContain('불러오는 중'));
};

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  vi.clearAllMocks();
  container = document.createElement('div');
  root = createRoot(container);
});
afterEach(() => act(() => root.unmount()));

describe('모니터링: 상태에 맞는 항목만 그린다 (19번)', () => {
  it('진행 중', async () => {
    await showMonitoring(inProgress);
    expect(cardTitles()).toEqual([
      '당일 출결',
      '이번 주 일정',
      '위험 신호',
      '월별 출석률',
      '학습 진행',
      '수료 · 수강 확정 현황',
      '지원 내역',
    ]);
    expect(container.textContent).toContain('이번 주 · 12-21 (월) ~ 12-27 (일)');
    expect(container.textContent).toContain('48/30');
    expect(container.textContent).toContain('160%');
    // 수업이 없던 달은 0%로 보이지 않는다
    expect(container.textContent).toContain('2026-11 수업 없음');
    // 과제·팀 프로젝트를 쓰지 않으면 그 줄이 없다
    expect(container.textContent).not.toContain('과제');
    expect(container.textContent).not.toContain('프로젝트 진척');
  });

  it('모집 중', async () => {
    await showMonitoring(recruiting);
    expect(cardTitles()).toEqual(['이번 주 일정', '수강 확정 현황', '지원 내역']);
  });

  it('종료', async () => {
    await showMonitoring(ended);
    expect(cardTitles()).toEqual(['월별 출석률', '학습 진행', '수료 현황', '지원 내역']);
  });

  it('신청 권한이 없어 recruitment가 null이면 지원 내역을 그리지 않는다', async () => {
    await showMonitoring({ ...inProgress, recruitment: null });
    expect(cardTitles()).not.toContain('지원 내역');
  });

  it('그릴 출석률이 하나도 없으면 안내한다', async () => {
    await showMonitoring({ ...inProgress, monthlyAttendance: [{ month: '2026-12', rate: null }] });
    expect(container.textContent).toContain('아직 출석 기록이 없습니다.');
  });
});

describe('제목 줄의 "기수 수정"', () => {
  const show = async (
    status: AdminCohortDetail['status'],
    canEdit: boolean,
    isSuperAdmin = false,
  ) => {
    vi.mocked(getCohortMonitor).mockResolvedValue(inProgress);
    const cohort = { id: ID, name: 'FE 16기', status } as AdminCohortDetail;
    await render(
      <CohortDetailHeader cohort={cohort} canEdit={canEdit} isSuperAdmin={isSuperAdmin} />,
    );
    return {
      link: container.querySelector(`a[href="/cohorts/${ID}/edit"]`),
      button: container.querySelector<HTMLButtonElement>('button'),
    };
  };

  it('권한이 없으면 숨긴다', async () => {
    expect(await show('IN_PROGRESS', false)).toEqual({ link: null, button: null });
  });

  it('진행 중이면 누를 수 있다', async () => {
    expect((await show('IN_PROGRESS', true)).link).not.toBeNull();
  });

  it('종료된 기수는 admin에게 비활성이다', async () => {
    const { link, button } = await show('ENDED', true);
    expect(link).toBeNull();
    expect(button?.disabled).toBe(true);
  });

  it('종료된 기수도 super_admin은 누를 수 있다', async () => {
    expect((await show('ENDED', true, true)).link).not.toBeNull();
  });
});

describe('수강생 목록 탭', () => {
  it('하차한 수강생이 있을 때만 하차 인원을 함께 보여 준다', async () => {
    await showStudents([student]);
    expect(container.querySelector('p')?.textContent).toBe('1명 · 이름순');
  });

  it('하차한 수강생의 값도 응답 그대로 그린다', async () => {
    const dropped = { ...student, id: ID, status: 'DROPPED', lateCount: 2, isRisk: false } as const;
    await showStudents([student, dropped]);
    expect(container.querySelector('p')?.textContent).toBe('2명(하차 1명 포함) · 이름순');
    const row = container.querySelectorAll('tbody tr')[1]!;
    expect(row.textContent).toBe('박민준DROP94.2%2회');
  });

  it('출석률이 null이면 출석률과 지각을 모두 비운다', async () => {
    const waiting = { ...student, attendanceRate: null, lateCount: 0, isRisk: false };
    await showStudents([waiting], recruiting);
    expect(container.querySelector('tbody tr')?.textContent).toBe('박민준재적');
  });

  it('위험 사유에 걸린 항목만 색을 넣는다', async () => {
    await showStudents([student]);
    const cells = container.querySelectorAll('tbody td');
    expect(cells[2]!.className).not.toContain('text-status');
    expect(cells[3]!.className).toContain('text-status-caution-fg');
    expect(cells[4]!.textContent).toBe('위험');
  });

  it('STUDENTS_VIEW 권한이 있을 때만 상세 보기 버튼과 안내가 보인다', async () => {
    await showStudents([student]);
    expect(container.querySelector('tbody a')).toBeNull();
    expect(container.textContent).not.toContain('이메일과 전화번호는');

    await showStudents([student], inProgress, true);
    expect(container.querySelector('tbody a')?.getAttribute('href')).toBe(`/students/${RISK_ID}`);
    expect(container.textContent).toContain('이메일과 전화번호는 수강생 상세에서 볼 수 있습니다.');
  });

  it('수강생이 없으면 안내한다', async () => {
    await showStudents([]);
    expect(container.textContent).toContain('등록된 수강생이 없습니다.');
  });
});
