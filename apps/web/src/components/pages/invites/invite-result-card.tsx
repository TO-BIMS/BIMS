import { cn, Icon } from '@repo/ui';
import type { ReactNode, Ref } from 'react';

type InviteResultCardProps = {
  tone: 'success' | 'error';
  title: string;
  titleRef?: Ref<HTMLHeadingElement>;
  description?: string;
  children: ReactNode;
};

/** 연동 완료·코드 오류 카드의 공통 모양 */
export const InviteResultCard = ({
  tone,
  title,
  titleRef,
  description,
  children,
}: InviteResultCardProps) => (
  <div className="mx-auto max-w-642 rounded-[20px] border-1 border-border-default bg-bg-surface p-24 text-center md:p-48">
    <span
      className={cn(
        'inline-flex size-72 items-center justify-center rounded-full',
        tone === 'success'
          ? 'bg-status-success-bg text-status-success-fg'
          : 'bg-status-error-bg text-status-error-fg',
      )}
    >
      <Icon type={tone === 'success' ? 'check' : 'alert-circle'} className="size-34" />
    </span>
    <h1
      ref={titleRef}
      tabIndex={-1}
      className="mt-24 font-ibm-plex text-24 leading-[34px] font-bold break-keep text-text-primary md:text-28 md:leading-[40px]"
    >
      {title}
    </h1>
    {description && (
      <p className="mt-12 text-16 leading-[24px] break-keep text-text-body">{description}</p>
    )}
    {children}
  </div>
);
