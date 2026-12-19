import { useEffect, useId, useRef, useState } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { cn } from '../lib/cn';
import { FieldError } from './field-error';
import { FieldLabel } from './field-label';
import { Icon } from './icon';

export type ImageFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** input accept 값(예: "image/jpeg,image/png,image/webp") */
  accept: string;
  /** 이미 저장된 이미지 주소. 새 파일을 고르지 않았을 때 미리보기로 보여 준다 */
  previewUrl?: string | null;
  /** 버튼 옆 규격 안내(예: "jpg · png · webp · gif · 5MB 이하") */
  description?: string;
  /** 미리보기 크기·모양(화면마다 다름. 예: 배너 "aspect-video w-full"). 기본 size-120 */
  previewClassName?: string;
  required?: boolean;
  disabled?: boolean;
};

/**
 * 이미지 하나를 고르고 미리 보는 공용 필드(프로필, 배너, 썸네일, 강사 사진). 값은 File, 비우면 null.
 * 업로드는 저장할 때 폼·훅이 한다(FE 가이드 3.6). 형식·크기 검증은 폼 스키마가 한다
 */
export const ImageField = <T extends FieldValues>({
  control,
  name,
  label,
  accept,
  previewUrl,
  description,
  previewClassName = 'size-120',
  required,
  disabled,
}: ImageFieldProps<T>) => {
  const { field, fieldState } = useController({ control, name, disabled });
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const id = useId();
  const error = fieldState.error?.message;
  const value: unknown = field.value;
  const file = value instanceof File ? value : null;
  const shownUrl = fileUrl ?? previewUrl;
  const describedBy = [error && `${id}-error`, description && `${id}-description`]
    .filter(Boolean)
    .join(' ');

  // 고른 파일의 미리보기 주소는 파일이 바뀌거나 화면을 떠날 때 해제한다
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setFileUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setFileUrl(null);
    };
  }, [file]);

  const clear = () => {
    field.onChange(null);
    if (inputRef.current) inputRef.current.value = '';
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
        onChange={(event) => field.onChange(event.target.files?.[0] ?? null)}
        onBlur={field.onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        // 키보드 포커스는 보이는 버튼이 받는다
        tabIndex={-1}
        className="sr-only"
      />
      {/* 미리보기가 넓으면(배너) 버튼 줄이 아래로 내려간다 */}
      <div className="flex flex-wrap items-center gap-16">
        <span
          className={cn(
            'flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-bg-page',
            previewClassName,
          )}
        >
          {shownUrl ? (
            // 고른 파일(blob 주소)도 그려야 해서 next/image가 아닌 img를 쓴다
            <img src={shownUrl} alt="선택한 이미지 미리보기" className="size-full object-cover" />
          ) : (
            <Icon type="image-placeholder-simple" className="size-32 text-text-muted" />
          )}
        </span>
        <div className="flex flex-wrap items-center gap-8">
          <button
            type="button"
            ref={field.ref}
            onClick={() => inputRef.current?.click()}
            disabled={field.disabled}
            aria-describedby={describedBy || undefined}
            className="h-40 rounded-[10px] border-1 border-border-brand px-16 text-14 font-bold text-text-link disabled:border-border-default disabled:text-text-muted"
          >
            {shownUrl ? '이미지 변경' : '이미지 선택'}
          </button>
          {file && (
            <button
              type="button"
              onClick={clear}
              disabled={field.disabled}
              aria-label="선택한 이미지 삭제"
              className="h-40 rounded-[10px] border-1 border-border-default px-16 text-14 font-bold text-status-error-fg"
            >
              삭제
            </button>
          )}
          {description && (
            <span id={`${id}-description`} className="text-13 text-text-secondary">
              {description}
            </span>
          )}
        </div>
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
};
