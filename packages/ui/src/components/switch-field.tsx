import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { FieldLabel } from './field-label';
import { Switch } from './switch';

export type SwitchFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  description?: string;
  disabled?: boolean;
};

/** 라벨·스위치·에러·안내 문구를 한 번에 그리는 공용 필드(공개 여부, 활성 등). 값은 boolean */
export const SwitchField = <T extends FieldValues>({
  control,
  name,
  label,
  description,
  disabled,
}: SwitchFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const id = useId();
  const error = fieldState.error?.message;
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-12">
        <FieldLabel htmlFor={id} label={label} />
        <Switch
          id={id}
          ref={field.ref}
          checked={Boolean(field.value)}
          onChange={field.onChange}
          onBlur={field.onBlur}
          disabled={field.disabled}
          aria-describedby={describedBy || undefined}
        />
      </div>
      <FieldError id={`${id}-error`} message={error} />
      <FieldDescription id={`${id}-description`} text={description} />
    </div>
  );
};
