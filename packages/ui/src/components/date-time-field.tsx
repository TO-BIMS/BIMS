import { kstDateTimeToUtc, utcToKstDateTime } from '@repo/utils';
import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { fieldControlClass, type FieldSize } from '../lib/field-control-class';
import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { FieldLabel } from './field-label';

export type DateTimeFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  size?: FieldSize;
};

/**
 * 날짜와 시각을 한 칸에 고르는 공용 필드(브라우저 기본 datetime-local).
 * 화면은 KST로 보여 주고, 값은 IsoDateTime(UTC ISO 문자열), 비우면 null (2026-12-20 PM 결정, #223)
 */
export const DateTimeField = <T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  disabled,
  size,
}: DateTimeFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const id = useId();
  const error = fieldState.error?.message;
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-8">
      <FieldLabel htmlFor={id} label={label} required={required} />
      <input
        id={id}
        type="datetime-local"
        name={field.name}
        ref={field.ref}
        value={field.value ? utcToKstDateTime(field.value) : ''}
        onChange={(event) =>
          field.onChange(event.target.value ? kstDateTimeToUtc(event.target.value) : null)
        }
        onBlur={field.onBlur}
        disabled={field.disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={fieldControlClass(size)}
      />
      <FieldError id={`${id}-error`} message={error} />
      <FieldDescription id={`${id}-description`} text={description} />
    </div>
  );
};
