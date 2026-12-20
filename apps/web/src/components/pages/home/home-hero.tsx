'use client';

import { Icon } from '@repo/ui';
import { useState } from 'react';

import { useBanners } from '@/hooks/cms';
import type { Banner } from '@/lib/schema/cms';

const BannerContent = ({ banner }: { banner: Banner }) => (
  <div className="flex flex-col gap-32 md:flex-row md:items-center md:justify-between">
    <div className="min-w-0 wrap-break-word break-keep">
      <p className="inline-block max-w-full rounded-full bg-badge-fe px-13 py-5 text-13 leading-[20px] font-bold text-text-primary">
        {banner.subtitle}
      </p>
      <h2 className="mt-16 text-30 leading-[36px] font-bold whitespace-pre-line text-text-inverse md:text-48 md:leading-[58px]">
        {banner.title}
      </h2>
      <p className="mt-12 text-15 leading-[22px] text-text-inverse-muted">{banner.description}</p>
    </div>
    {/* next/image는 R2 주소를 remotePatterns에 등록해야 해서(앱 설정) 일반 img로 그린다 */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src={banner.imageUrl}
      alt={banner.alt}
      className="aspect-square w-full shrink-0 object-contain md:size-400"
    />
  </div>
);

/** WEB-01 Hero 배너. 0장이면 그리지 않고, 2장 이상이면 이전·다음으로 넘긴다(자동으로 넘기지 않음) */
export const HomeHero = () => {
  const { data: banners = [] } = useBanners();
  const [index, setIndex] = useState(0);
  if (banners.length === 0) return null;

  const current = Math.min(index, banners.length - 1);
  const banner = banners[current]!;
  const move = (step: number) => setIndex((current + step + banners.length) % banners.length);

  return (
    <section aria-label="메인 배너" className="bg-bg-sidebar">
      <div className="px-16 py-30 md:px-20 md:py-72">
        <div className="mx-auto max-w-568 md:max-w-1200">
          {banner.linkUrl ? (
            <a href={banner.linkUrl} className="block">
              <BannerContent banner={banner} />
            </a>
          ) : (
            <BannerContent banner={banner} />
          )}
          {banners.length > 1 && (
            <div className="mt-24 flex items-center gap-16">
              <button
                type="button"
                aria-label="이전 배너"
                onClick={() => move(-1)}
                className="flex size-43 items-center justify-center rounded-full border-1 border-border-dark text-text-inverse"
              >
                <Icon type="chevron-left" className="size-16" />
              </button>
              <button
                type="button"
                aria-label="다음 배너"
                onClick={() => move(1)}
                className="flex size-43 items-center justify-center rounded-full border-1 border-border-dark text-text-inverse"
              >
                <Icon type="chevron-right" className="size-16" />
              </button>
              <p className="ml-8 text-13 text-text-inverse-muted">
                {current + 1} / {banners.length}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
