import { cn } from '../lib/cn';
import type { IconType } from '../lib/icon-types';
import { Icon } from './icon';

type NoticeTone = 'error' | 'warning' | 'success' | 'info';

const TONE: Record<NoticeTone, { icon: IconType; box: string; iconClass?: string }> = {
  error: {
    icon: 'alert-circle',
    box: 'border-status-error-border bg-status-error-bg text-status-error-fg',
  },
  warning: {
    icon: 'alert-circle',
    box: 'border-status-warning-border bg-status-warning-bg text-status-warning-fg',
  },
  success: {
    icon: 'check',
    box: 'border-status-success-border bg-status-success-bg text-status-success-text',
  },
  // 시안의 안내 아이콘(원 안의 i)은 느낌표를 뒤집은 모양이다
  info: {
    icon: 'alert-circle',
    box: 'border-border-brand-subtle bg-status-info-bg text-text-link',
    iconClass: 'rotate-180',
  },
};

export type NoticeProps = {
  tone: NoticeTone;
  title: string;
  description?: string;
  className?: string;
};

/** 화면 안의 안내 상자 (Figma "Alert"). 문구는 쓰는 화면이 넘긴다 */
export const Notice = ({ tone, title, description, className }: NoticeProps) => {
  const { icon, box, iconClass } = TONE[tone];

  return (
    <div
      // FieldError처럼 오류만 바로 읽어 준다
      role={tone === 'error' ? 'alert' : undefined}
      className={cn(
        'flex gap-10 rounded-md border-1 px-18 py-14 text-14 leading-[22px]',
        box,
        className,
      )}
    >
      <Icon type={icon} className={cn('mt-1 size-20 shrink-0', iconClass)} />
      <div className="min-w-0">
        <p className="font-bold">{title}</p>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
};
