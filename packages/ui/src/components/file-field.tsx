import { useId, useRef } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { FieldDescription } from './field-description';
import { FieldError } from './field-error';
import { FieldLabel } from './field-label';
import { Icon } from './icon';

export type FileFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** input accept 값(예: ".pdf,.docx") */
  accept: string;
  /** 허용 형식·크기 안내(예: "pdf · docx, 10MB 이하") */
  description?: string;
  required?: boolean;
  disabled?: boolean;
};

/**
 * 파일 하나를 고르는 공용 필드(수강신청 포트폴리오). 값은 File, 비우면 null.
 * 업로드는 저장할 때 폼·훅이 한다(FE 가이드 3.6). 형식·크기 검증은 폼 스키마가 한다
 */
export const FileField = <T extends FieldValues>({
  control,
  name,
  label,
  accept,
  description,
  required,
  disabled,
}: FileFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const error = fieldState.error?.message;
  const value: unknown = field.value;
  const file = value instanceof File ? value : null;
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  const clear = () => {
    field.onChange(null);
    // 같은 파일을 다시 골라도 change가 나게 비운다
    if (inputRef.current) inputRef.current.value = '';
  };

  // 문구 확정 전(기획 세션 답 대기, #220): "파일 선택", "삭제", "선택한 파일 삭제"
  return (
    <div className="flex flex-col gap-6">
      <FieldLabel htmlFor={id} label={label} required={required} />
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        name={field.name}
        disabled={field.disabled}
        onChange={(event) => field.onChange(event.target.files?.[0] ?? null)}
        onBlur={field.onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        // 키보드 포커스는 보이는 버튼이 받는다
        tabIndex={-1}
        className="sr-only"
      />
      {file ? (
        <div className="flex items-center gap-12 rounded-[10px] border-1 border-border-default bg-white p-18">
          <span className="flex size-40 shrink-0 items-center justify-center rounded-sm bg-bg-brand">
            <Icon type="document" className="size-20 text-action-primary" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-15 font-bold text-text-primary">{file.name}</span>
            <span className="text-13 text-text-secondary">
              {(file.size / 1024 / 1024).toFixed(1)}MB
            </span>
          </span>
          <button
            type="button"
            ref={field.ref}
            onClick={clear}
            disabled={field.disabled}
            aria-label="선택한 파일 삭제"
            className="shrink-0 text-14 font-bold text-text-link"
          >
            삭제
          </button>
        </div>
      ) : (
        <button
          type="button"
          ref={field.ref}
          onClick={() => inputRef.current?.click()}
          disabled={field.disabled}
          aria-describedby={describedBy || undefined}
          className="h-40 self-start rounded-[10px] border-1 border-border-brand px-16 text-14 font-bold text-text-link disabled:border-border-default disabled:text-base-400"
        >
          파일 선택
        </button>
      )}
      <FieldError id={`${id}-error`} message={error} />
      <FieldDescription id={`${id}-description`} text={description} />
    </div>
  );
};
