import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { FieldError } from './field-error';

type TextareaFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** 라벨을 화면에서 숨긴다(스크린리더에는 읽힘). 댓글처럼 자리가 뻔한 입력에 쓴다 */
  hideLabel?: boolean;
  required?: boolean;
  /** 글자 수 "n/최대"를 보여 주고 그 이상 입력하지 못하게 한다 */
  maxLength: number;
  placeholder?: string;
  autoFocus?: boolean;
  /** 라벨 옆 "(필수)" 표시 */
  required?: boolean;
};

/** 라벨·textarea·에러·글자 수를 한 번에 그리는 공용 필드 (FE 가이드 3.3.1). 검증은 폼 스키마가 한다 */
export const TextareaField = <T extends FieldValues>({
  control,
  name,
  label,
  hideLabel,
  required,
  maxLength,
  ...textareaProps
}: TextareaFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name });
  const id = useId();
  const error = fieldState.error?.message;
  const value: string = field.value ?? '';

  return (
    <div className="flex flex-col gap-6">
      <label
        htmlFor={id}
        className={hideLabel ? 'sr-only' : 'text-14 leading-[20px] font-bold text-text-primary'}
      >
        {label}
        {required && <span className="ml-4 text-12 font-normal text-text-link">(필수)</span>}
      </label>
      <textarea
        id={id}
        rows={3}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="min-h-96 resize-y rounded-[10px] border-1 border-border-default px-16 py-16 text-16 leading-[22px] text-text-primary placeholder:text-base-400 focus:border-brand-periwinkle-600 focus:outline-none aria-invalid:border-status-error-fg sm:text-15"
        {...textareaProps}
        {...field}
        value={value}
      />
      <div className="flex items-start justify-between gap-8">
        <FieldError id={`${id}-error`} message={error} />
        {/* 오류 문구가 없어도 글자 수는 오른쪽에 둔다 */}
        <span className="ml-auto shrink-0 text-12 leading-[16px] text-base-400 tabular-nums">
          {value.length}/{maxLength}
        </span>
      </div>
    </div>
  );
};
