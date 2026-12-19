import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { fieldControlClass, type FieldSize } from '../lib/field-control-class';
import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { FieldLabel } from './field-label';

export type TextFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** 입력 아래에 항상 보이는 안내 문구 */
  description?: string;
  /** 라벨 옆 "(필수)" 표시 */
  required?: boolean;
  type?: 'text' | 'email' | 'password' | 'tel';
  placeholder?: string;
  maxLength?: number;
  /** 라벨 줄 오른쪽에 "n/maxLength"를 보여 준다(ADM-13). maxLength와 함께 쓴다 */
  showCount?: boolean;
  autoComplete?: string;
  disabled?: boolean;
  size?: FieldSize;
};

/** 라벨·입력·에러·안내 문구를 한 번에 그리는 공용 필드 (FE 가이드 3.3.1). 검증은 폼 스키마가 한다 */
export const TextField = <T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  type = 'text',
  disabled,
  size,
  showCount,
  ...inputProps
}: TextFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const id = useId();
  const error = fieldState.error?.message;
  // 에러가 안내 문구와 같으면(비밀번호 규칙) 두 번 쓰지 않고 안내 문구를 빨갛게 바꾼다
  const showError = Boolean(error) && error !== description;
  const describedBy = [showError && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-end justify-between gap-8">
        <FieldLabel htmlFor={id} label={label} required={required} />
        {showCount && (
          <span className="shrink-0 text-13 leading-[18px] text-text-secondary tabular-nums">
            {String(field.value ?? '').length}/{inputProps.maxLength}
          </span>
        )}
      </div>
      <input
        id={id}
        type={type}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={fieldControlClass(size)}
        {...inputProps}
        {...field}
        value={field.value ?? ''}
      />
      <FieldError id={`${id}-error`} message={showError ? error : undefined} />
      <FieldDescription
        id={`${id}-description`}
        text={description}
        invalid={Boolean(error) && !showError}
      />
    </div>
  );
};
