import { renderToStaticMarkup } from 'react-dom/server';

import { FilterTabs } from './filter-tabs';

const render = (count?: number) => {
  const container = document.createElement('div');
  container.innerHTML = renderToStaticMarkup(
    <FilterTabs
      ariaLabel="목록 종류"
      currentHref="?tab=reports"
      items={[
        { label: '게시글', href: '?tab=posts' },
        { label: '신고', href: '?tab=reports', count },
      ]}
    />,
  );
  return container;
};

describe('FilterTabs', () => {
  it('현재 항목에만 aria-current를 넣는다', () => {
    const current = render().querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0]?.getAttribute('href')).toBe('?tab=reports');
  });

  it('개수가 있으면 보이고 0이면 보이지 않는다', () => {
    expect(render(2).querySelector('[aria-current]')?.textContent).toBe('신고2');
    expect(render(0).querySelector('[aria-current]')?.textContent).toBe('신고');
  });
});
