import { useId } from 'react';

import { cn } from '../lib/cn';
import type { SelectOption } from './select';

export type SegmentedControlProps = {
  options: readonly SelectOption[];
  value: string;
  onChange: (value: string) => void;
  /** md 39(폼), sm 32(표 안·작은 토글) */
  size?: 'md' | 'sm';
  /** 전체 잠금(예: ADM-05 기수 상태가 정해진 뒤) */
  disabled?: boolean;
  name?: string;
  onBlur?: () => void;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
};

/** RHF 없는 분할 토글(라디오 묶음). 화살표 키 이동은 브라우저 라디오가 한다. SegmentedField가 이 위에 라벨·에러를 얹는다 */
export const SegmentedControl = ({
  options,
  value,
  onChange,
  size = 'md',
  disabled,
  name,
  onBlur,
  ...groupProps
}: SegmentedControlProps) => {
  const fallbackName = useId();

  return (
    <div
      role="radiogroup"
      {...groupProps}
      className={cn(
        'inline-flex gap-4 rounded-[10px] bg-bg-page p-4',
        size === 'md' ? 'h-39' : 'h-32',
      )}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            'flex cursor-pointer items-center justify-center rounded-[8px] font-bold text-text-secondary has-checked:bg-bg-surface has-checked:text-text-primary has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-action-primary has-disabled:cursor-not-allowed has-disabled:text-text-muted',
            size === 'md' ? 'px-16 text-14' : 'px-12 text-13',
          )}
        >
          <input
            type="radio"
            name={name ?? fallbackName}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            onBlur={onBlur}
            disabled={disabled}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
};
