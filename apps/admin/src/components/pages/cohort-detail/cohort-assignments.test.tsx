import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import {
  createAssignment,
  deleteAssignment,
  getAssignments,
  getSubmissionFileUrl,
  getSubmissions,
  updateSubmission,
} from '@/api/cohort-detail';
import { ApiError } from '@/api/core';
import { cohortDetailKeys } from '@/lib/query/query-key';
import type { Assignment, AssignmentSubmissionRow } from '@/lib/schema/cohort-detail';

import { CohortAssignments } from './cohort-assignments';

vi.mock('@/api/cohort-detail', () => ({
  createAssignment: vi.fn(),
  deleteAssignment: vi.fn(),
  getAssignments: vi.fn(),
  getSubmissionFileUrl: vi.fn(),
  getSubmissions: vi.fn(),
  updateAssignment: vi.fn(),
  updateSubmission: vi.fn(),
}));

const ID = '64b0000000000000000000a1';
const DUE_AT = '2026-12-11T09:00:00.000Z';

const makeAssignment = (round: number): Assignment => ({
  id: `과제${round}`,
  round,
  title: `이름${round}`,
  description: '',
  dueAt: DUE_AT,
  submittedCount: 1,
  studentCount: 2,
});
const submitted: AssignmentSubmissionRow = {
  studentId: 's1',
  studentName: '강예린',
  submitted: true,
  submittedAt: DUE_AT,
  source: 'ADMIN',
  checkedBy: { id: 'a1', name: '데모 관리자' },
  file: { fileName: '과제.zip', size: 3.1 * 1024 * 1024 },
};
const missing: AssignmentSubmissionRow = {
  studentId: 's2',
  studentName: '배수아',
  submitted: false,
  submittedAt: null,
  source: null,
  checkedBy: null,
  file: null,
};

let container: HTMLDivElement;
let root: Root;
let queryClient: QueryClient;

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
const checkbox = (name: string) =>
  container.querySelector<HTMLInputElement>(`input[aria-label="${name} 제출"]`);
const toast = () => container.querySelector('[role="alert"]')?.textContent;
const heading = () => container.querySelector('h2')?.textContent;
const fill = (name: string, value: string) =>
  act(async () => {
    const element = document.querySelector<HTMLInputElement>(`dialog input[name="${name}"]`)!;
    // React가 입력을 알아채도록 원래 setter로 넣는다
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(element, value);
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });

const show = async (canEdit = true) => {
  await act(async () =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <CohortAssignments cohortId={ID} cohortBadge="FE 16" canEdit={canEdit} />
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
  vi.mocked(getAssignments).mockResolvedValue([1, 2, 3].map(makeAssignment));
  vi.mocked(getSubmissions).mockResolvedValue([submitted, missing]);
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
});
afterEach(async () => {
  await act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('수업 과제 탭 (19번)', () => {
  it('가장 최근 차수를 먼저 보여 주고, 차수를 고르면 그 과제의 제출을 불러온다', async () => {
    await show();
    expect(heading()).toBe('3차 과제 · 이름3');
    expect(getSubmissions).toHaveBeenLastCalledWith('과제3');
    await click('1차');
    expect(heading()).toBe('1차 과제 · 이름1');
    expect(getSubmissions).toHaveBeenLastCalledWith('과제1');
  });

  it('과제가 없으면 안내를 보여 준다', async () => {
    vi.mocked(getAssignments).mockResolvedValue([]);
    await show();
    expect(container.textContent).toContain('등록한 과제가 없습니다.');
    expect(container.textContent).toContain(
      '과제를 쓰지 않는 기수라면 차수를 만들지 않아도 됩니다.',
    );
    expect(getSubmissions).not.toHaveBeenCalled();
  });

  it('권한이 없으면 버튼과 체크박스가 없고 제출 여부만 보이며 다운로드는 된다', async () => {
    await show(false);
    for (const name of ['과제 등록', '수정', '삭제']) expect(findButton(name)).toBeUndefined();
    expect(container.querySelector('input')).toBeNull();
    expect(
      [...container.querySelectorAll('td:nth-child(2)')].map((cell) => cell.textContent),
    ).toEqual(['제출', '미제출']);
    expect(findButton('강예린 제출 파일 다운로드')).toBeDefined();
  });

  it('다운로드 버튼은 파일이 있는 줄에만 있다', async () => {
    await show();
    expect(container.textContent).toContain('과제.zip · 3.1MB');
    expect(findButton('강예린 제출 파일 다운로드')).toBeDefined();
    expect(findButton('배수아 제출 파일 다운로드')).toBeUndefined();
  });
});

describe('제출 체크 (19번)', () => {
  it('체크하면 저장하고 모니터링도 다시 불러온다', async () => {
    const saved = { ...missing, submitted: true, submittedAt: DUE_AT };
    vi.mocked(updateSubmission).mockResolvedValue(saved);
    await show();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    vi.mocked(getSubmissions).mockResolvedValue([submitted, saved]);
    await act(async () => checkbox('배수아')!.click());
    expect(updateSubmission).toHaveBeenCalledWith('과제3', 's2', true);
    await vi.waitFor(() => expect(checkbox('배수아')!.checked).toBe(true));
    expect(invalidate).toHaveBeenCalledWith({ queryKey: cohortDetailKeys.monitor(ID) });
  });

  it('저장하는 동안 그 줄만 비활성이고 체크 모양은 그대로다', async () => {
    vi.mocked(updateSubmission).mockReturnValue(new Promise(() => undefined));
    await show();
    await act(async () => checkbox('배수아')!.click());
    await vi.waitFor(() => expect(checkbox('배수아')!.disabled).toBe(true));
    expect(checkbox('배수아')!.checked).toBe(false);
    expect(checkbox('강예린')!.disabled).toBe(false);
  });

  it('409면 체크를 유지하고 토스트를 4초 동안 보여 준다', async () => {
    const text = '제출 파일이 있어 해제할 수 없습니다.';
    vi.mocked(updateSubmission).mockRejectedValue(
      new ApiError(409, { code: 'SUBMISSION_HAS_FILE', message: text }),
    );
    await show();
    vi.useFakeTimers();
    await act(async () => {
      checkbox('강예린')!.click();
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(toast()).toBe(text);
    expect(checkbox('강예린')!.checked).toBe(true);
    await act(() => vi.advanceTimersByTimeAsync(3800));
    expect(toast()).toBe(text);
    await act(() => vi.advanceTimersByTimeAsync(200));
    expect(toast()).toBeUndefined();
  });
});

describe('파일 다운로드 (19번)', () => {
  const stubTab = () => {
    const tab = { opener: {}, location: { href: '' }, close: vi.fn() };
    vi.stubGlobal(
      'open',
      vi.fn(() => tab),
    );
    return tab;
  };

  it('빈 탭을 먼저 열고 opener를 끊은 뒤 받은 주소로 보낸다', async () => {
    const tab = stubTab();
    vi.mocked(getSubmissionFileUrl).mockImplementation(async () => {
      expect(window.open).toHaveBeenCalledWith('', '_blank');
      expect(tab.opener).toBeNull();
      return { url: 'https://files.test/a.zip', expiresAt: DUE_AT };
    });
    await show();
    await click('강예린 제출 파일 다운로드');
    await vi.waitFor(() => expect(tab.location.href).toBe('https://files.test/a.zip'));
    expect(tab.close).not.toHaveBeenCalled();
  });

  it('주소를 받지 못하면 빈 탭을 닫고 토스트로 알린다', async () => {
    const tab = stubTab();
    vi.mocked(getSubmissionFileUrl).mockRejectedValue(
      new ApiError(404, { code: 'NOT_FOUND', message: '대상을 찾을 수 없습니다.' }),
    );
    await show();
    await click('강예린 제출 파일 다운로드');
    await vi.waitFor(() => expect(toast()).toBe('대상을 찾을 수 없습니다.'));
    expect(tab.close).toHaveBeenCalledOnce();
  });

  it('빈 탭이 막히면 주소를 요청하지 않고 토스트로 알린다', async () => {
    vi.stubGlobal(
      'open',
      vi.fn(() => null),
    );
    await show();
    await click('강예린 제출 파일 다운로드');
    expect(toast()).toBe('새 탭을 열 수 없습니다. 브라우저의 팝업 차단을 확인해 주세요.');
    expect(getSubmissionFileUrl).not.toHaveBeenCalled();
  });
});

describe('과제 등록과 삭제 (19번)', () => {
  it('비운 채 등록하면 오류를 보여 주고 요청하지 않는다', async () => {
    await show();
    await click('과제 등록');
    expect(document.querySelector('dialog')!.textContent).toContain('4차');
    await clickInDialog('등록');
    await vi.waitFor(() =>
      expect(document.querySelector('dialog')!.textContent).toContain('과제 이름을 입력해 주세요.'),
    );
    expect(document.querySelector('dialog')!.textContent).toContain('마감 일시를 선택해 주세요.');
    expect(createAssignment).not.toHaveBeenCalled();
  });

  it('등록하면 이전 차수를 보고 있었어도 새 차수를 보여 준다', async () => {
    vi.mocked(createAssignment).mockResolvedValue(makeAssignment(4));
    await show();
    await click('1차');
    await click('과제 등록');
    await fill('title', '이름4');
    await fill('dueAt', '2026-12-11T18:00');
    vi.mocked(getAssignments).mockResolvedValue([1, 2, 3, 4].map(makeAssignment));
    await clickInDialog('등록');
    await vi.waitFor(() => expect(heading()).toBe('4차 과제 · 이름4'));
    expect(createAssignment).toHaveBeenCalledWith(ID, {
      title: '이름4',
      description: '',
      dueAt: DUE_AT,
    });
    expect(document.querySelector('dialog')).toBeNull();
  });

  it('삭제하면 남은 것 중 가장 최근 차수를 보여 준다', async () => {
    vi.mocked(deleteAssignment).mockResolvedValue();
    await show();
    await click('1차');
    await click('삭제');
    expect(document.querySelector('dialog')!.textContent).toContain(
      '이 과제를 삭제할까요? 삭제하면 되돌릴 수 없습니다.',
    );
    vi.mocked(getAssignments).mockResolvedValue([2, 3].map(makeAssignment));
    await clickInDialog('삭제');
    await vi.waitFor(() => expect(heading()).toBe('3차 과제 · 이름3'));
    expect(vi.mocked(deleteAssignment).mock.calls[0]![0]).toBe('과제1');
  });

  it('제출 기록이 있어 409면 확인창을 닫고 토스트로 알린다', async () => {
    const text = '제출 기록이 있는 과제는 삭제할 수 없습니다.';
    vi.mocked(deleteAssignment).mockRejectedValue(
      new ApiError(409, { code: 'ASSIGNMENT_HAS_SUBMISSIONS', message: text }),
    );
    await show();
    await click('삭제');
    await clickInDialog('삭제');
    await vi.waitFor(() => expect(toast()).toBe(text));
    expect(document.querySelector('dialog')).toBeNull();
    expect(heading()).toBe('3차 과제 · 이름3');
  });
});
