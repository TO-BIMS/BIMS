'use client';

import { cn, Icon } from '@repo/ui';
import { useState } from 'react';
import type { Swiper as SwiperInstance } from 'swiper';
import { Autoplay } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import 'swiper/css';

import { useBanners } from '@/hooks/cms';
import type { Banner } from '@/lib/schema/cms';

const TEXT_COLOR_CLASS = { DARK: 'text-text-primary', LIGHT: 'text-text-inverse' };

const BannerContent = ({ banner }: { banner: Banner }) => (
  <>
    {/* PC는 72% 지점을 기준으로 잘라 화면이 줄어도 그림이 오른쪽에 남는다 (2026-12-22 PM 결정) */}
    <picture>
      <source media="(min-width: 800px)" srcSet={banner.imageUrl} />
      <img
        src={banner.mobileImageUrl}
        alt={banner.alt}
        className="absolute inset-0 size-full object-cover md:object-[72%_50%]"
      />
    </picture>
    {/* 아래 여백은 구역 아래쪽에 고정한 이전·다음 버튼 자리다 */}
    <div className="relative px-16 pt-32 pb-80 md:px-20 md:pt-60 md:pb-100">
      <div className="mx-auto max-w-568 md:max-w-1200">
        {/* SPEC: 09 PM 결정(2026-12-23) 본문 1200에서 문구 너비는 700(7/12)이고 그림을 덮어도 된다 */}
        <div
          className={cn('wrap-break-word break-keep md:w-7/12', TEXT_COLOR_CLASS[banner.textColor])}
        >
          {/* SPEC: 09 PM 결정(2026-12-23) 분홍 뱃지 안의 소제목은 항상 어두운 글자다 */}
          <p className="inline-block max-w-full rounded-full bg-badge-fe px-13 py-5 text-13 leading-[20px] font-bold text-text-primary">
            {banner.subtitle}
          </p>
          <h2 className="mt-16 text-30 leading-[36px] font-bold whitespace-pre-line min-[1024px]:text-48 min-[1024px]:leading-[58px]">
            {banner.title}
          </h2>
          <p className="mt-14 text-16 leading-[24px] min-[1024px]:mt-16 min-[1024px]:text-18 min-[1024px]:leading-[27px]">
            {banner.description}
          </p>
        </div>
      </div>
    </div>
  </>
);

/** WEB-01 Hero 배너. 0장이면 그리지 않고, 2장 이상이면 4초마다 자동으로 넘긴다 */
export const HomeHero = () => {
  const { data: banners = [] } = useBanners();
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [current, setCurrent] = useState(0);
  if (banners.length === 0) return null;

  const isSlider = banners.length > 1;

  return (
    <section
      aria-label="메인 배너"
      // 키보드로 배너를 고르는 동안 넘어가면 초점이 사라지므로 멈춘다
      onFocus={(event) => event.target.matches(':focus-visible') && swiper?.autoplay?.stop()}
      onBlur={() => isSlider && !swiper?.autoplay?.running && swiper?.autoplay?.start()}
    >
      {/* SPEC: 09 PM 결정(2026-12-23) Swiper로 4초마다 ease-in-out으로 자동 전환한다 */}
      <Swiper
        modules={[Autoplay]}
        loop={isSlider}
        speed={1000}
        autoplay={isSlider && { delay: 4000, pauseOnMouseEnter: true }}
        onSwiper={setSwiper}
        onSlideChange={({ realIndex }) => setCurrent(realIndex)}
        className="[--swiper-wrapper-transition-timing-function:ease-in-out]"
      >
        {banners.map((banner, index) => (
          // swiper/css의 height: 100%를 풀어야 모든 배너가 가장 긴 배너의 높이에 맞는다
          <SwiperSlide key={banner.id} inert={index !== current} className="h-auto! min-h-500">
            {banner.linkUrl ? (
              <a href={banner.linkUrl} className="block">
                <BannerContent banner={banner} />
              </a>
            ) : (
              <BannerContent banner={banner} />
            )}
          </SwiperSlide>
        ))}
        {isSlider && (
          // 버튼 옆 빈 곳을 눌러도 뒤의 배너 링크가 눌리게 버튼만 클릭을 받는다
          <div
            className={cn(
              'pointer-events-none absolute inset-x-0 bottom-16 z-10 px-16 md:bottom-32 md:px-20',
              // 배너 수가 줄면 current가 범위를 벗어날 수 있다
              TEXT_COLOR_CLASS[banners[current]?.textColor ?? 'DARK'],
            )}
          >
            <div className="mx-auto flex max-w-568 items-center gap-12 md:max-w-1200">
              <button
                type="button"
                aria-label="이전 배너"
                onClick={() => swiper?.slidePrev()}
                className="pointer-events-auto flex size-40 items-center justify-center rounded-full border-1 border-current"
              >
                <Icon type="chevron-left" className="size-16" />
              </button>
              <button
                type="button"
                aria-label="다음 배너"
                onClick={() => swiper?.slideNext()}
                className="pointer-events-auto flex size-40 items-center justify-center rounded-full border-1 border-current"
              >
                <Icon type="chevron-right" className="size-16" />
              </button>
              <p className="ml-8 text-15">
                {current + 1} / {banners.length}
              </p>
            </div>
          </div>
        )}
      </Swiper>
    </section>
  );
};
