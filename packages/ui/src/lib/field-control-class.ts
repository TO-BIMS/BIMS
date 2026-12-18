import { cn } from './cn';

// md: 폼 입력칸(web·admin 모달), sm: admin 목록 필터(시안 높이 42, 글자 14 굵게)
export type FieldSize = 'md' | 'sm';

const SIZE_CLASS: Record<FieldSize, string> = {
  md: 'h-48 px-16 text-16 sm:text-15',
  sm: 'h-42 px-12 text-14 font-bold',
};

/** 입력칸·선택 상자·날짜·시간 입력이 같이 쓰는 테두리·글자·상태 클래스 */
export const fieldControlClass = (size: FieldSize = 'md') =>
  cn(
    'w-full rounded-[10px] border-1 border-border-default bg-white text-text-primary placeholder:text-base-400 focus:border-brand-periwinkle-600 focus:outline-none aria-invalid:border-status-error-fg disabled:bg-base-100 disabled:text-base-400',
    SIZE_CLASS[size],
  );
