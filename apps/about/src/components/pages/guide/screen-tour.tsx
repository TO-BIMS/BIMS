import { cn } from '@repo/ui';
import type { CSSProperties } from 'react';

import { Screenshot, type Shot } from '@/components/ui';

export type Tour = {
  /** PC에서 위아래로 놓는 화면 */
  shots: Shot[];
  points: {
    title: string;
    text: string;
    /** shots에서 몇 번째 화면인지 */
    shotIndex?: number;
    /** 번호의 가운데 위치. 잘라 낸 화면의 왼쪽과 위에서부터의 비율(%) */
    left: number;
    top: number;
    mobileShot: Shot;
  }[];
};

type NumberMarkProps = { number: number; className?: string; style?: CSSProperties };

const NumberMark = ({ number, className, style }: NumberMarkProps) => (
  <span
    className={cn(
      'flex size-30 shrink-0 items-center justify-center rounded-full border-2 border-border-brand bg-bg-surface text-14 leading-[24px] font-bold text-text-primary md:size-34 md:text-16',
      className,
    )}
    style={style}
  >
    {number}
  </span>
);

type PointTextProps = { number: number; title: string; text: string };

const PointText = ({ number, title, text }: PointTextProps) => (
  <div className="flex gap-12 md:gap-14">
    <NumberMark number={number} />
    <div className="flex flex-col gap-4 pt-2 md:gap-6">
      <h4 className="text-16 leading-[24px] font-bold text-text-primary md:text-17 md:leading-[26px]">
        {title}
      </h4>
      <p className="text-14 leading-[24px] text-text-secondary md:text-16 md:leading-[28px]">
        {text}
      </p>
    </div>
  </div>
);

const FRAME_CLASS = 'rounded-[16px] border-1 border-border-brand-subtle md:rounded-[20px]';

/** 화면 위에 번호를 올리고 옆에 설명을 단다. 모바일은 번호마다 필요한 부분만 잘라 보여 준다 */
export const ScreenTour = ({ shots, points }: Tour) => (
  <>
    <div className="hidden gap-40 md:grid min-[1440px]:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex flex-col gap-16">
        {shots.map((shot, shotIndex) => (
          <div key={shot.screen} className="relative">
            <Screenshot shot={shot} className={FRAME_CLASS} />
            {points.map((point, index) =>
              (point.shotIndex ?? 0) === shotIndex ? (
                <span key={point.title} aria-hidden="true">
                  <NumberMark
                    number={index + 1}
                    className="absolute -translate-1/2"
                    style={{ left: `${point.left}%`, top: `${point.top}%` }}
                  />
                </span>
              ) : null,
            )}
          </div>
        ))}
      </div>
      <ol className="grid content-start gap-30 md:max-[1440px]:grid-cols-2">
        {points.map((point, index) => (
          <li key={point.title}>
            <PointText number={index + 1} title={point.title} text={point.text} />
          </li>
        ))}
      </ol>
    </div>
    <ol className="flex flex-col gap-40 md:hidden">
      {points.map((point, index) => (
        <li key={point.title} className="flex flex-col gap-14">
          <Screenshot shot={point.mobileShot} className={FRAME_CLASS} />
          <PointText number={index + 1} title={point.title} text={point.text} />
        </li>
      ))}
    </ol>
  </>
);
