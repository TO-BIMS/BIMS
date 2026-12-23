import type { BannerTextColor } from '@repo/db/constants';
import { cn } from '@repo/ui';

const TEXT_COLOR_CLASS = { DARK: 'text-text-primary', LIGHT: 'text-text-inverse' };

// 크기는 web의 home-hero.tsx와 같다. web 배너의 크기를 바꾸면 여기도 함께 고친다
// SPEC: 09 PM 결정(2026-12-23) PC 1920×500 → 873×228, 모바일 375×500 → 171×228
const DEVICE_STYLES = {
  pc: {
    zoom: 873 / 1920,
    frame: 'w-1920',
    image: 'object-[72%_50%]',
    padding: 'px-20 pt-60 pb-100',
    content: 'max-w-1200',
    text: 'w-7/12',
    title: 'text-48 leading-[58px]',
    description: 'mt-16 text-18 leading-[27px]',
  },
  mobile: {
    zoom: 171 / 375,
    frame: 'w-375',
    image: '',
    padding: 'px-16 pt-32 pb-80',
    content: 'max-w-568',
    text: '',
    title: 'text-30 leading-[36px]',
    description: 'mt-14 text-16 leading-[24px]',
  },
};

type BannerPreviewProps = {
  device: 'pc' | 'mobile';
  imageUrl?: string | null;
  textColor?: BannerTextColor;
  subtitle?: string;
  title?: string;
  description?: string;
};

/** 실제 web 배너를 같은 비율로 줄인 미리보기. 입력칸과 같은 내용이라 스크린리더에는 숨긴다 */
export const BannerPreview = ({
  device,
  imageUrl,
  textColor = 'DARK',
  subtitle,
  title,
  description,
}: BannerPreviewProps) => {
  const styles = DEVICE_STYLES[device];

  if (!imageUrl) {
    return (
      <div className="flex h-228 items-center justify-center rounded-md border-1 border-border-default bg-bg-page text-13 text-text-secondary">
        이미지를 선택해 주세요
      </div>
    );
  }

  return (
    <div aria-hidden className="overflow-hidden rounded-md">
      {/* zoom은 줄인 크기가 배치에도 반영돼, 문구가 길면 web처럼 높이가 늘어난다 */}
      <div className={cn('relative min-h-500', styles.frame)} style={{ zoom: styles.zoom }}>
        {/* 고른 파일(blob 주소)도 그려야 해서 next/image가 아닌 img를 쓴다 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt=""
          className={cn('absolute inset-0 size-full object-cover', styles.image)}
        />
        <div className={cn('relative', styles.padding)}>
          <div className={cn('mx-auto', styles.content)}>
            <div
              className={cn('wrap-break-word break-keep', styles.text, TEXT_COLOR_CLASS[textColor])}
            >
              {subtitle && (
                <p className="inline-block max-w-full rounded-full bg-badge-fe px-13 py-5 text-13 leading-[20px] font-bold text-text-primary">
                  {subtitle}
                </p>
              )}
              <p className={cn('mt-16 font-bold whitespace-pre-line', styles.title)}>{title}</p>
              <p className={styles.description}>{description}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
