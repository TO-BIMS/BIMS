import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { fieldControlClass, type FieldSize } from '../lib/field-control-class';
import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { FieldLabel } from './field-label';

export type TimeFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  size?: FieldSize;
};

/** 라벨·시간 입력·에러·안내 문구를 한 번에 그리는 공용 필드. 값은 'HH:mm'(00번 HHmm) */
export const TimeField = <T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  size,
}: TimeFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const id = useId();
  const error = fieldState.error?.message;
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-6">
      <FieldLabel htmlFor={id} label={label} required={required} />
      <input
        id={id}
        type="time"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={fieldControlClass(size)}
        {...field}
        value={field.value ?? ''}
      />
      <FieldError id={`${id}-error`} message={error} />
      <FieldDescription id={`${id}-description`} text={description} />
    </div>
  );
};
