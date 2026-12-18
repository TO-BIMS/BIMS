import { useId, type ReactNode } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

type CheckboxFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** 라벨 아래 내용(동의 요약, 자세히 보기 링크 등) */
  description?: ReactNode;
  /** 라벨 옆 "(필수)" 표시 */
  required?: boolean;
};

/** 체크박스 공용 필드 (FE 가이드 3.3.1). 동의·로그인 유지에 쓴다 */
export const CheckboxField = <T extends FieldValues>({
  control,
  name,
  label,
  description,
  required,
}: CheckboxFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name });
  const id = useId();
  const error = fieldState.error?.message;
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-10">
        <input
          id={id}
          type="checkbox"
          name={field.name}
          ref={field.ref}
          checked={Boolean(field.value)}
          onChange={(event) => field.onChange(event.target.checked)}
          onBlur={field.onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className="mt-2 size-18 shrink-0 accent-action-primary"
        />
        <div className="flex flex-col gap-4">
          <label htmlFor={id} className="text-14 leading-[20px] font-bold text-text-primary">
            {label}
            {required && <span className="ml-4 text-12 font-normal text-text-link">(필수)</span>}
          </label>
          {description && (
            <div id={`${id}-description`} className="text-13 leading-[18px] text-text-secondary">
              {description}
            </div>
          )}
        </div>
      </div>
      {error && (
        <p id={`${id}-error`} className="text-13 leading-[18px] font-bold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};
