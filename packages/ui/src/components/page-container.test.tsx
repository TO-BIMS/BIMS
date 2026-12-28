import { renderToStaticMarkup } from 'react-dom/server';

import { PageContainer, type PageContainerProps } from './page-container';

const render = (props: Omit<PageContainerProps, 'children'>) => {
  const container = document.createElement('div');
  container.innerHTML = renderToStaticMarkup(<PageContainer {...props}>본문</PageContainer>);
  const outer = container.firstElementChild as HTMLElement;
  const inner = outer.firstElementChild as HTMLElement;
  return { outer: outer.className.split(' '), inner: inner.className.split(' ') };
};

describe('PageContainer', () => {
  it('common(기본)은 상하 60·좌우 16, md부터 80·20이고 본문 최대 너비 568·1200', () => {
    const { outer, inner } = render({});
    expect(outer).toEqual(['px-16', 'py-60', 'md:px-20', 'md:py-80']);
    expect(inner).toEqual(['mx-auto', 'w-full', 'max-w-568', 'md:max-w-1200']);
  });

  it('width로 md 이상 최대 너비를 바꾼다', () => {
    expect(render({ width: 1600 }).inner).toContain('md:max-w-1600');
    expect(render({ width: 896 }).inner).toContain('md:max-w-896');
    expect(render({ width: 760 }).inner).toContain('md:max-w-760');
    expect(render({ width: 760 }).inner).not.toContain('md:max-w-1200');
  });

  it('admin은 상하 40·좌우 32, 본문 최대 너비 1200이고 md: 클래스가 없다', () => {
    const { outer, inner } = render({ variant: 'admin', width: 896 });
    expect(outer).toEqual(['px-32', 'py-40']);
    expect(inner).toEqual(['mx-auto', 'w-full', 'max-w-1200']);
  });

  it('bgClassName은 바깥 div, className은 안쪽 div에 붙는다', () => {
    const { outer, inner } = render({ bgClassName: 'bg-bg-sidebar', className: 'flex gap-24' });
    expect(outer).toContain('bg-bg-sidebar');
    expect(inner).toEqual(expect.arrayContaining(['flex', 'gap-24']));
    expect(inner).not.toContain('bg-bg-sidebar');
  });
});
