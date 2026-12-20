import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { toggleInOrder } from '../lib/toggle-in-order';
import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { FieldLegend } from './field-legend';
import type { SelectOption } from './select';

export type DayToggleGroupFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** disabled인 선택지는 고를 수 없다(예: 수업 없는 토·일) */
  options: readonly (SelectOption & { disabled?: boolean })[];
  description?: string;
  required?: boolean;
  disabled?: boolean;
};

/** 40×40 요일 버튼 묶음 공용 필드(ADM-06 반복 요일). 값은 선택지 순서의 string[] */
export const DayToggleGroupField = <T extends FieldValues>({
  control,
  name,
  label,
  options,
  description,
  required,
  disabled,
}: DayToggleGroupFieldProps<T>) => {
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
            className="flex size-40 cursor-pointer items-center justify-center rounded-[10px] border-1 border-border-default bg-bg-surface text-14 font-bold text-text-primary has-checked:border-action-primary has-checked:bg-action-primary has-checked:text-text-inverse has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-action-primary has-disabled:cursor-not-allowed has-disabled:bg-bg-subtle has-disabled:text-text-muted"
          >
            <input
              type="checkbox"
              name={field.name}
              value={option.value}
              ref={index === 0 ? field.ref : undefined}
              checked={selected.includes(option.value)}
              disabled={option.disabled}
              onChange={(event) =>
                field.onChange(toggleInOrder(options, selected, option.value, event.target.checked))
              }
              onBlur={field.onBlur}
              className="sr-only"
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
