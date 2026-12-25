import type { AdminPermission } from '@repo/db/constants';
import type { EmailResult } from '@repo/db/schemas';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getAdminMe } from '@/api/admin-users';
import {
  acceptApplication,
  deletePortfolio,
  getApplication,
  getPortfolioUrl,
  rejectApplication,
  reviewApplication,
} from '@/api/applications';
import type { AdminApplicationDetail } from '@/lib/schema/applications';

import { ApplicationDetail } from './application-detail';

vi.mock('@/api/admin-users', () => ({ getAdminMe: vi.fn() }));
vi.mock('@/api/applications', () => ({
  acceptApplication: vi.fn(),
  deletePortfolio: vi.fn(),
  rejectApplication: vi.fn(),
  getApplication: vi.fn(),
  getPortfolioUrl: vi.fn(),
  reviewApplication: vi.fn(),
}));

const admin = { id: '64b0000000000000000000b1', name: '김운영' };
const submitted: AdminApplicationDetail = {
  id: '64b0000000000000000000a1',
  cohortId: '64b0000000000000000000c1',
  cohortName: 'FE 17기',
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
  studentId: null,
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
const mockPermissions = (permissions: AdminPermission[]) =>
  vi.mocked(getAdminMe).mockResolvedValue({ permissions } as never);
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
  mockPermissions(['APPLICATIONS', 'STUDENTS_VIEW']);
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
    expect(container.textContent).toContain('2026.12.10 14:22');
    expect(container.textContent).toContain('4.2MB');
    expect(container.textContent).toContain('8 / 1000자');
    expect(container.textContent).not.toContain('김운영');
  });

  it('제출하지 않은 항목은 없다고 안내한다', async () => {
    await render({ ...submitted, essay: null, portfolio: null });
    expect(container.textContent).toContain('제출한 포트폴리오가 없습니다.');
    expect(container.textContent).toContain('제출한 자기소개서가 없습니다.');
    expect(container.textContent).not.toContain('파일은 바로 삭제돼요');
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
    expect(container.textContent).toContain('2026.12.11 10:00 · 김운영');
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
    expect(container.textContent).not.toContain('파일은 바로 삭제돼요');
    expect(container.textContent).toContain('2026.12.12 10:00 · 김운영');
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
    studentId: '64b0000000000000000000e1',
    portfolio: { ...rejected.portfolio!, state: 'DELETED' },
  };
  const actionButtons = () =>
    ['검토 시작', '불합격', '승인 (합격)'].map((text) => findButton(text)?.disabled);
  /** 서버가 처리한 뒤 상세도 새 상태로 바뀐다 */
  const accept = async (email: EmailResult) => {
    vi.mocked(acceptApplication).mockImplementation(async () => {
      vi.mocked(getApplication).mockResolvedValue(accepted);
      return { studentId: accepted.studentId!, email };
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
      return { studentId: accepted.studentId!, email: 'SENT' };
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
    [
      'FAILED',
      '승인은 완료됐지만 초대 메일 전송에 실패했습니다. 수강생 상세에서 초대 코드를 재발송해 주세요.',
    ],
    [
      'SKIPPED_DAILY_LIMIT',
      '오늘 발송 한도를 넘어 초대 메일을 보내지 못했습니다. 내일 초대 코드를 재발송해 주세요.',
    ],
    ['SKIPPED_NO_KEY', '이 환경에서는 메일을 보내지 않습니다.'],
  ] as const)('승인 메일 %s 경고. 이동 버튼은 발송 실패에만 있다', async (email, message) => {
    await render(submitted);
    await accept(email);
    const notice = container.querySelector('[role="status"]')!;
    expect(notice.querySelector('p')?.textContent).toBe(message);
    await vi.waitFor(() =>
      expect(notice.querySelector('a')?.getAttribute('href')).toBe(
        email === 'FAILED' ? `/students/${accepted.studentId}` : undefined,
      ),
    );
  });

  it('수강생 조회 권한이 없으면 이동 버튼을 숨긴다', async () => {
    mockPermissions(['APPLICATIONS']);
    await render(submitted);
    await accept('FAILED');
    expect(container.querySelector('[role="status"]')).not.toBeNull();
    expect(container.querySelector('[role="status"] a')).toBeNull();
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
