import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { banMember, getMembers, unbanMember } from '@/api/members';
import type { MemberListItem, MemberListQuery, MemberPage } from '@/lib/schema/members';

import { MembersView } from './members-view';

vi.mock('@/api/members', () => ({ banMember: vi.fn(), getMembers: vi.fn(), unbanMember: vi.fn() }));

const active: MemberListItem = {
  id: '64b0000000000000000000a1',
  email: 'member@example.com',
  nickname: '회원',
  badges: ['FE 16기'],
  status: 'ACTIVE',
  ban: null,
  isDemo: false,
  createdAt: '2026-11-01T01:00:00.000Z',
};
const banned: MemberListItem = {
  ...active,
  badges: [],
  status: 'BANNED',
  ban: { reason: '광고 글 반복', bannedAt: '2026-12-10T15:00:00.000Z', expiresAt: null },
};

const pageOf = (data: MemberListItem[]): MemberPage => ({
  data,
  page: { page: 1, limit: 20, total: data.length, totalPages: 1 },
});

let container: HTMLDivElement;
let root: Root;

/** 처음에는 before를, 차단·해제한 뒤에는 after를 받는다 */
const render = async (
  before: MemberListItem[],
  after: MemberListItem[] = before,
  status?: MemberListQuery['status'],
) => {
  vi.mocked(getMembers).mockResolvedValueOnce(pageOf(before)).mockResolvedValue(pageOf(after));
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <MembersView query={{ page: 1, limit: 20, status }} />
      </QueryClientProvider>,
    ),
  );
  await vi.waitFor(() => expect(container.querySelector('table')).not.toBeNull());
};

const clickButton = (parent: ParentNode, text: string) => {
  const button = [...parent.querySelectorAll('button')].find((b) => b.textContent === text);
  return act(async () => button!.click());
};
const getDialog = () => document.querySelector('dialog');
const cellTexts = () => [...container.querySelectorAll('td')].map((cell) => cell.textContent);

beforeEach(() => {
  vi.resetAllMocks();
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에는 showModal이 없다
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  container = document.createElement('div');
  root = createRoot(container);
});
afterEach(() => act(() => root.unmount()));

describe('MembersView: 회원 관리 목록 (10번 ADM-17)', () => {
  it('활성 회원은 차단 일과 차단 만료가 "-"이고, "회원 차단"은 사유를 쓰는 모달을 연다', async () => {
    await render([active]);
    expect(cellTexts().slice(3)).toEqual(['-', '-', '활성', '회원 차단']);

    await clickButton(container, '회원 차단');
    expect(getDialog()?.querySelector('textarea')).not.toBeNull();
    expect(banMember).not.toHaveBeenCalled();
  });

  it('차단 일은 가입일이 아니라 차단한 한국 날짜이고 "차단 해제"가 보인다', async () => {
    await render([banned]);
    expect(cellTexts().slice(3)).toEqual(['2026.12.11', '해제 시까지', '차단', '차단 해제']);
  });

  it('확인창에서 사유를 보여 주고, 해제에 성공하면 닫고 목록을 새로 받는다', async () => {
    vi.mocked(unbanMember).mockResolvedValue({ ok: true });
    await render([banned], [active]);

    await clickButton(container, '차단 해제');
    expect(getDialog()?.textContent).toContain('광고 글 반복');
    expect(unbanMember).not.toHaveBeenCalled();

    await clickButton(getDialog()!, '차단 해제');
    await vi.waitFor(() => expect(getDialog()).toBeNull());
    expect(unbanMember).toHaveBeenCalledWith(banned.id);
    expect(cellTexts().at(-1)).toBe('회원 차단');
  });

  it('다른 관리자가 먼저 해제해 "차단" 목록에서 빠져도 확인창에 안내가 남는다', async () => {
    vi.mocked(unbanMember).mockRejectedValue(new Error('이용이 제한된 회원이 아닙니다.'));
    await render([banned], [], 'BANNED');

    await clickButton(container, '차단 해제');
    await clickButton(getDialog()!, '차단 해제');
    await vi.waitFor(() => expect(container.querySelector('table')).toBeNull());
    await vi.waitFor(() =>
      expect(getDialog()?.textContent).toContain('이용이 제한된 회원이 아닙니다.'),
    );
  });

  it('해제에 실패한 뒤 상태가 바뀌어도 확인창이 차단 모달로 바뀌지 않는다', async () => {
    vi.mocked(unbanMember).mockRejectedValue(new Error('이용이 제한된 회원이 아닙니다.'));
    await render([banned], [active]);

    await clickButton(container, '차단 해제');
    await clickButton(getDialog()!, '차단 해제');
    await vi.waitFor(() => expect(cellTexts().at(-1)).toBe('회원 차단'));
    await vi.waitFor(() =>
      expect(getDialog()?.textContent).toContain('이용이 제한된 회원이 아닙니다.'),
    );
    expect(getDialog()?.querySelector('textarea')).toBeNull();
  });
});
