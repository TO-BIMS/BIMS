import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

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

/** 제목·체크박스 칩 묶음·에러·안내 문구를 한 번에 그리는 공용 필드(수업 요일, 담당자 여러 명). 값은 string[] */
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

  const toggle = (value: string, checked: boolean) => {
    // 고른 순서가 아니라 선택지 순서로 저장한다(요일이 월~일 순서로 남게)
    const next = options
      .map((option) => option.value)
      .filter((optionValue) => (optionValue === value ? checked : selected.includes(optionValue)));
    field.onChange(next);
  };

  return (
    <fieldset
      disabled={field.disabled}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy || undefined}
      className="flex flex-col gap-6"
    >
      <FieldLegend label={label} required={required} />
      <div className="flex flex-wrap gap-8">
        {options.map((option, index) => (
          <label
            key={option.value}
            className="flex h-40 items-center gap-6 rounded-sm border-1 border-border-default bg-white px-12 text-14 font-bold text-text-primary has-checked:border-border-brand has-checked:bg-bg-brand has-disabled:text-base-400"
          >
            <input
              type="checkbox"
              name={field.name}
              value={option.value}
              ref={index === 0 ? field.ref : undefined}
              checked={selected.includes(option.value)}
              onChange={(event) => toggle(option.value, event.target.checked)}
              onBlur={field.onBlur}
              className="size-16 accent-action-primary"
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
