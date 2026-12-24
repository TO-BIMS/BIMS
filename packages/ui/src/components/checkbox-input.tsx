import type { ComponentProps } from 'react';

import { cn } from '../lib/cn';
import { Icon } from './icon';

export type CheckboxInputProps = Omit<ComponentProps<'input'>, 'type' | 'className'> & {
  /** 칩 안의 작은 상자(16). 기본은 시안 Checkbox 22 */
  small?: boolean;
};

/** 시안 모양 체크박스(선 1.5 border-strong, 선택하면 periwinkle-500 + 흰 체크). 폼은 CheckboxField를 쓰고, 표처럼 RHF 없이 켜고 끌 때만 직접 쓴다 */
export const CheckboxInput = ({ small, ...inputProps }: CheckboxInputProps) => (
  <span className={cn('relative flex shrink-0', small ? 'size-16' : 'size-22')}>
    <input
      type="checkbox"
      {...inputProps}
      className={cn(
        'peer size-full appearance-none border-[1.5px] border-border-strong bg-bg-surface checked:border-action-primary checked:bg-action-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-primary enabled:cursor-pointer disabled:bg-bg-subtle disabled:checked:bg-action-primary disabled:checked:opacity-50 aria-invalid:border-status-error-fg',
        small ? 'rounded-[4px]' : 'rounded-[6px]',
      )}
    />
    <Icon
      type="check"
      className={cn(
        'pointer-events-none absolute inset-0 m-auto text-text-inverse opacity-0 peer-checked:opacity-100',
        small ? 'size-12' : 'size-16',
      )}
    />
  </span>
);
