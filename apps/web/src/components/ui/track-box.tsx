import { cn } from '@repo/ui';
import type { ReactNode } from 'react';

const TRACK_CLASS = new Map([
  ['FE', 'border-badge-fe-strong bg-badge-fe/40'],
  ['BE', 'border-badge-be-strong bg-badge-be/40'],
  ['AI', 'border-badge-ai-strong bg-badge-ai/40'],
]);

type TrackBoxProps = { code: string; className?: string; children: ReactNode };

/** 지원한 과정·기수를 보여 주는 과정 색 상자. FE·BE·AI 말고는 회색 */
export const TrackBox = ({ code, className, children }: TrackBoxProps) => (
  <div
    className={cn(
      'items-center rounded-md border-1',
      TRACK_CLASS.get(code) ?? 'border-border-default bg-bg-subtle',
      className,
    )}
  >
    {children}
  </div>
);
