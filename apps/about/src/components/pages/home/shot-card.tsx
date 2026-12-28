import { cn } from '@repo/ui';
import type { ReactNode } from 'react';

import { Screenshot, type Shot } from '@/components/ui';

type ShotCardProps = {
  title: string;
  text: string;
  shot: Shot;
  mobileShot: Shot;
  /** 화면이 카드 오른쪽 끝까지 이어진다 */
  bleeds?: boolean;
  className?: string;
  children?: ReactNode;
};

/** 제목과 설명 아래에 화면이 카드 바닥까지 이어지는 카드 */
export const ShotCard = ({
  title,
  text,
  shot,
  mobileShot,
  bleeds,
  className,
  children,
}: ShotCardProps) => (
  <li
    className={cn(
      'flex flex-col justify-between gap-24 overflow-hidden rounded-[20px] border-1 border-border-brand-subtle bg-brand-lavender-200 pt-28 text-text-primary shadow-[0_4px_16px_rgb(0_0_41/0.08)] md:gap-40 md:rounded-[28px] md:pt-44',
      className,
    )}
  >
    <div className="flex flex-col items-start gap-10 px-20 md:px-44">
      <h3 className="font-ibm-plex text-18 leading-[28px] font-bold md:text-26 md:leading-[38px]">
        {title}
      </h3>
      <p className="text-14 leading-[24px] md:text-16 md:leading-[28px]">{text}</p>
      {children}
    </div>
    <Screenshot
      shot={shot}
      mobileShot={mobileShot}
      className={cn(
        'ml-20 rounded-tl-[14px] md:ml-44',
        !bleeds && 'mr-20 rounded-tr-[14px] md:mr-44',
      )}
    />
  </li>
);
