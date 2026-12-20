import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { FieldLegend } from './field-legend';
import type { SelectOption } from './select';

export type RadioGroupFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  options: readonly SelectOption[];
  description?: string;
  required?: boolean;
  disabled?: boolean;
};

/** 제목·라디오 묶음·에러·안내 문구를 한 번에 그리는 공용 필드(역할, 반복 여부 등). 값은 고른 option.value */
export const RadioGroupField = <T extends FieldValues>({
  control,
  name,
  label,
  options,
  description,
  required,
  disabled,
}: RadioGroupFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const id = useId();
  const error = fieldState.error?.message;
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
      <div className="flex flex-wrap gap-x-24 gap-y-8">
        {options.map((option, index) => (
          <label
            key={option.value}
            className="flex items-center gap-8 text-15 text-text-primary has-checked:font-bold has-disabled:text-text-muted"
          >
            <input
              type="radio"
              name={field.name}
              value={option.value}
              // 에러가 나면 RHF가 첫 선택지로 포커스를 옮긴다
              ref={index === 0 ? field.ref : undefined}
              checked={field.value === option.value}
              onChange={() => field.onChange(option.value)}
              onBlur={field.onBlur}
              // 시안 Radio: 원 20, 기본 선 1.5 border-strong, 선택하면 선 6 periwinkle-500
              className="size-20 shrink-0 appearance-none rounded-full border-[1.5px] border-border-strong bg-bg-surface checked:border-6 checked:border-action-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-primary disabled:bg-bg-subtle"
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
