import { cn } from '../lib/cn';

const TRACK_CLASS = new Map([
  ['FE', 'bg-badge-fe-strong'],
  ['BE', 'bg-badge-be-strong'],
  ['AI', 'bg-badge-ai-strong'],
]);

export type TrackMarkProps = {
  /** 과정 코드(영문 대문자 2~10자). FE·BE·AI 말고는 회색으로 보인다 */
  code: string;
  /** sm 40, md 46 */
  size?: 'sm' | 'md';
  className?: string;
};

/** 과정 코드 표시. 누르는 버튼이 아니며, 코드가 길면 너비가 늘어난다 */
export const TrackMark = ({ code, size = 'sm', className }: TrackMarkProps) => (
  <span
    className={cn(
      'inline-flex shrink-0 items-center justify-center px-8 text-14 font-bold text-text-primary',
      size === 'sm' ? 'h-40 min-w-40 rounded-[10px]' : 'h-46 min-w-46 rounded-md',
      TRACK_CLASS.get(code) ?? 'bg-bg-page',
      className,
    )}
  >
    {code}
  </span>
);
