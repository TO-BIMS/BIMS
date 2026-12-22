import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { bannerKeys } from '@/lib/query/query-key';
import type { Banner } from '@/lib/schema/cms';

import { HomeHero } from './home-hero';

// 배너 장 수에 따른 분기와 이전·다음 순환을 확인한다. 데이터는 쿼리 캐시에 미리 넣는다
const banner = (n: number): Banner => ({
  id: `6751a1b2c3d4e5f6a7b8c9d${n}`,
  imageUrl: `https://cdn.example.com/banners/${n}.webp`,
  mobileImageUrl: `https://cdn.example.com/banners/mobile-${n}.webp`,
  alt: `배너 ${n}`,
  subtitle: '모집 중',
  title: `배너 제목 ${n}`,
  description: '설명',
  linkUrl: null,
});

let container: HTMLDivElement;
let root: Root;

const renderHero = async (banners: Banner[]) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  queryClient.setQueryData(bannerKeys.list(), banners);
  await act(async () => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <HomeHero />
      </QueryClientProvider>,
    );
  });
};
const click = async (label: string) => {
  await act(async () => {
    container.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)?.click();
  });
};
const title = () => container.querySelector('h2')?.textContent;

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
});

describe('HomeHero', () => {
  it('배너가 없으면 구역을 그리지 않는다', async () => {
    await renderHero([]);
    expect(container.querySelector('section')).toBeNull();
  });

  it('1장이면 이전·다음 버튼과 장 수를 숨긴다', async () => {
    await renderHero([banner(1)]);
    expect(title()).toBe('배너 제목 1');
    expect(container.querySelector('[aria-label="다음 배너"]')).toBeNull();
  });

  it('2장 이상이면 처음에서 이전을 누를 때 마지막으로, 마지막에서 다음을 누를 때 처음으로 간다', async () => {
    await renderHero([banner(1), banner(2), banner(3)]);
    expect(container.textContent).toContain('1 / 3');

    await click('이전 배너');
    expect(title()).toBe('배너 제목 3');
    expect(container.textContent).toContain('3 / 3');

    await click('다음 배너');
    expect(title()).toBe('배너 제목 1');
  });
});
