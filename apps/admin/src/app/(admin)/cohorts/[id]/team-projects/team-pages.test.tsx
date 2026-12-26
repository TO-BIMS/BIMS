import { ApiError } from '@repo/api';

import { requirePageAccess } from '@/lib/auth';
import { listCohortStudents } from '@/lib/server/cohort-detail/list-cohort-students';
import { listTeamProjects } from '@/lib/server/cohort-detail/team-projects';
import { findCohort } from '@/lib/server/cohorts';

import TeamEditPage from './[teamProjectId]/teams/[teamId]/edit/page';
import TeamNewPage from './[teamProjectId]/teams/new/page';

vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('404');
  },
  useRouter: vi.fn(),
  useSearchParams: vi.fn(),
}));
vi.mock('@/lib/auth', () => ({ requirePageAccess: vi.fn() }));
vi.mock('@repo/db', () => ({ getCohortBadges: async () => new Map([[ID, 'FE 16']]) }));
vi.mock('@/lib/server/cohorts', () => ({ findCohort: vi.fn() }));
vi.mock('@/lib/server/cohort-detail', async () => ({
  getTeamFormData: (await import('@/lib/server/cohort-detail/get-team-form-data')).getTeamFormData,
}));
vi.mock('@/lib/server/cohort-detail/list-cohort-students', () => ({ listCohortStudents: vi.fn() }));
vi.mock('@/lib/server/cohort-detail/team-projects', () => ({ listTeamProjects: vi.fn() }));

const ID = '64b0000000000000000000a1';
const searchParams = Promise.resolve({});
const openNew = (teamProjectId = '차수', id = ID) =>
  TeamNewPage({ params: Promise.resolve({ id, teamProjectId }), searchParams });
const openEdit = (teamId = '팀', teamProjectId = '차수') =>
  TeamEditPage({ params: Promise.resolve({ id: ID, teamProjectId, teamId }), searchParams });

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(findCohort).mockResolvedValue({ _id: ID } as never);
  vi.mocked(listTeamProjects).mockResolvedValue([{ id: '차수', teams: [{ id: '팀' }] }] as never);
  vi.mocked(listCohortStudents).mockResolvedValue([]);
});

describe('팀 등록·수정 페이지 주소 (ADM-22)', () => {
  it('두 페이지 모두 ASSIGNMENTS 권한을 확인하고, 수정은 그 팀을 넘긴다', async () => {
    await openNew();
    const page = await openEdit();
    expect(vi.mocked(requirePageAccess).mock.calls).toEqual([['ASSIGNMENTS'], ['ASSIGNMENTS']]);
    expect(page.props.children.props).toMatchObject({
      cohort: { id: ID, badge: 'FE 16' },
      team: { id: '팀' },
    });
  });

  it('권한이 없으면 아무것도 조회하지 않는다', async () => {
    // requirePageAccess의 redirect('/')는 예외를 던져 화면을 멈춘다
    vi.mocked(requirePageAccess).mockRejectedValue(new Error('이동 /'));
    await expect(openNew()).rejects.toThrow('이동 /');
    await expect(openEdit()).rejects.toThrow('이동 /');
    expect(findCohort).not.toHaveBeenCalled();
    vi.mocked(requirePageAccess).mockReset();
  });

  it('기수·차수·팀이 없거나 맞지 않으면 404다', async () => {
    await expect(openNew('차수', '없음')).rejects.toThrow('404');
    await expect(openNew('다른 차수')).rejects.toThrow('404');
    await expect(openEdit('다른 팀')).rejects.toThrow('404');
    vi.mocked(findCohort).mockRejectedValue(new ApiError(404, 'NOT_FOUND', '없음'));
    await expect(openNew()).rejects.toThrow('404');
  });
});
