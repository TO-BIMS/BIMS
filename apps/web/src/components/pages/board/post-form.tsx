'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { RichTextEditor } from '@repo/ui';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { useUnsavedChanges } from '@/hooks/form';
import {
  BOARD_IMAGE_ACCEPT,
  BOARD_IMAGE_COUNT_MESSAGE,
  BOARD_IMAGE_EXTERNAL_MESSAGE,
  BOARD_IMAGE_MAX,
  MEMBER_IMAGE_MAX_MB,
  MOCK_IMAGE_MAX_CHARS,
  POST_TITLE_MAX,
} from '@/lib/constants';
import { postFormSchema, type PostFormValues } from '@/lib/schema/board';
import {
  compressImage,
  ImageTooLargeError,
  isBoardImageSrc,
  validateBoardImage,
} from '@/lib/utils/image';

// SPEC: 10 명세는 굵게·기울임·목록·링크·이미지만 열지만, 사용자 결정(2026-12-10)으로
// HTML style로 저장되는 글꼴·글자 크기·글자 색·배경색·정렬을 추가했다(취소선 등 태그 서식은 제외).
const BOARD_EDITOR_FEATURES = {
  bold: true,
  italic: true,
  fontFamily: true,
  fontSize: true,
  color: true,
  backgroundColor: true,
  align: true,
  list: true,
  link: true,
  image: true,
};

type PostFormProps = {
  defaultValues?: PostFormValues;
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage?: string;
  onSubmit: (values: PostFormValues) => void;
  onCancel: () => void;
};

/** 작성·수정 공용 폼 (제목 + Tiptap 본문, 이미지는 본문 안에 최대 5장) */
export const PostForm = ({
  defaultValues = { title: '', contentHtml: '' },
  submitLabel,
  isSubmitting,
  errorMessage,
  onSubmit,
  onCancel,
}: PostFormProps) => {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues,
  });
  // 바꾼 내용이 있으면 링크 이동·새로고침·취소 전에 확인한다
  const confirmLeave = useUnsavedChanges(isDirty);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  const handlePickImage = async (file: File) => {
    setImageError(null);
    const invalidMessage = validateBoardImage(file);
    if (invalidMessage) {
      setImageError(invalidMessage);
      return null;
    }

    setIsProcessingImage(true);
    try {
      return await compressImage(file, MOCK_IMAGE_MAX_CHARS);
    } catch (error) {
      setImageError(
        error instanceof ImageTooLargeError
          ? '이미지 용량을 줄이지 못했습니다. 더 작은 이미지를 골라 주세요.'
          : '이미지를 읽지 못했습니다.',
      );
      return null;
    } finally {
      setIsProcessingImage(false);
    }
  };

  const contentError = imageError ?? errors.contentHtml?.message;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-20">
      <div className="flex flex-col gap-6">
        <label htmlFor="post-title" className="text-14 leading-[20px] font-medium">
          제목 <span className="font-normal text-neutral-500">(필수)</span>
        </label>
        <input
          id="post-title"
          type="text"
          maxLength={POST_TITLE_MAX}
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={errors.title ? 'post-title-error' : undefined}
          className="rounded-md border-1 border-neutral-300 px-12 py-10 text-16 focus:border-neutral-900 focus:outline-none"
          {...register('title')}
        />
        {errors.title && (
          <p id="post-title-error" className="text-14 leading-[20px] text-red-600">
            {errors.title.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-6">
        <span className="text-14 leading-[20px] font-medium">
          본문{' '}
          <span className="font-normal text-neutral-500">
            (필수) · 이미지 최대 {BOARD_IMAGE_MAX}장, 장당 {MEMBER_IMAGE_MAX_MB}MB · jpg, png, webp,
            gif
          </span>
        </span>
        <Controller
          control={control}
          name="contentHtml"
          render={({ field }) => (
            <RichTextEditor
              value={field.value}
              onChange={field.onChange}
              features={BOARD_EDITOR_FEATURES}
              ariaLabel="본문"
              ariaInvalid={Boolean(contentError)}
              ariaDescribedBy={contentError ? 'post-content-error' : undefined}
              maxImages={BOARD_IMAGE_MAX}
              imageAccept={BOARD_IMAGE_ACCEPT}
              onPickImage={handlePickImage}
              onImageLimit={() => setImageError(BOARD_IMAGE_COUNT_MESSAGE)}
              isImageSrcAllowed={isBoardImageSrc}
              onImageRejected={() => setImageError(BOARD_IMAGE_EXTERNAL_MESSAGE)}
            />
          )}
        />
        {contentError && (
          <p id="post-content-error" role="alert" className="text-14 leading-[20px] text-red-600">
            {contentError}
          </p>
        )}
      </div>

      {errorMessage && (
        <p role="alert" className="text-14 leading-[20px] text-red-600">
          {errorMessage}
        </p>
      )}

      <div className="flex justify-end gap-8">
        <button
          type="button"
          onClick={() => {
            if (confirmLeave()) onCancel();
          }}
          className="min-h-44 rounded-md border-1 border-neutral-300 px-20 py-10 text-15 leading-[22px] hover:bg-neutral-50"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={isSubmitting || isProcessingImage}
          className="min-h-44 rounded-md bg-neutral-900 px-20 py-10 text-15 leading-[22px] font-medium text-white hover:bg-neutral-700 disabled:opacity-50"
        >
          {isSubmitting ? '저장 중…' : isProcessingImage ? '이미지 처리 중…' : submitLabel}
        </button>
      </div>
    </form>
  );
};
