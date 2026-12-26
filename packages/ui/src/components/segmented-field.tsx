import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { SegmentedControl } from './segmented-control';
import type { SelectOption } from './select';

export type SegmentedFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  options: readonly SelectOption[];
  description?: string;
  required?: boolean;
  disabled?: boolean;
  size?: 'md' | 'sm';
};

/** 라벨·분할 토글·에러·안내 문구를 한 번에 그리는 공용 필드(ADM-05 기수 상태, ADM-11 필터). 값은 고른 option.value */
export const SegmentedField = <T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  ...controlProps
}: SegmentedFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const id = useId();
  const error = fieldState.error?.message;
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-8">
      {/* 라디오 묶음이라 label 대신 aria-labelledby로 이름을 붙인다 */}
      <span id={`${id}-label`} className="text-15 leading-[22px] font-bold text-text-primary">
        {label}
        {required && <span className="ml-4 text-13 font-normal text-text-link">(필수)</span>}
      </span>
      <div>
        <SegmentedControl
          {...controlProps}
          name={field.name}
          value={field.value ?? ''}
          onChange={field.onChange}
          onBlur={field.onBlur}
          disabled={field.disabled}
          aria-labelledby={`${id}-label`}
          aria-describedby={describedBy || undefined}
        />
      </div>
      <FieldError id={`${id}-error`} message={error} />
      <FieldDescription id={`${id}-description`} text={description} />
    </div>
  );
};
