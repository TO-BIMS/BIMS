import { cn } from '@repo/ui';
import Image from 'next/image';

import { SCREENS, type ScreenName } from '@/lib/constants';

/** 캡처에서 보여 줄 부분. crop은 [왼쪽, 위, 너비, 높이](화면 px) */
export type Shot = { screen: ScreenName; crop: [number, number, number, number] };

type ScreenshotProps = {
  shot: Shot;
  /** 모바일에서 다른 부분을 보여 줄 때 */
  mobileShot?: Shot;
  className?: string;
  /** 첫 화면에 보이는 그림 */
  eager?: boolean;
};

/** 앱 화면 캡처의 일부. 너비가 바뀌어도 잘라 낸 비율과 위치가 그대로다 */
export const Screenshot = ({ shot, mobileShot, className, eager }: ScreenshotProps) => {
  if (mobileShot) {
    return (
      <>
        <Screenshot shot={mobileShot} className={cn(className, 'md:hidden')} eager={eager} />
        <Screenshot shot={shot} className={cn(className, 'max-md:hidden')} eager={eager} />
      </>
    );
  }

  const [x, y, width, height] = shot.crop;
  const screen = SCREENS[shot.screen];
  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      {/* 이미 2배 크기의 WebP라 다시 줄이지 않는다 */}
      <Image
        src={`/assets/screens/${shot.screen}.webp`}
        alt={screen.alt}
        width={screen.width}
        height={screen.height}
        unoptimized
        loading={eager ? 'eager' : 'lazy'}
        className="absolute h-auto max-w-none"
        style={{
          width: `${(screen.width / width) * 100}%`,
          left: `${(-x / width) * 100}%`,
          top: `${(-y / height) * 100}%`,
        }}
      />
    </div>
  );
};
