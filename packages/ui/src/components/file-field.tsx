import { useId, useRef, useState, type DragEvent } from 'react';
import {
  useController,
  type Control,
  type FieldError as FieldErrorValue,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';

import { cn } from '../lib/cn';
import { buttonVariants } from './button';
import { FieldError } from './field-error';
import { FieldLabel } from './field-label';
import { Icon } from './icon';

export type FileFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** input accept 값(예: ".pdf,.docx") */
  accept: string;
  /** 끌어다 놓기 영역 안의 형식·개수·크기 안내(예: "pdf, docx · 1개 · 최대 10MB") */
  description?: string;
  /** 첨부하기 전에 하는 검사. 오류 문구를 돌려주면 첨부하지 않고 바로 보여 준다 */
  checkFile?: (file: File) => Promise<string | null>;
  required?: boolean;
  disabled?: boolean;
};

/**
 * 파일 하나를 끌어다 놓거나 고르는 공용 필드(WEB-03 포트폴리오). 값은 File, 비우면 null.
 * 업로드는 제출할 때 폼·훅이 한다(FE 가이드 3.6). 형식·크기 검증은 폼 스키마와 checkFile이 한다
 */
export const FileField = <T extends FieldValues>({
  control,
  name,
  label,
  accept,
  description,
  checkFile,
  required,
  disabled,
}: FileFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState<{ message: string; fieldError?: FieldErrorValue }>();
  const id = useId();
  // 거절한 뒤에 새로 생긴 폼 오류(제출, 업로드 실패)가 있으면 그 오류를 보여 준다
  const isRejectedLatest = rejected && rejected.fieldError === fieldState.error;
  const error = isRejectedLatest ? rejected.message : fieldState.error?.message;
  const value: unknown = field.value;
  const file = value instanceof File ? value : null;
  const describedBy = [error && `${id}-error`, !file && description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  const clear = () => {
    setRejected(undefined);
    field.onChange(null);
  };

  const selectFile = async (selected?: File) => {
    // 같은 파일을 다시 골라도 change가 나게 비운다
    if (inputRef.current) inputRef.current.value = '';
    if (!selected) return;
    const message = checkFile && (await checkFile(selected));
    if (message) {
      setRejected({ message, fieldError: fieldState.error });
      return;
    }
    setRejected(undefined);
    field.onChange(selected);
  };

  const handleDragOver = (event: DragEvent) => {
    event.preventDefault();
    if (!field.disabled) setDragging(true);
  };

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    if (field.disabled) return;
    // 여러 개를 놓아도 첫 파일만 받는다(1개)
    void selectFile(event.dataTransfer.files[0]);
  };

  return (
    <div className="flex flex-col gap-8">
      <FieldLabel htmlFor={id} label={label} required={required} />
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        name={field.name}
        disabled={field.disabled}
        onChange={(event) => void selectFile(event.target.files?.[0])}
        onBlur={field.onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        // 키보드 포커스는 보이는 버튼이 받는다
        tabIndex={-1}
        className="sr-only"
      />
      {file ? (
        <div className="flex items-center gap-12 rounded-[12px] border-1 border-border-default bg-bg-surface px-18 py-16">
          <span className="flex size-40 shrink-0 items-center justify-center rounded-[10px] bg-bg-brand">
            <Icon type="document" className="size-20 text-text-link" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="truncate text-15 font-bold text-text-primary">{file.name}</span>
            {/* 업로드는 제출할 때 하므로 "업로드 완료" 없이 용량만 보여 준다(2026-12-20 PM 결정) */}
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
        <div
          onDragOver={handleDragOver}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'flex items-center gap-12 rounded-[12px] border-[1.5px] border-dashed bg-bg-subtle px-18 py-16',
            dragging ? 'border-action-primary' : 'border-border-strong',
            error && 'border-status-error-fg',
          )}
        >
          <span className="flex size-40 shrink-0 items-center justify-center rounded-[10px] bg-bg-brand">
            <Icon type="upload" className="size-20 text-text-link" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="text-15 font-bold text-text-primary">
              파일을 끌어다 놓거나 선택하세요
            </span>
            {description && (
              <span id={`${id}-description`} className="text-13 text-text-secondary">
                {description}
              </span>
            )}
          </span>
          <button
            type="button"
            ref={field.ref}
            onClick={() => inputRef.current?.click()}
            disabled={field.disabled}
            aria-describedby={describedBy || undefined}
            className={buttonVariants({ variant: 'secondary', className: 'shrink-0' })}
          >
            파일 선택
          </button>
        </div>
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
};
