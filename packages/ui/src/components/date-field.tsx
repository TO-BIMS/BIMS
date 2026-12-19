import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import type { FieldSize } from '../lib/field-control-class';
import { DateInput } from './date-input';
import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { FieldLabel } from './field-label';

export type DateFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  description?: string;
  required?: boolean;
  /** 'YYYY-MM-DD'. 화면 안내용이고 판단은 서버가 한다 */
  min?: string;
  max?: string;
  disabled?: boolean;
  size?: FieldSize;
};

/** 라벨·날짜 입력·에러·안내 문구를 한 번에 그리는 공용 필드. 값은 'YYYY-MM-DD'(00번 IsoDate) */
export const DateField = <T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  ...inputProps
}: DateFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const id = useId();
  const error = fieldState.error?.message;
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-8">
      <FieldLabel htmlFor={id} label={label} required={required} />
      <DateInput
        {...inputProps}
        {...field}
        id={id}
        value={field.value ?? ''}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
      />
      <FieldError id={`${id}-error`} message={error} />
      <FieldDescription id={`${id}-description`} text={description} />
    </div>
  );
};
