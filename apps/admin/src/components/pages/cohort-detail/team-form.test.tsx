import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { createTeam, updateTeam } from '@/api/cohort-detail';
import { ApiError } from '@/api/core';
import {
  teamFormSchema,
  type CohortStudent,
  type Team,
  type TeamProject,
} from '@/lib/schema/cohort-detail';

import { TeamForm } from './team-form';

const { push, refresh } = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh }) }));
vi.mock('@/api/cohort-detail', () => ({ createTeam: vi.fn(), updateTeam: vi.fn() }));

const BACK = '/cohorts/기수?tab=team-projects&round=1';

const makeStudent = (id: string, name: string, dropped = false): CohortStudent => ({
  id,
  name,
  status: dropped ? 'DROPPED' : 'ENROLLED',
  linked: true,
  attendanceRate: null,
  lateCount: 0,
  isRisk: false,
});
const students = [
  makeStudent('s1', '강예린'),
  makeStudent('s2', '문지호', true),
  makeStudent('s3', '심은우'),
  makeStudent('s4', '한지민', true),
];
const makeTeam = (number: number, members: Team['members']): Team => ({
  id: `팀${number}`,
  number,
  name: null,
  projectName: null,
  topic: null,
  repoUrl: null,
  siteUrl: null,
  progress: 10,
  memo: null,
  members,
});
const first = makeTeam(1, [
  { studentId: 's1', name: '강예린', role: '팀장', dropped: false },
  { studentId: 's2', name: '문지호', role: '개발', dropped: true },
]);
const third = makeTeam(3, [{ studentId: 's3', name: '심은우', role: '팀장', dropped: false }]);
const teamProject: TeamProject = {
  id: '차수',
  round: 1,
  title: '1차 팀 프로젝트',
  startDate: '2026-12-17',
  endDate: '2027-01-15',
  teams: [first, third],
};

let container: HTMLDivElement;
let root: Root;

const findButton = (name: string) =>
  [...container.querySelectorAll('button')].find(
    (button) => (button.getAttribute('aria-label') ?? button.textContent) === name,
  )!;
const click = (name: string) => act(async () => findButton(name).click());
const options = () =>
  [...container.querySelector('select')!.options]
    .filter(({ value }) => value)
    .map(({ textContent, disabled }) => [textContent, disabled]);
const show = (team?: Team) =>
  act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <TeamForm
          cohort={{ id: '기수', name: 'FE 16기' }}
          teamProject={teamProject}
          students={students}
          team={team}
        />
      </QueryClientProvider>,
    ),
  );

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  vi.clearAllMocks();
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});
afterEach(async () => {
  await act(() => root.unmount());
  container.remove();
});

describe('팀 등록·수정 페이지 (19번)', () => {
  it('등록은 팀원 줄 없이 시작하고, 비운 값을 null로 보낸 뒤 보던 차수로 돌아간다', async () => {
    await show();
    expect(container.textContent).toContain('4팀');
    expect(container.querySelector('select')).toBeNull();
    await click('등록');
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith(BACK));
    expect(refresh).toHaveBeenCalled();
    expect(createTeam).toHaveBeenCalledWith('차수', {
      name: null,
      projectName: null,
      topic: null,
      repoUrl: null,
      siteUrl: null,
      progress: 0,
      memo: null,
      members: [],
    });
  });

  it('등록에 성공한 뒤 화면이 바뀌기 전에 다시 눌러도 한 번만 보낸다', async () => {
    vi.mocked(createTeam).mockResolvedValueOnce(first);
    await show();
    await click('등록');
    // 가짜 응답이 바로 끝나므로 성공 상태가 화면에 반영될 때까지 기다린다
    await act(async () => new Promise((resolve) => setTimeout(resolve, 20)));
    await click('등록');
    expect(createTeam).toHaveBeenCalledTimes(1);
  });

  it('뒤로 가기와 취소도 보던 차수로 간다', async () => {
    await show(first);
    expect([...container.querySelectorAll('a')].map((link) => link.getAttribute('href'))).toEqual([
      BACK,
      BACK,
    ]);
  });

  it('새 팀에는 하차한 수강생이 없고, 다른 팀 수강생은 고를 수 없다', async () => {
    await show();
    await click('+ 팀원 추가');
    expect(options()).toEqual([
      ['강예린 (1팀)', true],
      ['심은우 (3팀)', true],
    ]);
  });

  it('원래 있던 하차 수강생은 줄을 빼도 저장 전까지 다시 고를 수 있다', async () => {
    await show(first);
    await click('팀원 2 빼기');
    expect(options()).toEqual([
      ['강예린', false],
      ['문지호 (하차)', false],
      ['심은우 (3팀)', true],
    ]);
  });

  it('진척률을 비우고 벗어나면 0이 되고 오류가 없다', async () => {
    await show(first);
    const input = container.querySelector<HTMLInputElement>('input[name="progress"]')!;
    await act(async () => {
      input.focus();
      // React가 입력을 알아채도록 원래 setter로 넣는다
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, '');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(input.value).toBe('');
    await act(async () => input.blur());
    expect(input.value).toBe('0');
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('팀원은 20명까지 추가한다', async () => {
    await show();
    for (let count = 0; count < 20; count += 1) await click('+ 팀원 추가');
    expect(findButton('+ 팀원 추가').disabled).toBe(true);
  });

  it('중복 배정(409)은 팀원 카드에, 그 밖의 오류는 버튼 위에 보여 주고 페이지에 남는다', async () => {
    vi.mocked(updateTeam).mockRejectedValueOnce(
      new ApiError(409, {
        code: 'STUDENT_ALREADY_IN_TEAM',
        message: '이미 다른 팀에 배정된 수강생이 있습니다.',
      }),
    );
    await show(first);
    await click('저장');
    const membersCard = container.querySelectorAll('section')[1]!;
    await vi.waitFor(() =>
      expect(membersCard.textContent).toContain('이미 다른 팀에 배정된 수강생이 있습니다.'),
    );
    expect(container.textContent!.split('이미 다른 팀에 배정된').length).toBe(2);

    vi.mocked(updateTeam).mockRejectedValueOnce(
      new ApiError(500, { code: 'INTERNAL', message: '잠시 뒤 다시 시도해 주세요.' }),
    );
    await click('저장');
    await vi.waitFor(() => expect(container.textContent).toContain('잠시 뒤 다시 시도해 주세요.'));
    expect(membersCard.textContent).not.toContain('이미 다른 팀에 배정된');
    expect(push).not.toHaveBeenCalled();
  });
});

describe('teamFormSchema', () => {
  const values = {
    name: '',
    projectName: '',
    topic: '',
    repoUrl: '',
    siteUrl: '',
    progress: 0,
    memo: '',
    members: [] as { studentId: string | null; role: string }[],
  };
  const getMessages = (change: object) =>
    teamFormSchema
      .safeParse({ ...values, ...change })
      .error?.issues.map(({ message }) => message) ?? [];

  it('주소와 진척률을 검사한다', () => {
    expect(getMessages({ repoUrl: 'https://github.com/a' })).toEqual([]);
    expect(getMessages({ repoUrl: 'javascript:alert(1)' })).toEqual([
      'http 또는 https 주소를 입력해 주세요.',
    ]);
    expect(getMessages({ siteUrl: `https://a.kr/${'a'.repeat(500)}` })).toContain(
      '주소는 500자 이내로 입력해 주세요.',
    );
    for (const progress of [null, undefined, -1, 101, 1.5]) {
      expect(getMessages({ progress })).toEqual(['0~100 사이의 정수로 입력해 주세요.']);
    }
  });

  it('팀원 줄을 검사하고, 비운 줄끼리는 중복으로 보지 않는다', () => {
    const blank = { studentId: '', role: '개발' };
    expect(getMessages({ members: [blank, blank] })).toEqual([
      '수강생을 선택해 주세요.',
      '수강생을 선택해 주세요.',
    ]);
    expect(getMessages({ members: [{ studentId: null, role: '' }] })).toEqual([
      '수강생을 선택해 주세요.',
      '역할을 입력해 주세요.',
    ]);
    const same = { studentId: 's1', role: '개발' };
    expect(getMessages({ members: [same, same] })).toEqual([
      '같은 수강생을 두 번 넣을 수 없습니다.',
    ]);
  });
});
