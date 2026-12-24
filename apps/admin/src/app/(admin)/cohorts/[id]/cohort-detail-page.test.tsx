import { ApiError } from '@repo/api';

import {
  CohortAssignments,
  CohortDetailTabs,
  CohortTeamProjects,
} from '@/components/pages/cohort-detail';
import { CalendarCreateButton } from '@/components/ui';
import { requirePageAccess } from '@/lib/auth';
import { listCohortStudents, listSubmissions, listTeamProjects } from '@/lib/server/cohort-detail';
import { findCohort } from '@/lib/server/cohorts';
import { canAccess } from '@/lib/server/role-permissions';
import { listSchedules } from '@/lib/server/schedules';

import CohortDetailPage from './page';

const ID = '64b0000000000000000000a1';

vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('404');
  },
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
}));
vi.mock('@/lib/auth', () => ({ requirePageAccess: vi.fn(async () => ({ role: 'manager' })) }));
vi.mock('@/lib/server/role-permissions', () => ({ canAccess: vi.fn(async () => false) }));
vi.mock('@/lib/server/courses', () => ({ listAdminCourses: vi.fn(async () => []) }));
vi.mock('@/lib/server/schedules', () => ({ listSchedules: vi.fn(async () => []) }));
vi.mock('@/lib/server/cohort-detail', () => ({
  getCohortMonitor: vi.fn(async () => ({})),
  listCohortStudents: vi.fn(async () => []),
  listAssignments: vi.fn(async () => [{ id: '과제1' }, { id: '과제2' }]),
  listSubmissions: vi.fn(async () => []),
  listTeamProjects: vi.fn(async () => []),
}));
vi.mock('@/lib/server/cohorts', () => ({
  findCohort: vi.fn(async () => ({})),
  listAdminCohorts: vi.fn(async () => []),
  toCohortDetail: vi.fn(async () => ({ id: '64b0000000000000000000a1' })),
}));

const open = (id = ID, tab?: string) =>
  CohortDetailPage({ params: Promise.resolve({ id }), searchParams: Promise.resolve({ tab }) });
/** 페이지가 탭 줄에 넘긴 값 */
const openTabs = async (tab?: string) => {
  const page = await open(ID, tab);
  const children = page.props.children.props.children as { type: unknown; props: object }[];
  return children.find(({ type }) => type === CohortDetailTabs)!.props as {
    tab: string;
    action: { type: unknown } | false;
  };
};

beforeEach(() => vi.clearAllMocks());

describe('기수 상세 페이지 /cohorts/[id] (ADM-22)', () => {
  it('권한을 지정하지 않아 모든 관리자가 본다', async () => {
    await open();
    expect(vi.mocked(requirePageAccess).mock.calls).toEqual([[]]);
  });

  it('탭이 없거나 잘못된 값이면 수강생 목록이다', async () => {
    for (const tab of [undefined, 'students', 'wrong']) {
      expect((await openTabs(tab)).tab).toBe('students');
    }
    expect(listCohortStudents).toHaveBeenCalledTimes(3);
    expect(listSchedules).not.toHaveBeenCalled();
  });

  it('?tab=calendar면 캘린더이고, 일정 등록은 SCHEDULES_EDIT 권한이 있을 때만 보인다', async () => {
    expect(await openTabs('calendar')).toMatchObject({ tab: 'calendar', action: false });
    vi.mocked(canAccess).mockImplementation(async (_, access) => access === 'SCHEDULES_EDIT');
    expect(await openTabs('calendar')).toMatchObject({ action: { type: CalendarCreateButton } });
    expect(await openTabs('students')).toMatchObject({ action: false });
  });

  it('?tab=assignments면 수업 과제이고, 최근 차수의 제출까지 미리 채우며 ASSIGNMENTS 권한을 넘긴다', async () => {
    vi.mocked(canAccess).mockImplementation(async (_, access) => access === 'ASSIGNMENTS');
    const page = await open(ID, 'assignments');
    const children = page.props.children.props.children as { type: unknown; props: object }[];
    expect(children.find(({ type }) => type === CohortAssignments)!.props).toMatchObject({
      canEdit: true,
    });
    expect(vi.mocked(listSubmissions).mock.calls).toEqual([['과제2']]);
    expect(listCohortStudents).not.toHaveBeenCalled();
  });

  it('?tab=team-projects면 팀 프로젝트이고, 차수를 미리 채우며 ASSIGNMENTS 권한을 넘긴다', async () => {
    vi.mocked(canAccess).mockImplementation(async (_, access) => access === 'ASSIGNMENTS');
    const page = await open(ID, 'team-projects');
    const children = page.props.children.props.children as { type: unknown; props: object }[];
    expect(children.find(({ type }) => type === CohortTeamProjects)!.props).toMatchObject({
      canEdit: true,
    });
    expect(listTeamProjects).toHaveBeenCalledWith(ID);
    expect(listCohortStudents).not.toHaveBeenCalled();
  });

  it('없는 기수와 잘못된 주소는 404다', async () => {
    await expect(open('없음')).rejects.toThrow('404');
    expect(findCohort).not.toHaveBeenCalled();
    vi.mocked(findCohort).mockRejectedValue(
      new ApiError(404, 'NOT_FOUND', '대상을 찾을 수 없습니다.'),
    );
    await expect(open()).rejects.toThrow('404');
  });
});
