import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import CalendarPage from './page';

const push = vi.hoisted(() => vi.fn());
const role = vi.hoisted(() => ({ current: 'super_admin' }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('next/headers', () => ({ headers: vi.fn() }));
vi.mock('@/lib/auth', async () => ({
  hasAdminRole: (await import('@/lib/auth/has-admin-role')).hasAdminRole,
  getAdminSession: () => ({ user: { role: role.current } }),
}));

let container: HTMLDivElement;
let root: Root;

const renderPage = async (searchParams = {}) => {
  const page = await CalendarPage({
    params: Promise.resolve({}),
    searchParams: Promise.resolve(searchParams),
  });
  act(() => root.render(page));
};

const click = (label: string) => {
  const button = [...document.querySelectorAll('button')].find(
    (element) => element.textContent === label,
  );
  act(() => button!.click());
};
const dialog = () => document.querySelector('dialog[open]');

beforeEach(() => {
  // jsdom에는 showModal이 없다
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  role.current = 'super_admin';
  push.mockClear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe('캘린더 화면 (04번, ADM-06)', () => {
  it('주요 일정에는 수업이 없고, 서버가 만든 항목은 누를 수 없다', async () => {
    await renderPage();
    expect(container.textContent).not.toContain('수업 · 09:00');
    expect(container.querySelector('button[aria-label="이전 달"]')).not.toBeNull();
    const projectStart = [...container.querySelectorAll('li > *')].find(
      (element) => element.textContent === 'BE 8기 3차 팀 프로젝트 시작',
    );
    expect(projectStart?.tagName).toBe('SPAN');
  });

  it('하루 3개부터는 2개만 보이고 "+N개 더"로 모두 본다', async () => {
    await renderPage();
    click('+2개 더');
    expect(dialog()?.querySelector('h2')?.textContent).toBe('12.24 (목) 일정 4개');
    expect(dialog()?.querySelectorAll('li')).toHaveLength(4);
  });

  it('과정만 고르면 일정 등록이 비활성이고, 과정을 바꾸면 기수를 비운다', async () => {
    await renderPage({ courseId: 'FE' });
    const create = [...container.querySelectorAll('button')].find(
      (element) => element.textContent === '일정 등록',
    );
    expect(create?.disabled).toBe(true);

    const select = container.querySelector('select')!;
    act(() => {
      select.value = 'MAIN';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(push).toHaveBeenCalledWith('/calendar?courseId=&cohortId=');
  });

  it('기수 캘린더에서 반복 수업을 저장하면 범위를 고른다', async () => {
    await renderPage({ courseId: 'FE', cohortId: 'FE 16기' });
    expect(container.textContent).toContain('수업 · 09:00 ~ 18:00');
    click('수업 · 09:00 ~ 18:00');
    expect(dialog()?.querySelector('h2')?.textContent).toBe('일정 수정FE 16기');
    expect(dialog()?.textContent).toContain('휴강');
    click('저장');
    expect(dialog()?.querySelector('h2')?.textContent).toBe('반복 일정 수정');
  });

  it('연차·병가를 열면 제목 없이 기존 관리자가 골라져 있고 유형은 바꿀 수 없다', async () => {
    await renderPage();
    click('연차·병가 · 데모 관리자');
    const selects = dialog()!.querySelectorAll('select');
    expect(selects[0]!.disabled).toBe(true);
    expect(selects[1]!.selectedOptions[0]?.text).toBe('데모 관리자');
    expect(dialog()?.textContent).not.toContain('제목');
  });

  it('manager는 등록 버튼이 없고 일정을 글로만 본다', async () => {
    role.current = 'manager';
    await renderPage();
    expect(container.textContent).toContain('조회만 가능해요 (manager)');
    expect(container.textContent).not.toContain('일정 등록');
    click('연차·병가 · 데모 관리자');
    expect(dialog()?.querySelector('h2')?.textContent).toBe('일정 보기전체');
    expect(dialog()?.textContent).toContain('관리자데모 관리자');
    expect(dialog()?.querySelector('input')).toBeNull();
  });
});
