import type { EmailResult } from '@repo/db/schemas';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import {
  acceptApplication,
  cancelAcceptance,
  deletePortfolio,
  getApplication,
  getPortfolioUrl,
  rejectApplication,
  resendInvite,
  reviewApplication,
} from '@/api/applications';
import { ApiError } from '@/api/core';
import type { AdminApplicationDetail } from '@/lib/schema/applications';

import { ApplicationDetail } from './application-detail';

vi.mock('@/api/applications', () => ({
  acceptApplication: vi.fn(),
  cancelAcceptance: vi.fn(),
  deletePortfolio: vi.fn(),
  rejectApplication: vi.fn(),
  getApplication: vi.fn(),
  getPortfolioUrl: vi.fn(),
  resendInvite: vi.fn(),
  reviewApplication: vi.fn(),
}));
const access = vi.hoisted(() => ({ permissions: ['STUDENTS_VIEW'] }));
vi.mock('@/hooks/admin-users', () => ({ useAdminMe: () => ({ data: access }) }));

const admin = { id: '64b0000000000000000000b1', name: '김운영' };
const submitted: AdminApplicationDetail = {
  id: '64b0000000000000000000a1',
  cohortId: '64b0000000000000000000c1',
  cohortName: 'FE 17기',
  cohortBadge: 'FE 17',
  name: '박서연',
  email: 'seoyeon@example.com',
  status: 'SUBMITTED',
  hasPortfolio: true,
  hasEssay: true,
  createdAt: '2026-12-10T05:22:00.000Z',
  decidedAt: null,
  essay: '첫 줄\n둘째 줄',
  portfolio: {
    fileName: '포트폴리오_박서연.pdf',
    size: 4.2 * 1024 * 1024,
    mime: 'application/pdf',
    state: 'AVAILABLE',
    deleteError: null,
  },
  reviewedBy: null,
  reviewedAt: null,
  decidedBy: null,
  invite: null,
  confirmedAt: null,
  studentId: null,
  inviteExpiredAts: [],
  cancel: null,
};
const reviewing: AdminApplicationDetail = {
  ...submitted,
  status: 'REVIEWING',
  reviewedBy: admin,
  reviewedAt: '2026-12-11T01:00:00.000Z',
};
const rejected: AdminApplicationDetail = {
  ...submitted,
  status: 'REJECTED',
  decidedBy: admin,
  decidedAt: '2026-12-12T01:00:00.000Z',
};

let container: HTMLDivElement;
let root: Root;

const findButton = (text: string) =>
  [...document.querySelectorAll('button')].find((button) => button.textContent === text);
/** 처리 이력 표의 줄. 칸은 일시, 내용, 처리자 */
const getHistory = () =>
  [...container.querySelectorAll('tbody tr')].map((row) =>
    [...row.querySelectorAll('td')].map((cell) => cell.textContent),
  );
const click = (text: string) => act(async () => findButton(text)!.click());
const render = async (application: AdminApplicationDetail) => {
  vi.mocked(getApplication).mockResolvedValue(application);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ApplicationDetail id={application.id} />
      </QueryClientProvider>,
    ),
  );
  await vi.waitFor(() => expect(container.textContent).toContain('박서연'));
};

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
  vi.restoreAllMocks();
});

describe('신청 상세 (ADM-08)', () => {
  it('신청 정보, 파일 크기, 자소서 글자 수를 보여 준다', async () => {
    await render(submitted);
    expect(container.textContent).toContain('2026-12-10 14:22');
    expect(container.textContent).toContain('4.2MB');
    expect(container.textContent).toContain('8 / 1000자');
    expect(getHistory()).toEqual([['2026-12-10 / 14:22', '신청 접수', '지원자']]);
  });

  it('제출하지 않은 항목은 없다고 안내한다', async () => {
    await render({ ...submitted, essay: null, portfolio: null });
    expect(container.textContent).toContain('제출한 포트폴리오가 없습니다.');
    expect(container.textContent).toContain('제출한 자기소개서가 없습니다.');
    expect(container.textContent).not.toContain('파일은 바로 삭제됩니다');
  });

  it('검토 시작은 접수 상태에만 있고, 연달아 눌러도 한 번만 요청한다', async () => {
    await render(submitted);
    let finish = (_: AdminApplicationDetail) => {};
    vi.mocked(reviewApplication).mockReturnValue(new Promise((resolve) => (finish = resolve)));

    await act(async () => findButton('검토 시작')!.click());
    await vi.waitFor(() => expect(findButton('검토 시작')!.disabled).toBe(true));
    await act(async () => findButton('검토 시작')!.click());

    // 다시 조회가 끝나지 않아도 응답만으로 버튼이 사라진다
    vi.mocked(getApplication).mockReturnValue(new Promise(() => {}));
    await act(async () => finish(reviewing));
    await vi.waitFor(() => expect(findButton('검토 시작')).toBeUndefined());
    expect(getHistory()[0]).toEqual(['2026-12-11 / 10:00', '검토 시작', '김운영']);
    expect(reviewApplication).toHaveBeenCalledTimes(1);
  });

  it('다른 관리자가 먼저 검토를 시작했으면 서버 문구와 최신 상태를 보여 준다', async () => {
    await render(submitted);
    vi.mocked(reviewApplication).mockRejectedValue(new Error('이미 검토 중인 신청입니다.'));
    vi.mocked(getApplication).mockResolvedValue(reviewing);

    await act(async () => findButton('검토 시작')!.click());
    await vi.waitFor(() => expect(findButton('검토 시작')).toBeUndefined());
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      '이미 검토 중인 신청입니다.',
    );
  });

  it('처리된 신청은 삭제에 실패한 파일도 다운로드할 수 없다', async () => {
    await render(rejected);
    expect(findButton('다운로드')).toBeUndefined();
    expect(container.textContent).not.toContain('파일은 바로 삭제됩니다');
    expect(getHistory()[0]).toEqual(['2026-12-12 / 10:00', '불합격', '김운영']);
  });

  it('삭제된 파일은 "파일 삭제됨"으로 보여 준다', async () => {
    await render({ ...rejected, portfolio: { ...rejected.portfolio!, state: 'DELETED' } });
    expect(container.textContent).toContain('파일 삭제됨');
    expect(container.textContent).not.toContain('포트폴리오_박서연.pdf');
  });

  it('다운로드는 새 탭에서 열고, 실패하면 탭을 닫고 서버 문구를 보여 준다', async () => {
    await render(reviewing);
    const tab = { opener: {}, location: { href: '' }, close: vi.fn() };
    vi.spyOn(window, 'open').mockReturnValue(tab as never);
    vi.mocked(getPortfolioUrl).mockResolvedValueOnce({
      url: 'https://r2/file',
      expiresAt: '2026-12-26T00:05:00.000Z',
    });
    await act(async () => findButton('다운로드')!.click());
    expect(tab.location.href).toBe('https://r2/file');

    vi.mocked(getPortfolioUrl).mockRejectedValueOnce(new Error('파일이 삭제되었습니다.'));
    await act(async () => findButton('다운로드')!.click());
    expect(tab.close).toHaveBeenCalled();
    expect(container.querySelector('[role="alert"]')?.textContent).toBe('파일이 삭제되었습니다.');
  });
});

describe('승인·불합격 (ADM-08)', () => {
  const accepted: AdminApplicationDetail = {
    ...rejected,
    status: 'ACCEPTED',
    portfolio: { ...rejected.portfolio!, state: 'DELETED' },
  };
  const actionButtons = () =>
    ['검토 시작', '불합격', '승인 (합격)'].map((text) => findButton(text)?.disabled);
  /** 서버가 처리한 뒤 상세도 새 상태로 바뀐다 */
  const accept = async (email: EmailResult) => {
    vi.mocked(acceptApplication).mockImplementation(async () => {
      vi.mocked(getApplication).mockResolvedValue(accepted);
      return { email };
    });
    await click('승인 (합격)');
    await click('승인하고 발송');
    await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull());
  };
  const reject = async (email: EmailResult) => {
    vi.mocked(rejectApplication).mockImplementation(async () => {
      vi.mocked(getApplication).mockResolvedValue(rejected);
      return { email };
    });
    await click('불합격');
    await click('불합격 확정');
    await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull());
  };

  it('버튼은 상태에 맞는 것만 보인다', async () => {
    await render(submitted);
    expect(actionButtons()).toEqual([false, false, false]);
    act(() => root.unmount());
    root = createRoot(container);
    await render(reviewing);
    expect(actionButtons()).toEqual([undefined, false, false]);
    act(() => root.unmount());
    root = createRoot(container);
    await render(accepted);
    expect(actionButtons()).toEqual([undefined, undefined, undefined]);
  });

  it('승인: 받는 이메일을 확인하고 처리한다. 메일이 갔으면 경고가 없다', async () => {
    await render(submitted);
    await click('승인 (합격)');
    expect(document.querySelector('dialog')?.textContent).toContain(
      'seoyeon@example.com로 합격 안내와 초대 링크가 발송됩니다.',
    );
    await click('취소');
    expect(acceptApplication).not.toHaveBeenCalled();

    await accept('SENT');
    expect(acceptApplication).toHaveBeenCalledExactlyOnceWith(submitted.id);
    expect(actionButtons()).toEqual([undefined, undefined, undefined]);
    expect(container.querySelector('[role="status"]')).toBeNull();
  });

  it('불합격: 받는 이메일을 확인하고 처리한다', async () => {
    await render(reviewing);
    await click('불합격');
    expect(document.querySelector('dialog')?.textContent).toContain(
      'seoyeon@example.com로 불합격 안내가 발송됩니다.',
    );
    await click('취소');
    await reject('SENT');
    expect(rejectApplication).toHaveBeenCalledExactlyOnceWith(reviewing.id);
    expect(container.querySelector('[role="status"]')).toBeNull();
  });

  it.each([
    ['검토 시작', reviewApplication, []],
    ['승인', acceptApplication, ['승인 (합격)', '승인하고 발송']],
    ['불합격', rejectApplication, ['불합격', '불합격 확정']],
  ] as const)('%s 처리 중에는 세 버튼이 모두 비활성이다', async (label, request, steps) => {
    await render(submitted);
    vi.mocked(request).mockReturnValue(new Promise<never>(() => {}));
    for (const step of steps.length ? steps : [label]) await click(step);
    await vi.waitFor(() => expect(actionButtons()).toEqual([true, true, true]));
  });

  it('성공한 뒤 상세를 새로 받지 못해도 다시 처리할 수 없다', async () => {
    await render(submitted);
    vi.mocked(acceptApplication).mockImplementation(async () => {
      vi.mocked(getApplication).mockRejectedValue(new Error('네트워크 오류'));
      return { email: 'SENT' };
    });
    vi.useFakeTimers({ shouldAdvanceTime: true, advanceTimeDelta: 500 });
    await click('승인 (합격)');
    await click('승인하고 발송');
    await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull(), 5000);
    vi.useRealTimers();

    expect(actionButtons()).toEqual([true, true, true]);
    await click('승인 (합격)');
    expect(document.querySelector('dialog')).toBeNull();
    expect(acceptApplication).toHaveBeenCalledTimes(1);
  });

  it('다른 관리자가 먼저 처리했으면 모달에 서버 문구를 보여 주고 버튼은 사라진다', async () => {
    await render(submitted);
    vi.mocked(rejectApplication).mockImplementation(async () => {
      vi.mocked(getApplication).mockResolvedValue(accepted);
      throw new Error('이미 처리된 신청입니다.');
    });
    await click('불합격');
    await click('불합격 확정');
    await vi.waitFor(() =>
      expect(document.querySelector('dialog [role="alert"]')?.textContent).toBe(
        '이미 처리된 신청입니다.',
      ),
    );
    expect(findButton('불합격 확정')!.disabled).toBe(true);
    await click('취소');
    expect(actionButtons()).toEqual([undefined, undefined, undefined]);
  });

  it.each([
    ['FAILED', '승인은 완료됐지만 초대 메일 전송에 실패했습니다. 초대 메일을 재발송해 주세요.'],
    [
      'SKIPPED_DAILY_LIMIT',
      '오늘 발송 한도를 넘어 초대 메일을 보내지 못했습니다. 내일 초대 메일을 재발송해 주세요.',
    ],
    ['SKIPPED_NO_KEY', '이 환경에서는 메일을 보내지 않습니다.'],
  ] as const)('승인 메일 %s 경고', async (email, message) => {
    await render(submitted);
    await accept(email);
    expect(container.querySelector('[role="status"]')?.textContent).toBe(message);
  });

  it.each([
    ['FAILED', '처리는 완료됐지만 메일 발송에 실패했습니다.'],
    ['SKIPPED_DAILY_LIMIT', '처리는 완료됐지만 오늘 발송 한도를 넘어 메일을 보내지 못했습니다.'],
    ['SKIPPED_NO_KEY', '이 환경에서는 메일을 보내지 않습니다.'],
  ] as const)('불합격 메일 %s 경고', async (email, message) => {
    await render(submitted);
    await reject(email);
    expect(container.querySelector('[role="status"]')?.textContent).toBe(message);
  });
});

describe('포트폴리오 삭제 다시 시도 (ADM-08)', () => {
  const FAILED_MESSAGE = '삭제 요청에 실패했습니다. 다시 시도해 주세요.';
  const deleted: AdminApplicationDetail = {
    ...rejected,
    portfolio: { ...rejected.portfolio!, state: 'DELETED' },
  };

  it('처리 중에는 한 번만 요청하고, 성공하면 "파일 삭제됨"으로 바뀐다', async () => {
    // deleteError가 없어도 처리된 신청에 파일이 남아 있으면 실패다
    await render(rejected);
    expect(container.textContent).toContain(FAILED_MESSAGE);
    let finish = (_: AdminApplicationDetail) => {};
    vi.mocked(deletePortfolio).mockReturnValue(new Promise((resolve) => (finish = resolve)));

    await click('다시 시도');
    await vi.waitFor(() => expect(findButton('삭제 중…')?.disabled).toBe(true));
    await click('삭제 중…');
    expect(deletePortfolio).toHaveBeenCalledTimes(1);

    await act(async () => finish(deleted));
    await vi.waitFor(() => expect(container.textContent).toContain('파일 삭제됨'));
    expect(container.textContent).not.toContain(FAILED_MESSAGE);
  });

  it('또 실패하면 안내와 버튼이 남고, 요청이 실패하면 서버 문구를 알린다', async () => {
    await render(rejected);
    vi.mocked(deletePortfolio).mockResolvedValueOnce(rejected);
    await click('다시 시도');
    await vi.waitFor(() => expect(findButton('다시 시도')?.disabled).toBe(false));
    expect(container.textContent).toContain(FAILED_MESSAGE);

    vi.mocked(deletePortfolio).mockRejectedValueOnce(new Error('일시적인 오류가 발생했습니다.'));
    await click('다시 시도');
    await vi.waitFor(() =>
      expect(container.querySelector('[role="alert"]')?.textContent).toBe(
        '일시적인 오류가 발생했습니다.',
      ),
    );
  });

  it('처리 전 신청에는 안내와 "다시 시도"가 없다', async () => {
    await render(reviewing);
    expect(findButton('다시 시도')).toBeUndefined();
    expect(container.textContent).not.toContain(FAILED_MESSAGE);
  });
});

describe('확정 대기 관리 (ADM-08)', () => {
  const LAST_EMAIL_FAILED = '마지막 초대 메일이 전송되지 않았습니다. 초대 메일을 재발송해 주세요.';
  const waiting: AdminApplicationDetail = {
    ...rejected,
    status: 'ACCEPTED',
    portfolio: { ...rejected.portfolio!, state: 'DELETED' },
    invite: { state: 'VALID', expiresAt: '2027-01-09T01:00:00.000Z', emailFailed: false },
  };
  const confirmed: AdminApplicationDetail = {
    ...waiting,
    status: 'CONFIRMED',
    invite: null,
    confirmedAt: '2026-12-13T00:12:00.000Z',
    studentId: '64b0000000000000000000d1',
  };
  const dialog = () => document.querySelector('dialog');
  /** 모달 안의 버튼. 화면에도 같은 이름의 버튼이 있다 */
  const clickInDialog = (text: string) =>
    act(async () =>
      [...dialog()!.querySelectorAll('button')].find((b) => b.textContent === text)!.click(),
    );
  const typeMemo = (value: string) =>
    act(async () => {
      const memo = dialog()!.querySelector('textarea')!;
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(
        memo,
        value,
      );
      memo.dispatchEvent(new Event('input', { bubbles: true }));
    });
  const status = () => container.querySelector('[role="status"]')?.textContent;

  it('확정 대기에만 버튼 두 개와 초대 링크 만료일이 있다', async () => {
    await render(waiting);
    expect(findButton('초대 메일 재발송')?.disabled).toBe(false);
    expect(findButton('합격 취소')?.disabled).toBe(false);
    expect(container.textContent).toContain('2027-01-09까지');
    expect(container.textContent).not.toContain(LAST_EMAIL_FAILED);
  });

  it('만료된 초대와 가지 않은 메일을 알리고, 만료돼도 두 버튼을 쓸 수 있다', async () => {
    await render({
      ...waiting,
      invite: { ...waiting.invite!, state: 'EXPIRED', emailFailed: true },
    });
    expect(container.textContent).toContain('초대 링크가 만료되었습니다.');
    expect(container.textContent).toContain(LAST_EMAIL_FAILED);
    expect(findButton('초대 메일 재발송')?.disabled).toBe(false);
    expect(findButton('합격 취소')?.disabled).toBe(false);
  });

  it.each([
    ['SENT', undefined],
    ['FAILED', '초대 메일 전송에 실패했습니다. 다시 시도해 주세요.'],
    [
      'SKIPPED_DAILY_LIMIT',
      '오늘 발송 한도를 넘어 초대 메일을 보내지 못했습니다. 내일 초대 메일을 재발송해 주세요.',
    ],
    ['SKIPPED_NO_KEY', '이 환경에서는 메일을 보내지 않습니다.'],
  ] as const)(
    '재발송 결과 %s: 경고가 떠 있는 동안 지난 메일 안내를 숨긴다',
    async (email, message) => {
      const failed = { ...waiting, invite: { ...waiting.invite!, emailFailed: true } };
      await render(failed);
      vi.mocked(resendInvite).mockImplementation(async () => {
        if (email === 'SENT') vi.mocked(getApplication).mockResolvedValue(waiting);
        return { inviteExpiresAt: '2027-01-25T01:00:00.000Z', email };
      });
      await click('초대 메일 재발송');
      expect(dialog()?.textContent).toContain('seoyeon@example.com로 새 초대 링크가 발송됩니다.');
      await clickInDialog('재발송');

      await vi.waitFor(() => expect(dialog()).toBeNull());
      expect(resendInvite).toHaveBeenCalledExactlyOnceWith(waiting.id);
      // 확인창이 닫힌 바로 다음에 결과가 그려진다
      await vi.waitFor(() => {
        expect(status()).toBe(message);
        expect(container.textContent).not.toContain(LAST_EMAIL_FAILED);
        // 다시 보낼 수 있다
        expect(findButton('초대 메일 재발송')?.disabled).toBe(false);
      });
    },
  );

  it('60초 안에 다시 보내면 확인창에 서버 문구를 보여 준다', async () => {
    const message = '방금 초대 메일을 보냈습니다. 잠시 후 다시 시도해 주세요.';
    await render(waiting);
    vi.mocked(resendInvite).mockRejectedValue(new ApiError(429, { code: 'RATE_LIMITED', message }));
    await click('초대 메일 재발송');
    await clickInDialog('재발송');
    await vi.waitFor(() =>
      expect(dialog()?.querySelector('[role="alert"]')?.textContent).toBe(message),
    );
  });

  it('합격 취소: 구분과 메모를 보내고, 처리한 내용을 보여 준다', async () => {
    await render(waiting);
    vi.mocked(cancelAcceptance).mockImplementation(async () => {
      vi.mocked(getApplication).mockResolvedValue({
        ...waiting,
        status: 'CANCELED',
        invite: null,
        cancel: {
          type: 'NO_RESPONSE',
          memo: '세 번 연락함',
          canceledBy: admin,
          canceledAt: '2026-12-14T01:05:00.000Z',
        },
      });
      return { email: 'FAILED' };
    });
    await click('합격 취소');
    expect(dialog()?.textContent).toContain(
      'seoyeon@example.com로 합격 취소 안내가 발송됩니다. 취소하면 되돌릴 수 없고, 같은 이메일로 이 기수에 다시 신청할 수 없습니다.',
    );
    await act(async () =>
      dialog()!.querySelector<HTMLInputElement>('input[value="NO_RESPONSE"]')!.click(),
    );
    await typeMemo('  세 번 연락함 ');
    await clickInDialog('합격 취소');

    await vi.waitFor(() => expect(dialog()).toBeNull());
    expect(cancelAcceptance).toHaveBeenCalledExactlyOnceWith(waiting.id, {
      type: 'NO_RESPONSE',
      memo: '세 번 연락함',
    });
    // 확인창이 닫힌 바로 다음에 결과가 그려진다
    await vi.waitFor(() => expect(status()).toBe('처리는 완료됐지만 메일 발송에 실패했습니다.'));
    expect(getHistory()[0]).toEqual([
      '2026-12-14 / 10:05',
      '합격 취소 (연락 없음 · 세 번 연락함)',
      '김운영',
    ]);
    expect(findButton('합격 취소')).toBeUndefined();
  });

  it('합격 취소 모달을 닫았다 열면 작성하던 메모가 남아 있다', async () => {
    await render(waiting);
    await click('합격 취소');
    await typeMemo('작성 중');
    await clickInDialog('닫기');
    expect(dialog()).toBeNull();

    await click('합격 취소');
    expect(dialog()!.textContent).toContain('작성하던 내용을 불러왔습니다.');
    expect(dialog()!.querySelector('textarea')!.value).toBe('작성 중');
    expect(cancelAcceptance).not.toHaveBeenCalled();
  });

  it.each([
    ['초대 메일 재발송', '재발송', resendInvite],
    ['합격 취소', '합격 취소', cancelAcceptance],
  ] as const)(
    '%s: 그사이 수강을 확정했으면 모달을 닫고 토스트로 알리고 상세를 새로 받는다',
    async (open, confirm, request) => {
      const message = '확정 대기 중인 신청이 아닙니다.';
      await render(waiting);
      vi.mocked(request).mockImplementation(async () => {
        vi.mocked(getApplication).mockResolvedValue(confirmed);
        throw new ApiError(409, { code: 'NOT_PENDING', message });
      });
      await click(open);
      await clickInDialog(confirm);

      await vi.waitFor(() =>
        expect(container.querySelector('[role="alert"]')?.textContent).toBe(message),
      );
      expect(dialog()).toBeNull();
      expect(getHistory()[0]).toEqual(['2026-12-13 / 09:12', '수강 확정', '지원자']);
      expect(findButton('초대 메일 재발송')).toBeUndefined();
    },
  );

  it('수강 확정이면 STUDENTS_VIEW 권한이 있을 때만 수강생 상세로 갈 수 있다', async () => {
    await render(confirmed);
    const link = () => container.querySelector('a[href="/students/64b0000000000000000000d1"]');
    expect(link()?.textContent).toBe('수강생 상세로 이동');

    access.permissions = [];
    await render(confirmed);
    expect(link()).toBeNull();
    access.permissions = ['STUDENTS_VIEW'];
  });
});
