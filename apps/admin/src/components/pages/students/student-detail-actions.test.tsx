import type { EmailResult } from '@repo/db/schemas';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { updateAttendance } from '@/api/attendance';
import { ApiError } from '@/api/core';
import {
  changeStudentStatus,
  createStudentMemo,
  deleteStudentMemo,
  dropStudent,
  getStudent,
  getStudentAttendance,
  resendStudentInvite,
  restoreStudent,
  unlinkStudent,
  updateStudent,
} from '@/api/students';
import {
  attendanceKeys,
  cohortDetailKeys,
  dashboardKeys,
  studentKeys,
} from '@/lib/query/query-key';
import type { AdminStudentDetail, StudentAttendance } from '@/lib/schema/students';

import { StudentDetail } from './student-detail';

vi.mock('@/api/students', () => ({
  changeStudentStatus: vi.fn(),
  createStudentMemo: vi.fn(),
  deleteStudentMemo: vi.fn(),
  dropStudent: vi.fn(),
  getStudent: vi.fn(),
  getStudentAttendance: vi.fn(),
  resendStudentInvite: vi.fn(),
  restoreStudent: vi.fn(),
  unlinkStudent: vi.fn(),
  updateStudent: vi.fn(),
}));
vi.mock('@/api/attendance', () => ({ updateAttendance: vi.fn() }));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }));
const access = vi.hoisted(() => ({ permissions: [] as string[] }));
vi.mock('@/hooks/admin-users', () => ({ useAdminMe: () => ({ data: access }) }));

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
  memos: [
    {
      id: '64b0000000000000000000f1',
      content: '노트북 대여',
      by: admin,
      at: '2026-12-11T00:40:00.000Z',
    },
  ],
};
const unlinked: Partial<AdminStudentDetail> = {
  member: null,
  linkedAt: null,
  invite: { state: 'VALID', expiresAt: '2027-01-10T00:00:00.000Z', emailFailed: true },
};
const drop: AdminStudentDetail['drop'] = {
  type: 'DROP_OUT',
  reason: '개인 사정',
  droppedBy: admin,
  droppedAt: '2026-12-16T02:05:00.000Z',
  restoredBy: null,
  restoredAt: null,
};
const attendance: StudentAttendance = {
  summary: null,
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
        finalStatus: 'ABSENT',
        source: 'QR',
        comments: [],
      },
    ],
    page: { page: 1, limit: 20, total: 1, totalPages: 1 },
  },
};
const LAST_EMAIL_FAILED = '마지막 초대 메일이 전송되지 않았습니다. 초대 메일을 재발송해 주세요.';

let container: HTMLDivElement;
let root: Root;
let queryClient: QueryClient;

const getDialog = () => document.querySelector('dialog');
const findButton = (text: string, parent: ParentNode = document) =>
  [...parent.querySelectorAll('button')].find((button) => button.textContent === text);
const click = (text: string, parent?: ParentNode) =>
  act(async () => findButton(text, parent)!.click());
const clickInDialog = (text: string) => click(text, getDialog()!);
const clickLabel = (text: string) =>
  act(async () =>
    [...document.querySelectorAll('label')].find((label) => label.textContent === text)!.click(),
  );
const type = (selector: string, value: string) =>
  act(async () => {
    const element = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(selector)!;
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')!.set!.call(
      element,
      value,
    );
    element.dispatchEvent(new Event('input', { bubbles: true }));
  });
const show = async (
  detail: Partial<AdminStudentDetail> = {},
  permissions = ['STUDENTS_VIEW', 'STUDENTS_EDIT', 'ATTENDANCE'],
) => {
  access.permissions = permissions;
  vi.mocked(getStudent).mockResolvedValue({ ...student, ...detail });
  vi.mocked(getStudentAttendance).mockResolvedValue(attendance);
  act(() => root.unmount());
  root = createRoot(container);
  queryClient = new QueryClient();
  await act(async () =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <StudentDetail id={student.id} attendancePage={1} />
      </QueryClientProvider>,
    ),
  );
  // 출결 표가 가장 늦게 나온다
  await vi.waitFor(() => expect(container.textContent).toContain('2026.12.14 (월)'));
};
/** 화면에 보이는 버튼 이름. 비활성이면 뒤에 "(비활성)"을 붙인다 */
const readButtons = () =>
  [...container.querySelectorAll('button')].map(
    (button) => `${button.textContent}${button.disabled ? '(비활성)' : ''}`,
  );
const waitForClose = () => vi.waitFor(() => expect(getDialog()).toBeNull());

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에 없는 <dialog> 모달 메서드만 흉내 낸다
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
});
beforeEach(() => {
  vi.resetAllMocks();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('수강생 상세의 버튼 (ADM-10)', () => {
  it('권한마다 다르게 보인다', async () => {
    await show({}, ['STUDENTS_VIEW']);
    expect(readButtons()).toEqual([]);
    expect(container.querySelector('textarea, input')).toBeNull();

    await show({}, ['STUDENTS_VIEW', 'ATTENDANCE']);
    expect(readButtons()).toEqual(['수정']);

    await show({}, ['STUDENTS_VIEW', 'STUDENTS_EDIT']);
    expect(readButtons()).toEqual([
      'DROP 처리',
      '정보 수정',
      '상태 변경',
      '계정 연결 해제',
      '메모 추가',
      '삭제',
    ]);
  });

  it('연결된 계정이 없으면 재발송, 하차하면 복귀가 보이고 재발송·출결 수정이 막힌다', async () => {
    await show(unlinked);
    expect(readButtons()).toContain('초대 메일 재발송');
    expect(readButtons()).not.toContain('계정 연결 해제');

    await show({ ...unlinked, status: 'DROPPED', drop });
    expect(readButtons()).toEqual([
      '복귀',
      '정보 수정',
      '초대 메일 재발송(비활성)',
      '메모 추가',
      '삭제',
      '수정(비활성)',
    ]);
    expect(container.textContent).toContain('하차한 수강생입니다. 먼저 복귀 처리해 주세요.');

    await show({ status: 'DROPPED', drop });
    expect(readButtons()).toContain('계정 연결 해제');
  });

  it('복귀한 수강생은 하차 기록이 남아 있어도 재적 수강생과 같다', async () => {
    await show({
      drop: { ...drop, restoredBy: admin, restoredAt: '2026-12-17T02:05:00.000Z' },
    });
    expect(readButtons()).toEqual(expect.arrayContaining(['DROP 처리', '상태 변경', '수정']));
    expect(readButtons()).not.toContain('복귀');
  });
});

describe('정보·상태·하차 (ADM-10)', () => {
  it('정보 수정은 바뀐 값만 보내고, 바꾼 것이 없으면 저장할 수 없다', async () => {
    vi.mocked(updateStudent).mockResolvedValue(student);
    await show();
    await click('정보 수정');
    expect(findButton('저장')!.disabled).toBe(true);

    // 저장하면 같은 값이 되는 입력은 바꾼 것으로 보지 않는다
    await type('dialog input[type="email"]', ' HANEUL@example.com ');
    await type('dialog input[type="tel"]', '01012345678');
    expect(findButton('저장')!.disabled).toBe(true);

    await type('dialog input[type="tel"]', '010-9999');
    await clickInDialog('저장');
    expect(getDialog()!.textContent).toContain('휴대폰 번호 형식이 올바르지 않습니다.');
    expect(updateStudent).not.toHaveBeenCalled();

    await type('dialog input[type="tel"]', '');
    await clickInDialog('저장');
    await waitForClose();
    expect(updateStudent).toHaveBeenCalledExactlyOnceWith(student.id, { phone: null });
  });

  it('닫았다 다시 연 정보 수정도 바꾼 내용을 저장할 수 있다', async () => {
    vi.mocked(updateStudent).mockResolvedValue(student);
    await show();
    await click('정보 수정');
    await type('dialog input[type="text"]', '김바다');
    await clickInDialog('취소');
    await click('정보 수정');
    expect(getDialog()!.textContent).toContain('작성하던 내용을 불러왔습니다.');
    await clickInDialog('저장');
    await waitForClose();
    expect(updateStudent).toHaveBeenCalledExactlyOnceWith(student.id, { name: '김바다' });
  });

  it('정보 수정 창을 연 뒤 다른 관리자가 바꾼 값은 되돌리지 않는다', async () => {
    vi.mocked(updateStudent).mockResolvedValue(student);
    await show();
    await click('정보 수정');
    vi.mocked(getStudent).mockResolvedValue({ ...student, phone: '01099998888' });
    await act(() => queryClient.invalidateQueries({ queryKey: studentKeys.all }));
    await vi.waitFor(() => expect(container.textContent).toContain('010-9999-8888'));
    expect(findButton('저장')!.disabled).toBe(true);

    await type('dialog input[type="text"]', '김바다');
    await clickInDialog('저장');
    await waitForClose();
    expect(updateStudent).toHaveBeenCalledExactlyOnceWith(student.id, { name: '김바다' });
  });

  it('성별은 확인창에서 저장에 성공해야 바뀐다', async () => {
    const isChecked = (value: string) =>
      container.querySelector<HTMLInputElement>(`input[value="${value}"]`)!.checked;
    await show();
    await clickLabel('남');
    expect(getDialog()!.textContent).toContain('성별을 남으로 변경하시겠습니까?');
    expect(document.activeElement?.textContent).toBe('취소');
    expect(isChecked('FEMALE')).toBe(true);

    vi.mocked(updateStudent).mockRejectedValueOnce(new Error('저장하지 못했습니다.'));
    await clickInDialog('변경');
    await vi.waitFor(() => expect(getDialog()!.textContent).toContain('저장하지 못했습니다.'));
    expect(isChecked('FEMALE')).toBe(true);

    vi.mocked(updateStudent).mockResolvedValue(student);
    vi.mocked(getStudent).mockResolvedValue({ ...student, gender: 'MALE' });
    await clickInDialog('변경');
    await waitForClose();
    expect(updateStudent).toHaveBeenLastCalledWith(student.id, { gender: 'MALE' });
    await vi.waitFor(() => expect(isChecked('MALE')).toBe(true));
  });

  it('상태 변경은 지금 상태가 아닌 두 가지만 고르고 사유는 비워도 된다', async () => {
    vi.mocked(changeStudentStatus).mockResolvedValue(student);
    await show();
    await click('상태 변경');
    const labels = [...getDialog()!.querySelectorAll('fieldset label')].map((el) => el.textContent);
    expect(labels).toEqual(['휴학', '수료']);
    await clickInDialog('변경');
    expect(getDialog()!.textContent).toContain('상태를 선택해 주세요.');

    await clickLabel('휴학');
    await clickInDialog('변경');
    await waitForClose();
    expect(changeStudentStatus).toHaveBeenCalledExactlyOnceWith(student.id, {
      to: 'ON_LEAVE',
      reason: undefined,
    });
  });

  it('DROP 처리는 구분과 사유가 필수이고 구분마다 안내가 다르다', async () => {
    vi.mocked(dropStudent).mockResolvedValue(student);
    await show();
    await click('DROP 처리', container);
    expect(getDialog()!.querySelector('input:checked')).toBeNull();
    // 첫 라디오에 초점이 있으면 누를 때 창이 움직여 클릭이 빗나간다
    expect(getDialog()!.querySelector('[autofocus]')?.tagName).toBe('FORM');
    await clickInDialog('DROP 처리');
    expect(getDialog()!.textContent).toContain('구분을 선택해 주세요.');
    expect(getDialog()!.textContent).toContain('사유를 입력해 주세요.');

    await clickLabel('개강 전 취소');
    expect(getDialog()!.textContent).toContain('출석 통계와 하차율에서 제외됩니다.');
    await clickLabel('하차');
    expect(getDialog()!.textContent).toContain('지금까지의 출결은 통계와 보고서에 남습니다.');
    await type('dialog textarea', ' 개인 사정 ');
    vi.mocked(getStudent).mockResolvedValue({ ...student, status: 'DROPPED', drop });
    await clickInDialog('DROP 처리');
    await waitForClose();
    expect(dropStudent).toHaveBeenCalledExactlyOnceWith(student.id, {
      type: 'DROP_OUT',
      reason: '개인 사정',
    });
    await vi.waitFor(() => expect(readButtons()).toContain('복귀'));
  });

  it('복귀에 성공하면 수강생·대시보드·기수 상세·출결을, 실패해도 똑같이 다시 불러온다', async () => {
    await show({ status: 'DROPPED', drop });
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    const expected = [
      studentKeys.all,
      dashboardKeys.all,
      cohortDetailKeys.all,
      attendanceKeys.all,
    ].map((queryKey) => [{ queryKey }]);

    vi.mocked(restoreStudent).mockRejectedValueOnce(
      new ApiError(409, { code: 'NOT_DROPPED', message: '하차 상태가 아닙니다.' }),
    );
    await click('복귀', container);
    await clickInDialog('복귀');
    await vi.waitFor(() => expect(getDialog()!.textContent).toContain('하차 상태가 아닙니다.'));
    expect(invalidate.mock.calls).toEqual(expected);

    invalidate.mockClear();
    vi.mocked(restoreStudent).mockResolvedValue(student);
    vi.mocked(getStudent).mockResolvedValue(student);
    await clickInDialog('복귀');
    await waitForClose();
    expect(invalidate.mock.calls).toEqual(expected);
    await vi.waitFor(() => expect(readButtons()).toContain('DROP 처리'));
  });
});

describe('회원 계정 (ADM-10)', () => {
  it.each<[Exclude<EmailResult, 'SENT'>, string]>([
    ['FAILED', '초대 메일 전송에 실패했습니다. 다시 시도해 주세요.'],
    [
      'SKIPPED_DAILY_LIMIT',
      '오늘 발송 한도를 넘어 초대 메일을 보내지 못했습니다. 내일 초대 메일을 재발송해 주세요.',
    ],
    ['SKIPPED_NO_KEY', '이 환경에서는 메일을 보내지 않습니다.'],
  ])('재발송 메일이 가지 않으면(%s) 경고하고 카드 안내는 숨긴다', async (email, message) => {
    vi.mocked(resendStudentInvite).mockResolvedValue({
      inviteExpiresAt: '2027-01-10T00:00:00.000Z',
      email,
    });
    await show(unlinked);
    expect(container.textContent).toContain(LAST_EMAIL_FAILED);
    await click('초대 메일 재발송');
    expect(getDialog()!.textContent).toContain('haneul@example.com로 새 초대 링크가 발송됩니다.');
    await clickInDialog('재발송');
    await waitForClose();
    await vi.waitFor(() =>
      expect(container.querySelector('[role="status"]')?.textContent).toBe(message),
    );
    expect(container.textContent).not.toContain(LAST_EMAIL_FAILED);
  });

  it('하차한 수강생에게는 마지막 메일 실패 안내를 숨긴다', async () => {
    await show({ ...unlinked, status: 'DROPPED', drop });
    expect(container.textContent).toContain('하차한 수강생입니다. 먼저 복귀 처리해 주세요.');
    expect(container.textContent).not.toContain(LAST_EMAIL_FAILED);
  });

  it('재발송에 실패한 뒤 하차 처리하면 위쪽 경고도 사라진다', async () => {
    vi.mocked(resendStudentInvite).mockResolvedValue({
      inviteExpiresAt: '2027-01-10T00:00:00.000Z',
      email: 'FAILED',
    });
    vi.mocked(dropStudent).mockResolvedValue(student);
    await show(unlinked);
    await click('초대 메일 재발송');
    await clickInDialog('재발송');
    await waitForClose();
    await vi.waitFor(() => expect(container.querySelector('[role="status"]')).not.toBeNull());

    vi.mocked(getStudent).mockResolvedValue({ ...student, ...unlinked, status: 'DROPPED', drop });
    await click('DROP 처리', container);
    await clickLabel('하차');
    await type('dialog textarea', '개인 사정');
    await clickInDialog('DROP 처리');
    await waitForClose();
    await vi.waitFor(() => expect(readButtons()).toContain('복귀'));
    expect(container.querySelector('[role="status"]')).toBeNull();
  });

  it('60초 안에 다시 보내면 서버 문구를 창 안에 보여 준다', async () => {
    const message = '방금 초대 메일을 보냈습니다. 잠시 후 다시 시도해 주세요.';
    vi.mocked(resendStudentInvite).mockRejectedValue(
      new ApiError(429, { code: 'RATE_LIMITED', message }),
    );
    await show(unlinked);
    await click('초대 메일 재발송');
    await clickInDialog('재발송');
    await vi.waitFor(() => expect(getDialog()!.textContent).toContain(message));
  });

  it('연결을 해제하면 재발송 버튼으로 바뀐다', async () => {
    await show();
    await click('계정 연결 해제', container);
    expect(getDialog()!.textContent).toContain('김하늘 수강생과 회원 계정의 연결을 해제합니다.');
    vi.mocked(getStudent).mockResolvedValue({ ...student, ...unlinked });
    await clickInDialog('연결 해제');
    await waitForClose();
    expect(unlinkStudent).toHaveBeenCalledExactlyOnceWith(student.id);
    await vi.waitFor(() => expect(readButtons()).toContain('초대 메일 재발송'));
  });
});

describe('메모와 출결 (ADM-10)', () => {
  it('메모는 실패하면 내용이 남고 성공하면 비운다', async () => {
    await show();
    const readMemo = () => container.querySelector('textarea')!.value;
    await click('메모 추가');
    expect(container.textContent).toContain('메모를 입력해 주세요.');

    await type('textarea', '면담 예정');
    expect(container.textContent).toContain('5/1000');
    vi.mocked(createStudentMemo).mockRejectedValueOnce(new Error('저장하지 못했습니다.'));
    await click('메모 추가');
    await vi.waitFor(() => expect(container.textContent).toContain('저장하지 못했습니다.'));
    expect(readMemo()).toBe('면담 예정');

    vi.mocked(createStudentMemo).mockResolvedValue(student);
    await click('메모 추가');
    await vi.waitFor(() => expect(readMemo()).toBe(''));
    expect(createStudentMemo).toHaveBeenLastCalledWith(student.id, { content: '면담 예정' });
  });

  it('메모 삭제는 확인한 뒤에 한다', async () => {
    vi.mocked(deleteStudentMemo).mockResolvedValue(student);
    await show();
    await click('삭제', container);
    expect(getDialog()!.textContent).toContain(
      '메모를 삭제하시겠습니까? 삭제한 메모는 되돌릴 수 없습니다.',
    );
    expect(deleteStudentMemo).not.toHaveBeenCalled();
    await clickInDialog('삭제');
    await waitForClose();
    expect(deleteStudentMemo).toHaveBeenCalledExactlyOnceWith(student.id, student.memos[0]!.id);
  });

  it('출결을 고치면 표와 요약, 수강생 정보를 다시 불러온다', async () => {
    vi.mocked(updateAttendance).mockResolvedValue();
    await show();
    vi.mocked(getStudentAttendance).mockClear();
    vi.mocked(getStudent).mockClear();
    await click('수정', container);
    expect(getDialog()!.textContent).toContain('김하늘 · 2026.12.14 (월)');
    await clickLabel('공결');
    await type('dialog textarea', '병원 진료');
    await clickInDialog('저장');
    await waitForClose();
    expect(updateAttendance).toHaveBeenCalledOnce();
    expect(vi.mocked(updateAttendance).mock.calls[0]![0]).toEqual({
      scheduleId: attendance.records.data[0]!.scheduleId,
      studentId: student.id,
      finalStatus: 'EXCUSED',
      reason: '병원 진료',
    });
    expect(getStudentAttendance).toHaveBeenCalledOnce();
    expect(getStudent).toHaveBeenCalledOnce();
  });
});
