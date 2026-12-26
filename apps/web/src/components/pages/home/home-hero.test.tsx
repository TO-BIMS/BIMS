import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { bannerKeys } from '@/lib/query/query-key';
import type { Banner } from '@/lib/schema/cms';

import { HomeHero } from './home-hero';

// 배너 장 수에 따른 분기, 이전·다음 순환, 자동 넘김, 배너 링크를 확인한다. 데이터는 쿼리 캐시에 미리 넣는다
const banner = (n: number): Banner => ({
  id: `6751a1b2c3d4e5f6a7b8c9d${n}`,
  imageUrl: `https://cdn.example.com/banners/${n}.webp`,
  mobileImageUrl: `https://cdn.example.com/banners/mobile-${n}.webp`,
  alt: `배너 ${n}`,
  subtitle: '모집 중',
  title: `배너 제목 ${n}`,
  description: '설명',
  linkUrl: null,
  textColor: 'DARK',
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
    // Swiper가 다음 프레임에 넘기고 전환이 끝나야 다음 클릭을 받는다. jsdom은 transitionend를 보내지 않는다
    await new Promise(requestAnimationFrame);
    container.querySelector('.swiper-wrapper')?.dispatchEvent(new Event('transitionend'));
  });
};
// Swiper는 모든 배너를 그려 두므로 지금 보이는 배너(inert가 아닌 슬라이드)만 본다
const activeSlide = () => container.querySelector('.swiper-slide:not([inert])');
const title = () => activeSlide()?.querySelector('h2')?.textContent;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  // jsdom은 너비가 0이라 Swiper가 슬라이드 위치를 계산하지 못한다
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1000);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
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

  it('2장 이상이면 4초 뒤 다음 배너로 자동으로 넘어간다', async () => {
    vi.useFakeTimers();
    await renderHero([banner(1), banner(2)]);
    await act(() => vi.advanceTimersByTimeAsync(3900));
    expect(title()).toBe('배너 제목 1');
    await act(() => vi.advanceTimersByTimeAsync(200));
    expect(title()).toBe('배너 제목 2');
    vi.useRealTimers();
  });

  it('PC에는 imageUrl, 모바일에는 mobileImageUrl을 쓴다', async () => {
    await renderHero([banner(1)]);
    const source = container.querySelector('picture source');
    expect(source?.getAttribute('media')).toBe('(min-width: 800px)');
    expect(source?.getAttribute('srcset')).toBe(banner(1).imageUrl);
    const img = container.querySelector('picture img');
    expect(img?.getAttribute('src')).toBe(banner(1).mobileImageUrl);
    expect(img?.getAttribute('alt')).toBe('배너 1');
  });

  it('글자 색은 배너의 textColor를 따르고, 소제목은 항상 어둡고, 버튼은 보이는 배너를 따른다', async () => {
    await renderHero([banner(1), { ...banner(2), textColor: 'LIGHT' }]);
    const controls = () =>
      container.querySelector('[aria-label="다음 배너"]')?.closest('.absolute');
    expect(activeSlide()?.querySelector('h2')?.closest('.text-text-primary')).not.toBeNull();
    expect(controls()?.classList).toContain('text-text-primary');

    await click('다음 배너');
    const textBox = activeSlide()?.querySelector('h2')?.parentElement;
    expect(textBox?.classList).toContain('text-text-inverse');
    expect(textBox?.classList).not.toContain('text-text-primary');
    expect(textBox?.querySelector('p')?.classList).toContain('text-text-primary');
    expect(controls()?.classList).toContain('text-text-inverse');
    expect(controls()?.classList).not.toContain('text-text-primary');
  });

  it('linkUrl이 있는 배너만 링크이고, 이전·다음 버튼은 링크 밖에 있다', async () => {
    await renderHero([{ ...banner(1), linkUrl: '/courses/frontend' }, banner(2)]);
    const link = activeSlide()?.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/courses/frontend');
    expect(link?.querySelector('img')).not.toBeNull();
    expect(link?.querySelector('button')).toBeNull();

    await click('다음 배너');
    expect(title()).toBe('배너 제목 2');
    expect(activeSlide()?.querySelector('a')).toBeNull();
  });
});
