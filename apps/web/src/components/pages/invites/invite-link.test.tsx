import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ApiError } from '@/api/core';
import { sendEmailCode } from '@/api/email-verifications';
import { linkInvite } from '@/api/invites';
import { getConsentDocument } from '@/content/legal';
import { meKeys } from '@/lib/query/query-key';

import { InviteLink } from './invite-link';

const refresh = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));
vi.mock('@/api/email-verifications', () => ({ sendEmailCode: vi.fn() }));
vi.mock('@/api/invites', () => ({ linkInvite: vi.fn() }));

const CODE = 'test_code-1';
let container: HTMLDivElement;
let root: Root;
let queryClient: QueryClient;
const scrollIntoView = vi.fn();

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 scrollIntoView가 없다
  Element.prototype.scrollIntoView = scrollIntoView;
});
beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(linkInvite).mockResolvedValue({ cohortName: 'FE 16기' });
  queryClient = new QueryClient();
  queryClient.setQueryData(meKeys.all, null);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const render = (qrBaseUrl?: string, needsEmailCode = false) =>
  act(async () =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <InviteLink
          code={CODE}
          cohortName="FE 16기"
          cohortBadge="FE 16"
          nickname="베카"
          needsEmailCode={needsEmailCode}
          qrBaseUrl={qrBaseUrl}
        />
      </QueryClientProvider>,
    ),
  );
const field = (name: string) => container.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
const submitButton = () => container.querySelector<HTMLButtonElement>('button[type="submit"]')!;
const title = () => container.querySelector('h1')?.textContent;
const topNotice = () => container.querySelector('form > div:nth-child(2) > [role="alert"]');
const errorOf = (name: string) =>
  field(name)
    .getAttribute('aria-describedby')
    ?.split(' ')
    .map((id) => document.getElementById(id)?.textContent)
    .join(' ');

/** React가 입력을 알아채도록 브라우저의 원래 값 설정 함수로 넣는다 */
const fill = (name: string, value: string) => {
  const element = field(name);
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')!.set!.call(
    element,
    value,
  );
  const eventName = element.tagName === 'SELECT' ? 'change' : 'input';
  element.dispatchEvent(new Event(eventName, { bubbles: true }));
};
const agree = () => act(async () => field('agreeLink').click());
const submit = () => act(async () => submitButton().click());
const fillAndSubmit = async (phone = '010-1234-5678') => {
  await act(async () => {
    fill('phone', phone);
    fill('gender', 'FEMALE');
  });
  await agree();
  await submit();
};
const failWith = (status: number, code: string, message: string, fields?: Record<string, string>) =>
  vi.mocked(linkInvite).mockRejectedValue(new ApiError(status, { code, message, fields }));

describe('인증번호', () => {
  const sendButton = () =>
    [...container.querySelectorAll('button')].find((el) => el.textContent === '인증번호 받기')!;

  it('필요하지 않은 회원에게는 칸을 보여 주지 않는다', async () => {
    await render();
    expect(field('emailCode')).toBeNull();
  });

  it('초대 코드로 번호를 받고, 비우면 막고, 입력하면 함께 보낸다', async () => {
    vi.mocked(sendEmailCode).mockResolvedValue({ ok: true });
    await render(undefined, true);
    expect(container.textContent).toContain('수강신청 때 쓴 이메일로 인증번호를 보냅니다.');
    await act(async () => sendButton().click());
    await vi.waitFor(() =>
      expect(vi.mocked(sendEmailCode).mock.calls[0]![0]).toEqual({
        purpose: 'LINK',
        inviteCode: CODE,
      }),
    );

    await fillAndSubmit();
    await vi.waitFor(() =>
      expect(errorOf('emailCode')).toContain('인증번호 6자리를 입력해 주세요.'),
    );
    expect(linkInvite).not.toHaveBeenCalled();

    await act(async () => fill('emailCode', '123456'));
    await submit();
    await vi.waitFor(() =>
      expect(vi.mocked(linkInvite).mock.calls[0]![1]).toMatchObject({ emailCode: '123456' }),
    );
  });

  it('번호를 받을 때 초대 상태가 바뀌었으면 페이지를 다시 읽는다', async () => {
    vi.mocked(sendEmailCode).mockRejectedValue(
      new ApiError(410, { code: 'INVITE_REVOKED', message: '상태가 바뀌었습니다.' }),
    );
    await render(undefined, true);
    await act(async () => sendButton().click());
    await vi.waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
  });
});

describe('수강 확정 폼', () => {
  it('동의 요약·버전·전문 링크를 약관 데이터로 보여 준다', async () => {
    await render();
    const consent = getConsentDocument('LINK');

    for (const line of consent.summary) expect(container.textContent).toContain(line);
    expect(container.textContent).toContain('v1.0 · 2026-12-15 시행');
    const link = container.querySelector('a[href="/legal/link"]');
    expect(link?.getAttribute('target')).toBe('_blank');
  });

  it('동의는 기본으로 꺼져 있고, 켜야 버튼이 켜진다', async () => {
    await render();
    expect(field('agreeLink').checked).toBe(false);
    expect(submitButton().disabled).toBe(true);

    await agree();
    expect(submitButton().disabled).toBe(false);
  });

  it('전화번호 형식이 틀리고 성별을 고르지 않으면 보내지 않는다', async () => {
    await render();
    await act(async () => fill('phone', '02-123-4567'));
    await agree();
    await submit();

    await vi.waitFor(() => expect(errorOf('phone')).toBe('휴대폰 번호 형식이 올바르지 않습니다.'));
    expect(errorOf('gender')).toBe('성별을 선택해 주세요.');
    expect(linkInvite).not.toHaveBeenCalled();
  });

  it.each(['010-1234-5678', '01012345678'])('전화번호 %s는 숫자만 보낸다', async (phone) => {
    await render();
    await fillAndSubmit(phone);

    await vi.waitFor(() =>
      expect(vi.mocked(linkInvite).mock.calls).toEqual([
        [CODE, { phone: '01012345678', gender: 'FEMALE', agreeLink: true }],
      ]),
    );
  });

  it('연달아 눌러도 한 번만 보내고, 진행 중에는 버튼을 막고 문구를 바꾼다', async () => {
    let fail = () => {};
    vi.mocked(linkInvite).mockReturnValue(
      new Promise((_resolve, reject) => {
        fail = () => reject(new ApiError(500, { code: 'INTERNAL', message: '오류' }));
      }),
    );
    await render();
    await act(async () => {
      fill('phone', '01012345678');
      fill('gender', 'MALE');
    });
    await agree();
    await act(async () => {
      submitButton().click();
      submitButton().click();
    });

    await vi.waitFor(() => expect(submitButton().disabled).toBe(true));
    expect(submitButton().textContent).toBe('확정 중…');
    expect(linkInvite).toHaveBeenCalledTimes(1);

    await act(async () => fail());
    await vi.waitFor(() => expect(submitButton().textContent).toBe('수강 확정하기'));
  });

  it('성공하면 완료 화면으로 바꾸고 제목에 포커스를 옮기며 내 정보를 무효화한다', async () => {
    await render('https://qr.example.com');
    await fillAndSubmit();

    await vi.waitFor(() => expect(title()).toBe('수강이 확정되었습니다'));
    expect(document.activeElement).toBe(container.querySelector('h1'));
    expect(container.textContent).toContain('FE 16');
    expect(container.querySelector('a[href="/mypage"]')).not.toBeNull();
    expect(container.querySelector('a[href="https://qr.example.com"]')?.textContent).toBe(
      'QR 출결 열기',
    );
    expect(queryClient.getQueryState(meKeys.all)?.isInvalidated).toBe(true);
    expect(refresh).not.toHaveBeenCalled();
  });

  it.each([undefined, ''])('QR 주소가 없으면(%j) QR 버튼을 숨긴다', async (qrBaseUrl) => {
    await render(qrBaseUrl);
    await fillAndSubmit();

    await vi.waitFor(() => expect(title()).toBe('수강이 확정되었습니다'));
    expect(container.textContent).not.toContain('QR 출결 열기');
  });

  it('400 fields는 해당 칸 아래에만 보여 준다', async () => {
    failWith(400, 'VALIDATION_ERROR', '입력값을 확인해 주세요.', { phone: '서버 전화번호 오류' });
    await render();
    await fillAndSubmit();

    await vi.waitFor(() => expect(errorOf('phone')).toBe('서버 전화번호 오류'));
    expect(topNotice()).toBeNull();
    expect(submitButton().disabled).toBe(false);
  });

  it.each([
    [409, 'COHORT_ALREADY_LINKED', '이미 이 기수의 수강생으로 등록된 계정입니다.'],
    [403, 'BANNED', '이용이 제한된 계정입니다.'],
    [500, 'INTERNAL', '잠시 후 다시 시도해 주세요.'],
  ])('%s %s는 맨 위에 서버 문구를 보여 주고 입력값을 남긴다', async (status, code, message) => {
    failWith(status, code, message);
    await render();
    await fillAndSubmit();

    await vi.waitFor(() => expect(topNotice()?.textContent).toBe(message));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(field('phone').value).toBe('010-1234-5678');
    expect(field('gender').value).toBe('FEMALE');
    expect(refresh).not.toHaveBeenCalled();

    // 막히지 않고 다시 보낼 수 있다
    await submit();
    await vi.waitFor(() => expect(linkInvite).toHaveBeenCalledTimes(2));
  });

  it.each([
    [401, 'UNAUTHENTICATED'],
    [404, 'NOT_FOUND'],
    [409, 'ALREADY_LINKED'],
    [409, 'CODE_USED'],
    [410, 'INVITE_EXPIRED'],
    [410, 'INVITE_REVOKED'],
  ])('%s %s는 페이지를 다시 읽는다', async (status, code) => {
    failWith(status, code, '상태가 바뀌었습니다.');
    await render();
    await fillAndSubmit();

    await vi.waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
  });
});
