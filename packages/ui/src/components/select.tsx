import type { Ref } from 'react';

import { cn } from '../lib/cn';
import { fieldControlClass, type FieldSize } from '../lib/field-control-class';
import { ControlLabel } from './control-label';
import { Icon } from './icon';

export type SelectOption = {
  value: string;
  label: string;
  /** 보여 주되 고를 수 없는 선택지 */
  disabled?: boolean;
};

export type SelectProps = {
  options: readonly SelectOption[];
  /** 고른 값. 빈 문자열이면 placeholder가 골라진 상태 */
  value: string;
  onChange: (value: string) => void;
  /** 맨 위 빈 선택지 문구(예: "선택하세요") */
  placeholder?: string;
  size?: FieldSize;
  /** 위쪽 작은 라벨(목록 필터). 폼에서는 SelectField의 라벨을 쓴다 */
  label?: string;
  disabled?: boolean;
  id?: string;
  name?: string;
  onBlur?: () => void;
  ref?: Ref<HTMLSelectElement>;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

/** RHF 없는 선택 상자. 목록 필터에 바로 쓰고, SelectField가 이 위에 라벨·에러를 얹는다 */
export const Select = ({
  options,
  onChange,
  placeholder,
  size,
  label,
  ...selectProps
}: SelectProps) => (
  <ControlLabel label={label}>
    <div className="relative">
      <select
        {...selectProps}
        onChange={(event) => onChange(event.target.value)}
        // 빈 선택지가 골라져 있으면 글자를 placeholder처럼 회색으로 보여 준다
        className={cn(
          fieldControlClass(size),
          'appearance-none pr-40 *:text-text-primary has-[option[value=""]:checked]:text-text-muted',
        )}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className="disabled:text-text-muted"
          >
            {option.label}
          </option>
        ))}
      </select>
      <Icon
        type="chevron-down"
        className="pointer-events-none absolute top-1/2 right-12 size-16 -translate-y-1/2 text-text-primary"
      />
    </div>
  </ControlLabel>
);
