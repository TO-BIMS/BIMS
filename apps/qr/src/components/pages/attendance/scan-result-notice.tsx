'use client';

import { cn, Icon } from '@repo/ui';
import { useEffect, useRef } from 'react';

type ScanResultNoticeProps = {
  tone: 'success' | 'error';
  title: string;
  description?: string;
};

/** 스캔 결과. 레이어가 닫힌 뒤 초점을 옮겨 화면에 보이게 하고 화면 읽기 프로그램이 읽게 한다 */
export const ScanResultNotice = ({ tone, title, description }: ScanResultNoticeProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isSuccess = tone === 'success';

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role={isSuccess ? 'status' : 'alert'}
      className={cn(
        'flex items-center gap-14 rounded-lg border-1 px-20 py-18 outline-none',
        isSuccess
          ? 'border-status-success-border bg-status-success-bg text-status-success-text'
          : 'border-status-error-border bg-status-error-bg text-status-error-fg',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex size-44 shrink-0 items-center justify-center rounded-full text-20 font-bold text-text-inverse',
          isSuccess ? 'bg-status-success-fg' : 'bg-status-error-fg',
        )}
      >
        {isSuccess ? <Icon type="check" className="size-24" /> : '!'}
      </span>
      <div className="min-w-0">
        <p className="text-18 leading-[26px] font-bold break-keep">{title}</p>
        {description && <p className="text-14 leading-[20px]">{description}</p>}
      </div>
    </div>
  );
};
