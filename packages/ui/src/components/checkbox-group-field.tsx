import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { toggleInOrder } from '../lib/toggle-in-order';
import { CheckboxInput } from './checkbox-input';
import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { FieldLegend } from './field-legend';
import type { SelectOption } from './select';

export type CheckboxGroupFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  options: readonly SelectOption[];
  description?: string;
  required?: boolean;
  disabled?: boolean;
};

/** 제목·체크박스 칩 묶음·에러·안내 문구를 한 번에 그리는 공용 필드(ADM-05 수업 요일 칩). 값은 string[] */
export const CheckboxGroupField = <T extends FieldValues>({
  control,
  name,
  label,
  options,
  description,
  required,
  disabled,
}: CheckboxGroupFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const id = useId();
  const error = fieldState.error?.message;
  const selected: string[] = field.value ?? [];
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  return (
    <fieldset
      disabled={field.disabled}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy || undefined}
      className="flex flex-col gap-8"
    >
      <FieldLegend label={label} required={required} />
      <div className="flex flex-wrap gap-8">
        {options.map((option, index) => (
          <label
            key={option.value}
            className="flex h-38 items-center gap-6 rounded-[8px] border-1 border-border-default bg-bg-surface px-10 text-14 font-bold text-text-primary has-checked:border-action-secondary has-checked:bg-bg-brand has-disabled:text-text-muted"
          >
            <CheckboxInput
              small
              name={field.name}
              value={option.value}
              ref={index === 0 ? field.ref : undefined}
              checked={selected.includes(option.value)}
              onChange={(event) =>
                field.onChange(toggleInOrder(options, selected, option.value, event.target.checked))
              }
              onBlur={field.onBlur}
            />
            {option.label}
          </label>
        ))}
      </div>
      <FieldError id={`${id}-error`} message={error} />
      <FieldDescription id={`${id}-description`} text={description} />
    </fieldset>
  );
};
