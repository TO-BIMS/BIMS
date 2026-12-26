import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getStudent, getStudentAttendance } from '@/api/students';
import type { AdminStudentDetail, StudentAttendance } from '@/lib/schema/students';

import { StudentDetail } from './student-detail';

vi.mock('@/api/students', () => ({ getStudent: vi.fn(), getStudentAttendance: vi.fn() }));
// 보기 권한만 있는 관리자. 버튼은 student-detail-actions.test.tsx에서 본다
vi.mock('@/hooks/admin-users', () => ({
  useAdminMe: () => ({ data: { permissions: ['STUDENTS_VIEW'] } }),
}));
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('list=page%3D2'),
}));

const admin = { id: '64b0000000000000000000b1', name: '이수진' };
const student: AdminStudentDetail = {
  id: '64b0000000000000000000a1',
  cohortId: '64b0000000000000000000c1',
  cohortName: 'FE 16기',
  cohortBadge: 'FE 16',
  name: '김하늘',
  email: 'haneul@example.com',
  status: 'ENROLLED',
  createdAt: '2026-12-10T05:30:00.000Z',
  phone: '01012345678',
  gender: 'FEMALE',
  linkedAt: '2026-12-10T05:30:00.000Z',
  member: { id: '64b0000000000000000000d1', nickname: '하늘코딩' },
  invite: null,
  drop: null,
  statusHistory: [],
  infoHistory: [],
  memos: [],
};
const attendance: StudentAttendance = {
  summary: {
    attendanceRate: 95,
    classDays: 60,
    present: 52,
    late: 3,
    earlyLeave: 1,
    absent: 2,
    excused: 2,
    unconfirmed: 0,
  },
  records: {
    data: [
      {
        scheduleId: '64b0000000000000000000e1',
        title: '수업',
        startAt: '2026-12-14T00:00:00.000Z',
        endAt: '2026-12-14T09:00:00.000Z',
        checkInAt: null,
        entryResult: null,
        checkOutAt: null,
        exitResult: null,
        finalStatus: 'EXCUSED',
        source: 'ADMIN',
        comments: [
          {
            from: 'ABSENT',
            to: 'EXCUSED',
            reason: '병원 진료 증빙 제출',
            by: admin,
            at: '2026-12-16T01:20:00.000Z',
          },
          {
            from: null,
            to: 'ABSENT',
            reason: '연락이 닿지 않음',
            by: admin,
            at: '2026-12-15T01:20:00.000Z',
          },
        ],
      },
    ],
    page: { page: 1, limit: 20, total: 21, totalPages: 2 },
  },
};
const noRecords: StudentAttendance['records'] = {
  data: [],
  page: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

let container: HTMLDivElement;
let root: Root;

const findCard = (title: string) =>
  [...container.querySelectorAll('section')].find(
    (section) => section.querySelector('h2')?.textContent === title,
  );
const show = async (
  detail: Partial<AdminStudentDetail> = {},
  attendanceData: Partial<StudentAttendance> = {},
) => {
  vi.mocked(getStudent).mockResolvedValue({ ...student, ...detail });
  vi.mocked(getStudentAttendance).mockResolvedValue({ ...attendance, ...attendanceData });
  // 한 테스트에서 다시 부르면 앞에서 그린 화면을 지우고 새로 그린다
  act(() => root.unmount());
  root = createRoot(container);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <StudentDetail id={student.id} attendancePage={1} />
      </QueryClientProvider>,
    ),
  );
  await vi.waitFor(() => {
    expect(container.textContent).toContain('김하늘');
    expect(container.textContent).not.toContain('불러오는 중');
  });
};
const getHistory = () =>
  [...findCard('이력')!.querySelectorAll('tbody tr')].map((row) =>
    [...row.querySelectorAll('td')].slice(1).map((cell) => cell.textContent),
  );

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  container = document.createElement('div');
  root = createRoot(container);
});
afterEach(() => act(() => root.unmount()));

describe('수강생 상세 조회 (ADM-10)', () => {
  it('정보를 보여 주고 기수 뱃지는 기수 상세로 간다', async () => {
    await show();
    const values = [...findCard('수강생 정보')!.querySelectorAll('dd')].map((dd) => dd.textContent);
    expect(values).toEqual([
      '김하늘',
      'haneul@example.com',
      '010-1234-5678',
      '여',
      'FE 16',
      '재적',
    ]);
    expect(findCard('수강생 정보')!.querySelector('a')?.getAttribute('href')).toBe(
      `/cohorts/${student.cohortId}`,
    );
    expect(findCard('회원 계정')!.textContent).toContain('하늘코딩2026.12.10 14:30 연결');
    expect(findCard('관리자 메모')!.textContent).toContain('작성한 메모가 없습니다.');
  });

  it('전화번호와 성별이 없으면 "-"로 보여 준다', async () => {
    await show({ phone: null, gender: null });
    const values = [...findCard('수강생 정보')!.querySelectorAll('dd')].map((dd) => dd.textContent);
    expect(values.slice(2, 4)).toEqual(['-', '-']);
  });

  it('출결 요약: 출석률이 없으면 "-", 개강 전 취소면 계산하지 않는다고 안내한다', async () => {
    await show();
    const readSummary = () =>
      [...findCard('출결 요약')!.querySelectorAll('dd')].map((dd) => dd.textContent);
    expect(readSummary()).toEqual(['95%', '60', '52', '3', '1', '2', '2', '0']);

    await show({}, { summary: { ...attendance.summary!, attendanceRate: null, classDays: 0 } });
    expect(readSummary()[0]).toBe('-');

    await show({ status: 'DROPPED' }, { summary: null, records: noRecords });
    expect(findCard('출결 요약')!.textContent).toContain(
      '개강 전 취소한 수강생은 출석률을 계산하지 않습니다.',
    );
    expect(findCard('전체 출결 기록')!.textContent).toContain('출결 기록이 없습니다.');
  });

  it('하차한 수강생도 하차 시점까지의 값을 보여 준다', async () => {
    await show({ status: 'DROPPED' });
    expect(findCard('출결 요약')!.textContent).toContain('95%');
    expect(findCard('출결 요약')!.textContent).not.toContain('어제');
  });

  it('출결 기록 아래에 코멘트를 모두 보여 주고, 쪽을 바꿔도 돌아갈 목록 조건을 유지한다', async () => {
    await show();
    const card = findCard('전체 출결 기록')!;
    expect(card.querySelector('tbody tr')!.textContent).toBe(
      '2026.12.14 (월)09:00 ~ 18:00----공결관리자 수정',
    );
    expect([...card.querySelectorAll('li')].map((item) => item.textContent)).toEqual([
      '관리자 이수진의 코멘트결석 → 공결 · 병원 진료 증빙 제출2026.12.16 10:20',
      '관리자 이수진의 코멘트기록 없음 → 결석 · 연락이 닿지 않음2026.12.15 10:20',
    ]);
    expect(card.querySelector('nav a')?.getAttribute('href')).toBe(
      `/students/${student.id}?list=page%3D2&attendancePage=2`,
    );
  });

  it('연결된 계정이 없고 마지막 메일이 가지 않았을 때만 재발송을 안내한다', async () => {
    const invite = { state: 'VALID', expiresAt: '2027-01-10T00:00:00.000Z' } as const;
    await show({ member: null, linkedAt: null, invite: { ...invite, emailFailed: false } });
    expect(findCard('회원 계정')!.textContent).toBe('회원 계정연결된 계정이 없습니다.');

    await show({ member: null, linkedAt: null, invite: { ...invite, emailFailed: true } });
    expect(findCard('회원 계정')!.textContent).toContain(
      '마지막 초대 메일이 전송되지 않았습니다. 초대 메일을 재발송해 주세요.',
    );
  });

  it('이력은 상태·정보·등록을 최신순으로 합치고, 복귀한 수강생의 하차를 두 번 적지 않는다', async () => {
    const droppedAt = '2026-12-16T02:05:00.000Z';
    await show({
      drop: {
        type: 'DROP_OUT',
        reason: '개인 사정',
        droppedBy: admin,
        droppedAt,
        restoredBy: admin,
        restoredAt: '2026-12-17T02:05:00.000Z',
      },
      statusHistory: [
        {
          from: 'DROPPED',
          to: 'ENROLLED',
          by: admin,
          at: '2026-12-17T02:05:00.000Z',
          reason: null,
        },
        { from: 'ENROLLED', to: 'DROPPED', by: admin, at: droppedAt, reason: '개인 사정' },
        {
          from: 'ON_LEAVE',
          to: 'ENROLLED',
          by: admin,
          at: '2026-12-14T02:05:00.000Z',
          reason: '복학',
        },
      ],
      infoHistory: [
        {
          field: 'phone',
          from: null,
          to: '01012345678',
          by: admin,
          at: '2026-12-15T07:20:00.000Z',
        },
      ],
    });
    expect(getHistory()).toEqual([
      ['복귀 · DROP → 재적', '이수진'],
      ['DROP 처리 (하차 · 개인 사정)', '이수진'],
      ['정보 수정 · 전화번호', '이수진'],
      ['상태 변경 · 휴학 → 재적 (복학)', '이수진'],
      ['수강생 등록 (수강 확정)', '-'],
    ]);
    // 하차 기록이 남아 있어도 상태는 지금 값이다
    expect(findCard('수강생 정보')!.textContent).toContain('재적');
    expect(findCard('수강생 정보')!.textContent).not.toContain('DROP');
  });
});
