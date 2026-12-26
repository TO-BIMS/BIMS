import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { deleteTeam, deleteTeamProject, getTeamProjects } from '@/api/cohort-detail';
import { ApiError } from '@/api/core';
import type { Team, TeamProject } from '@/lib/schema/cohort-detail';

import { CohortTeamProjects } from './cohort-team-projects';

const { search } = vi.hoisted(() => ({ search: { value: '' } }));
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(search.value),
}));
vi.mock('@/api/cohort-detail', () => ({
  createTeamProject: vi.fn(),
  deleteTeam: vi.fn(),
  deleteTeamProject: vi.fn(),
  getTeamProjects: vi.fn(),
  updateTeamProject: vi.fn(),
}));

const ID = '64b0000000000000000000a1';

const team: Team = {
  id: '팀1',
  number: 1,
  name: '집중 메이트',
  projectName: '스터디 타이머',
  topic: null,
  repoUrl: 'https://github.com/fe16-1team',
  siteUrl: null,
  progress: 20,
  memo: '첫 줄\n둘째 줄',
  members: [
    { studentId: 's1', name: '강예린', role: '팀장', dropped: false },
    { studentId: 's2', name: '문지호', role: '개발', dropped: true },
  ],
};
const emptyTeam: Team = {
  ...team,
  id: '팀2',
  number: 2,
  name: null,
  projectName: null,
  repoUrl: null,
  memo: null,
  progress: 0,
  members: [],
};
const makeProject = (round: number, teams: Team[]): TeamProject => ({
  id: `차수${round}`,
  round,
  title: `${round}차 팀 프로젝트`,
  startDate: '2026-12-17',
  endDate: '2027-01-15',
  teams,
});

let container: HTMLDivElement;
let root: Root;

const findButton = (name: string) =>
  [...document.querySelectorAll('button')].find(
    (button) => (button.getAttribute('aria-label') ?? button.textContent) === name,
  );
const click = (name: string) => act(async () => findButton(name)!.click());
const clickInDialog = (name: string) =>
  act(async () =>
    [...document.querySelectorAll<HTMLButtonElement>('dialog button')]
      .find((button) => button.textContent === name)!
      .click(),
  );
const titleInput = () => document.querySelector<HTMLInputElement>('dialog input[name="title"]');
const heading = () => container.querySelector('h2')?.textContent;
const show = async (canEdit = true) => {
  await act(async () =>
    root.render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <CohortTeamProjects cohortId={ID} cohortBadge="FE 16" canEdit={canEdit} />
      </QueryClientProvider>,
    ),
  );
  await vi.waitFor(() => expect(container.textContent).not.toContain('불러오는 중'));
};

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 showModal이 없다
  HTMLDialogElement.prototype.showModal ??= vi.fn();
});
beforeEach(() => {
  vi.clearAllMocks();
  search.value = 'tab=team-projects';
  vi.mocked(getTeamProjects).mockResolvedValue([
    makeProject(1, []),
    makeProject(2, [team, emptyTeam]),
  ]);
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});
afterEach(async () => {
  await act(() => root.unmount());
  container.remove();
});

describe('팀 프로젝트 탭 (19번)', () => {
  it('주소의 차수를 보여 주고, 없거나 틀리면 가장 최근 차수를 보여 준다', async () => {
    for (const [query, title] of [
      ['', '2차 팀 프로젝트'],
      ['round=1', '1차 팀 프로젝트'],
      ['round=9', '2차 팀 프로젝트'],
    ] as const) {
      search.value = query;
      await show();
      expect(heading()).toBe(title);
    }
  });

  it('차수를 고르면 주소에 남긴다', async () => {
    const replaceState = vi.spyOn(window.history, 'replaceState');
    await show();
    await click('1차');
    expect(replaceState).toHaveBeenCalledWith(null, '', '?tab=team-projects&round=1');
    replaceState.mockRestore();
  });

  it('차수가 없으면 안내를 보여 준다', async () => {
    vi.mocked(getTeamProjects).mockResolvedValue([]);
    await show();
    expect(container.textContent).toContain('등록한 차수가 없습니다.');
    expect(findButton('차수 수정')).toBeUndefined();
  });

  it('권한이 없으면 등록·수정·삭제가 없다', async () => {
    await show(false);
    expect(heading()).toBe('2차 팀 프로젝트');
    for (const name of ['차수 등록', '차수 수정', '1팀 삭제']) {
      expect(findButton(name)).toBeUndefined();
    }
    expect(container.querySelector('a[href*="/teams/"]')).toBeNull();
  });

  it('카드는 빈 값의 줄과 팀원 영역을 그리지 않고, 하차한 팀원을 표시한다', async () => {
    await show();
    const [first, second] = container.querySelectorAll('article');
    expect([...first!.querySelectorAll('dt')].map((term) => term.textContent)).toEqual([
      '프로젝트',
      '주소',
      '진척률',
      '메모',
    ]);
    expect([...first!.querySelectorAll('li')].map((item) => item.textContent)).toEqual([
      '강예린 팀장',
      '문지호 개발 · 하차',
    ]);
    expect([...second!.querySelectorAll('dt')].map((term) => term.textContent)).toEqual(['진척률']);
    expect(second!.querySelector('ul')).toBeNull();
    expect(second!.querySelector('h3')!.textContent).toBe('2팀');
  });

  it('주소는 새 탭으로 안전하게 연다', async () => {
    await show();
    const link = container.querySelector<HTMLAnchorElement>('a[target="_blank"]')!;
    expect(link.href).toBe('https://github.com/fe16-1team');
    expect(link.rel).toBe('noopener noreferrer');
  });

  it('차수 삭제를 취소하면 고치던 값이 남은 수정 화면으로 돌아온다', async () => {
    await show();
    await click('차수 수정');
    await act(async () => {
      // React가 입력을 알아채도록 원래 setter로 넣는다
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
        titleInput(),
        '고친 이름',
      );
      titleInput()!.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await clickInDialog('차수 삭제');
    expect(document.querySelector('dialog')!.textContent).toContain(
      '이 차수를 삭제할까요? 삭제하면 되돌릴 수 없습니다.',
    );
    expect(document.activeElement!.textContent).toBe('취소');
    await clickInDialog('취소');
    expect(titleInput()!.value).toBe('고친 이름');
    expect(deleteTeamProject).not.toHaveBeenCalled();
  });

  it('팀이 있는 차수를 삭제하면(409) 모달을 닫고 서버 문구를 토스트로 보여 준다', async () => {
    vi.mocked(deleteTeamProject).mockRejectedValue(
      new ApiError(409, { code: 'CONFLICT', message: '팀이 있어 삭제할 수 없습니다.' }),
    );
    await show();
    await click('차수 수정');
    await clickInDialog('차수 삭제');
    await clickInDialog('삭제');
    expect(deleteTeamProject).toHaveBeenCalledWith('차수2');
    expect(document.querySelector('dialog')).toBeNull();
    expect(container.querySelector('[role="alert"]')!.textContent).toContain(
      '팀이 있어 삭제할 수 없습니다.',
    );
  });

  it('차수 등록 모달에는 삭제가 없고 다음 차수를 보여 준다', async () => {
    await show();
    await click('차수 등록');
    expect(document.querySelector('dialog')!.textContent).toContain('3차');
    expect(findButton('차수 삭제')).toBeUndefined();
  });

  it('팀을 삭제하면 목록을 다시 불러온다', async () => {
    await show();
    await click('1팀 삭제');
    await clickInDialog('삭제');
    expect(deleteTeam).toHaveBeenCalledWith('차수2', '팀1');
    await vi.waitFor(() => expect(getTeamProjects).toHaveBeenCalledTimes(2));
  });
});
