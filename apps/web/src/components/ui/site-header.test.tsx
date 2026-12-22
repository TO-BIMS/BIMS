import { Footer } from '@repo/ui';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import type { Me } from '@/lib/schema/me';

import { SiteHeader } from './site-header';

// WEB-00 헤더: 로그인 전/후, 모바일 메뉴 열고 닫기(Esc 포함). 공용 푸터 링크 주소
const mocks = vi.hoisted(() => ({
  user: null as Me | null,
  pathname: '/board',
}));

vi.mock('next/navigation', () => ({ usePathname: () => mocks.pathname }));
vi.mock('@/hooks/auth', () => ({
  useCurrentUser: () => ({ user: mocks.user, isPending: false }),
}));

const me: Me = {
  id: '64b0000000000000000000a1',
  email: 'demo@example.com',
  nickname: '베카',
  image: null,
  badges: [],
  status: 'ACTIVE',
  ban: null,
  isDemo: false,
};

let container: HTMLDivElement;
let root: Root;

const render = (element: ReactNode) => act(() => root.render(element));
const linkByText = (text: string) =>
  [...container.querySelectorAll('a')].find((link) => link.textContent === text);
const menuButton = () =>
  container.querySelector<HTMLButtonElement>('[aria-controls="mobile-menu"]')!;
// 닫힌 메뉴도 전환 애니메이션 때문에 그려 두고 inert로 막는다
const isMenuOpen = () => !container.querySelector('#mobile-menu')!.hasAttribute('inert');

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  mocks.user = null;
  mocks.pathname = '/board';
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('SiteHeader', () => {
  it('메뉴 링크가 정해진 주소로 간다', () => {
    render(<SiteHeader />);
    expect(linkByText('COURSE')?.getAttribute('href')).toBe('/#courses');
    expect(linkByText('INTERVIEW')?.getAttribute('href')).toBe('/interviews');
    expect(linkByText('NEWS')?.getAttribute('href')).toBe('/news');
    expect(linkByText('COMMUNITY')?.getAttribute('href')).toBe('/board');
    expect(linkByText('CONTACT')?.getAttribute('href')).toBe('/contact');
  });

  it('로고는 홈으로 가고 로고 이미지가 보인다', () => {
    render(<SiteHeader />);
    const home = container.querySelector('a[href="/"]')!;
    expect(home.querySelector('.sr-only')?.textContent).toBe('T/O Camp');
    // Vitest는 작은 SVG를 주소 대신 data URI로 넣는다
    expect(home.querySelector('img')?.getAttribute('src')).toMatch(/^data:image\/svg\+xml/);
  });

  it('로그인 전에는 지금 경로를 returnTo로 넘기는 [로그인]만 보인다', () => {
    render(<SiteHeader />);
    expect(linkByText('로그인')?.getAttribute('href')).toBe('/login?returnTo=%2Fboard');
    expect(container.textContent).not.toContain('로그아웃');
  });

  it('홈·로그인 화면에서는 returnTo 없이 /login으로 간다', () => {
    mocks.pathname = '/login';
    render(<SiteHeader />);
    expect(linkByText('로그인')?.getAttribute('href')).toBe('/login');
  });

  it('로그인 후에는 닉네임(→ /mypage)이 보이고 로그아웃은 없다', () => {
    mocks.user = me;
    render(<SiteHeader />);
    expect(container.querySelector('a[href="/mypage"]')?.textContent).toContain('베카');
    expect(linkByText('로그인')).toBeUndefined();
    expect(container.textContent).not.toContain('로그아웃');
  });

  it('햄버거 버튼으로 모바일 메뉴를 열고, 다시 누르거나 Esc로 닫는다', () => {
    render(<SiteHeader />);
    expect(menuButton().getAttribute('aria-label')).toBe('메뉴 열기');
    expect(isMenuOpen()).toBe(false);
    // 아이콘은 스프라이트의 symbol을 가리킨다(@repo/ui Icon)
    expect(menuButton().querySelector('use')?.getAttribute('href')).toMatch(/sprite.*#menu$/);

    act(() => menuButton().click());
    expect(isMenuOpen()).toBe(true);
    expect(menuButton().getAttribute('aria-label')).toBe('메뉴 닫기');
    expect(menuButton().querySelector('use')?.getAttribute('href')).toMatch(/sprite.*#close$/);

    act(() => menuButton().click());
    expect(isMenuOpen()).toBe(false);

    act(() => menuButton().click());
    expect(isMenuOpen()).toBe(true);
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(isMenuOpen()).toBe(false);
  });

  it.each(['pointerdown', 'focusin'])(
    '메뉴 바깥의 %s에는 닫히고 메뉴 안에서는 열려 있다',
    (type) => {
      render(<SiteHeader />);
      const fire = (target: Element) =>
        act(() => {
          target.dispatchEvent(new Event(type, { bubbles: true }));
        });
      act(() => menuButton().click());

      fire(container.querySelector('#mobile-menu a')!);
      fire(menuButton());
      expect(isMenuOpen()).toBe(true);

      fire(document.body);
      expect(isMenuOpen()).toBe(false);
    },
  );

  it('모바일 메뉴를 연 채 다른 페이지로 가면 메뉴가 닫힌다', () => {
    render(<SiteHeader />);
    act(() => menuButton().click());
    expect(isMenuOpen()).toBe(true);

    mocks.pathname = '/news';
    render(<SiteHeader />);
    expect(isMenuOpen()).toBe(false);
  });
});

describe('Footer', () => {
  it('web은 상대 경로, webBaseUrl을 주면 web 주소로 약관 페이지에 링크한다', () => {
    render(<Footer />);
    expect(linkByText('이용약관')?.getAttribute('href')).toBe('/terms');
    expect(linkByText('개인정보처리방침')?.getAttribute('href')).toBe('/privacy');

    render(<Footer webBaseUrl="https://bims.kr" />);
    expect(linkByText('이용약관')?.getAttribute('href')).toBe('https://bims.kr/terms');
    expect(linkByText('개인정보처리방침')?.getAttribute('href')).toBe('https://bims.kr/privacy');
  });
});
