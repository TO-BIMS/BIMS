import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { fieldControlClass, type FieldSize } from '../lib/field-control-class';
import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { FieldLabel } from './field-label';

export type NumberFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  description?: string;
  required?: boolean;
  /** 화면 안내용 범위. 판단은 폼 스키마·서버가 한다 */
  min?: number;
  max?: number;
  placeholder?: string;
  /** 입력 오른쪽 글(예: "% 미만이면 위험 신호") */
  suffix?: string;
  disabled?: boolean;
  size?: FieldSize;
};

/** 라벨·숫자 입력·에러·안내 문구를 한 번에 그리는 공용 필드. 값은 number, 비우면 null */
export const NumberField = <T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  suffix,
  disabled,
  size,
  ...inputProps
}: NumberFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const id = useId();
  const error = fieldState.error?.message;
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-8">
      <FieldLabel htmlFor={id} label={label} required={required} />
      <div className="flex items-center gap-10">
        <input
          id={id}
          type="number"
          inputMode="numeric"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={fieldControlClass(size)}
          {...inputProps}
          {...field}
          value={field.value ?? ''}
          onChange={(event) =>
            // undefined를 주면 RHF가 기본값을 다시 보여 줘 칸을 비울 수 없다
            field.onChange(event.target.value === '' ? null : event.target.valueAsNumber)
          }
        />
        {suffix && <span className="shrink-0 text-15 text-text-body">{suffix}</span>}
      </div>
      <FieldError id={`${id}-error`} message={error} />
      <FieldDescription id={`${id}-description`} text={description} />
    </div>
  );
};
