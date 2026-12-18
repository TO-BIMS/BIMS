import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

type TextFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** 입력 아래에 항상 보이는 안내 문구 */
  description?: string;
  /** 라벨 옆 "(필수)" 표시 */
  required?: boolean;
  type?: 'text' | 'email' | 'password';
  placeholder?: string;
  maxLength?: number;
  autoComplete?: string;
};

/** 라벨·입력·에러·안내 문구를 한 번에 그리는 공용 필드 (FE 가이드 3.3.1). 검증은 폼 스키마가 한다 */
export const TextField = <T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
  type = 'text',
  ...inputProps
}: TextFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name });
  const id = useId();
  const error = fieldState.error?.message;
  // 에러가 안내 문구와 같으면(비밀번호 규칙) 두 번 쓰지 않고 안내 문구를 빨갛게 바꾼다
  const showError = Boolean(error) && error !== description;
  const describedBy = [showError && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-6">
      <label htmlFor={id} className="text-14 leading-[20px] font-bold text-text-primary">
        {label}
        {required && <span className="ml-4 text-12 font-normal text-text-link">(필수)</span>}
      </label>
      <input
        id={id}
        type={type}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className="h-48 rounded-[10px] border-1 border-border-default bg-white px-16 text-16 text-text-primary placeholder:text-base-400 focus:border-brand-periwinkle-600 focus:outline-none aria-invalid:border-red-600 sm:text-15"
        {...inputProps}
        {...field}
        value={field.value ?? ''}
      />
      {showError && (
        <p id={`${id}-error`} className="text-13 leading-[18px] font-bold text-red-600">
          {error}
        </p>
      )}
      {description && (
        <p
          id={`${id}-description`}
          className={`text-13 leading-[18px] ${error && !showError ? 'font-bold text-red-600' : 'text-text-secondary'}`}
        >
          {description}
        </p>
      )}
    </div>
  );
};
