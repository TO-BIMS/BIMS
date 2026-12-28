import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';
import { TableOfContents } from './table-of-contents';

// ABT-00 헤더 메뉴와 푸터 약관 링크, ABT-02·03 모바일 목차
vi.mock('next/navigation', () => ({ usePathname: () => '/project' }));

let container: HTMLDivElement;
let root: Root;

const render = (element: ReactNode) => act(() => root.render(element));
const button = () => container.querySelector('button')!;
const click = (element: Element) =>
  act(() => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllEnvs();
});

describe('SiteFooter', () => {
  it('APP_BASE_URL이 있으면 약관이 web 주소로 간다', () => {
    vi.stubEnv('APP_BASE_URL', 'https://web.example.com');
    render(<SiteFooter />);
    const hrefs = [...container.querySelectorAll('a')].map((link) => link.getAttribute('href'));
    expect(hrefs).toContain('https://web.example.com/terms');
    expect(hrefs).toContain('https://web.example.com/privacy');
  });

  it('APP_BASE_URL이 없으면 약관은 링크 없이 글자만 보인다', () => {
    vi.stubEnv('APP_BASE_URL', '');
    render(<SiteFooter />);
    expect(container.textContent).toContain('이용약관');
    expect(container.querySelectorAll('a')).toHaveLength(1); // 문의 메일
  });
});

describe('SiteHeader', () => {
  it('지금 페이지의 메뉴에만 aria-current가 있다', () => {
    render(<SiteHeader />);
    const current = [...container.querySelectorAll('[aria-current="page"]')];
    expect(current.map((link) => link.getAttribute('href'))).toEqual(['/project', '/project']);
  });

  it('모바일 메뉴를 열고 Esc나 바깥 누르기로 닫는다', () => {
    render(<SiteHeader />);
    const menu = container.querySelector<HTMLElement>('#mobile-menu')!;
    expect(menu.hidden).toBe(true);

    click(button());
    expect(menu.hidden).toBe(false);
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(menu.hidden).toBe(true);

    click(button());
    act(() => {
      document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    });
    expect(menu.hidden).toBe(true);
  });
});

describe('TableOfContents', () => {
  it('버튼으로 펼치고, 항목을 누르면 접힌다', () => {
    render(
      <TableOfContents
        groups={[{ id: 'intro', title: '소개', items: [{ id: 'why', title: '이유' }] }]}
      />,
    );
    expect(button().getAttribute('aria-expanded')).toBe('false');
    click(button());
    expect(button().getAttribute('aria-expanded')).toBe('true');
    click(container.querySelector('a[href="#why"]')!);
    expect(button().getAttribute('aria-expanded')).toBe('false');
  });

  it('카테고리는 하나만 펼쳐지고, 펼친 것을 다시 누르면 접힌다', () => {
    render(
      <TableOfContents
        groups={['a', 'b'].map((id) => ({
          id,
          title: id,
          items: [{ id: `${id}-1`, title: `${id}-1` }],
        }))}
      />,
    );
    const isHidden = () => ['a', 'b'].map((id) => document.getElementById(`toc-${id}`)!.hidden);
    const toggleB = () => container.querySelector('[aria-controls="toc-b"]')!;

    expect(isHidden()).toEqual([false, true]);
    click(toggleB());
    expect(isHidden()).toEqual([true, false]);
    click(toggleB());
    expect(isHidden()).toEqual([true, true]);
  });

  it('스크롤로 올라온 섹션의 카테고리를 펼치고 항목을 강조한다', () => {
    const groups = ['a', 'b'].map((id) => ({
      id,
      title: id,
      items: [{ id: `${id}-1`, title: `${id}-1` }],
    }));
    const headings = groups.map(({ id }) => <h2 key={id} id={id} />);
    // 제목 위치를 직접 정한다. b는 아직 화면 아래에 있다
    const tops: Record<string, number> = { a: 100, b: 2000 };
    vi.spyOn(HTMLHeadingElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      return { top: tops[this.id] } as DOMRect;
    });
    const current = () => container.querySelector('[aria-current]')?.getAttribute('href');
    const scroll = () => act(() => window.dispatchEvent(new Event('scroll')));

    render(
      <>
        <TableOfContents groups={groups} />
        {headings}
      </>,
    );
    expect(current()).toBe('#a-1');

    tops.b = 100;
    scroll();
    expect(current()).toBe('#b-1');
    expect(document.getElementById('toc-b')!.hidden).toBe(false);
    expect(document.getElementById('toc-a')!.hidden).toBe(true);

    // 같은 섹션 안에서 스크롤하면 직접 접은 카테고리를 다시 펼치지 않는다
    click(container.querySelector('[aria-controls="toc-b"]')!);
    scroll();
    expect(document.getElementById('toc-b')!.hidden).toBe(true);
    vi.restoreAllMocks();
  });
});
