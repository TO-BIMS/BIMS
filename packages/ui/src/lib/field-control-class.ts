import { cn } from './cn';

// md 50: web 폼·admin 모달, sm 46: admin 페이지 폼, xs 42: admin 목록 필터(값 14 굵게) (2026-12-20 PM 결정, #223)
export type FieldSize = 'md' | 'sm' | 'xs';

const SIZE_CLASS: Record<FieldSize, string> = {
  md: 'h-50 px-16 text-15',
  sm: 'h-46 px-16 text-15',
  xs: 'h-42 px-12 text-14 font-bold',
};

/** 입력칸·선택 상자·날짜·시간 입력이 같이 쓰는 테두리·글자·상태 클래스 (Figma components "Input") */
export const fieldControlClass = (size: FieldSize = 'md') =>
  cn(
    'w-full rounded-[10px] border-1 border-border-default bg-bg-surface text-text-primary placeholder:text-text-muted focus:border-border-brand focus:outline-none aria-invalid:border-[1.5px] aria-invalid:border-status-error-fg disabled:bg-bg-subtle disabled:text-text-muted',
    SIZE_CLASS[size],
  );
