import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { cn } from '../lib/cn';
import { fieldControlClass, type FieldSize } from '../lib/field-control-class';
import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { FieldLabel } from './field-label';

export type DateRangeFieldProps<T extends FieldValues> = {
  control: Control<T>;
  /** 시작일 필드 이름. 값은 'YYYY-MM-DD'(00번 IsoDate) */
  startName: FieldPath<T>;
  /** 종료일 필드 이름. 값은 'YYYY-MM-DD'(00번 IsoDate) */
  endName: FieldPath<T>;
  label: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  size?: FieldSize;
};

/** 시작일 ~ 종료일을 한 칸에 고르는 공용 필드(기수 기간, 모집 기간). 앞뒤 순서 검증은 폼 스키마가 한다 */
export const DateRangeField = <T extends FieldValues>({
  control,
  startName,
  endName,
  label,
  description,
  required,
  disabled,
  size,
}: DateRangeFieldProps<T>) => {
  const start = useController({ control, name: startName, disabled });
  const end = useController({ control, name: endName, disabled });
  const id = useId();
  const error = start.fieldState.error?.message ?? end.fieldState.error?.message;
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');
  // 칸 테두리는 감싼 div가 그리고, 안쪽 날짜 입력은 테두리 없이 둔다
  const inputClass =
    'min-w-0 flex-1 bg-transparent focus:outline-none disabled:text-base-400 aria-invalid:text-status-error-fg';

  return (
    <div className="flex flex-col gap-8">
      <FieldLabel htmlFor={id} label={label} required={required} />
      <div
        aria-invalid={error ? true : undefined}
        className={cn(
          fieldControlClass(size),
          'flex items-center gap-8 focus-within:border-brand-periwinkle-600',
          start.field.disabled && 'bg-base-50 text-base-400',
        )}
      >
        <input
          id={id}
          type="date"
          {...start.field}
          value={start.field.value ?? ''}
          aria-invalid={start.fieldState.error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={inputClass}
        />
        <span aria-hidden="true">~</span>
        <input
          type="date"
          {...end.field}
          value={end.field.value ?? ''}
          aria-label={`${label} 종료일`}
          aria-invalid={end.fieldState.error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={inputClass}
        />
      </div>
      <FieldError id={`${id}-error`} message={error} />
      <FieldDescription id={`${id}-description`} text={description} />
    </div>
  );
};
