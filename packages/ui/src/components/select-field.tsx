import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import type { FieldSize } from '../lib/field-control-class';
import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { FieldLabel } from './field-label';
import { Select, type SelectOption } from './select';

export type SelectFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** 라벨을 화면에서 숨긴다(스크린리더에는 읽힘). 여러 줄로 반복되는 입력에 쓴다 */
  hideLabel?: boolean;
  options: readonly SelectOption[];
  /** 맨 위 빈 선택지 문구. 빈 선택지를 고르면 값은 null */
  placeholder?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  size?: FieldSize;
};

/** 라벨·선택 상자·에러·안내 문구를 한 번에 그리는 공용 필드 (FE 가이드 3.3.1) */
export const SelectField = <T extends FieldValues>({
  control,
  name,
  label,
  hideLabel,
  description,
  required,
  disabled,
  ...selectProps
}: SelectFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const id = useId();
  const error = fieldState.error?.message;
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-8">
      <FieldLabel htmlFor={id} label={label} required={required} hidden={hideLabel} />
      <Select
        {...selectProps}
        id={id}
        name={field.name}
        ref={field.ref}
        value={field.value ?? ''}
        // 스키마의 "고르지 않음"은 null(예: 문의 courseId)이라 빈 선택지를 null로 바꾼다
        onChange={(value) => field.onChange(value === '' ? null : value)}
        onBlur={field.onBlur}
        disabled={field.disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
      />
      <FieldError id={`${id}-error`} message={error} />
      <FieldDescription id={`${id}-description`} text={description} />
    </div>
  );
};
