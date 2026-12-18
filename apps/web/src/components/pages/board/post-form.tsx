'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { RichTextEditor } from '@repo/ui';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { useUnsavedChanges } from '@/hooks/form';
import { useUploadBoardImage } from '@/hooks/uploads';
import {
  BOARD_IMAGE_ACCEPT,
  BOARD_IMAGE_COUNT_MESSAGE,
  BOARD_IMAGE_EXTERNAL_MESSAGE,
  BOARD_IMAGE_MAX,
  BOARD_IMAGE_TEXT_FULL_MESSAGE,
  MEMBER_IMAGE_MAX_MB,
  POST_CONTENT_TEXT_MAX,
  POST_TITLE_MAX,
} from '@/lib/constants';
import { postFormSchema, type CreatePostRequest, type PostFormValues } from '@/lib/schema/board';
import { collectImageKeys, isBoardImageSrc, validateBoardImage } from '@/lib/utils/image';

import { FieldError } from './field-error';

// SPEC: 10 게시판 에디터는 굵게·기울임·목록·링크·이미지와 글꼴·글자 크기·글자 색·배경색·정렬을 연다(2026-12-13 확정).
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
  /** 수정할 때 기존 글의 imageKeys. 본문에 남은 것만 다시 보낸다 */
  initialImageKeys?: string[];
  submitLabel: string;
  isSubmitting: boolean;
  errorMessage?: string;
  onSubmit: (request: CreatePostRequest) => void;
  onCancel: () => void;
};

/** 작성·수정 공용 폼 (제목 + Tiptap 본문, 이미지는 본문 안에 최대 5장, R2 presigned 업로드) */
export const PostForm = ({
  defaultValues = { title: '', contentHtml: '' },
  initialImageKeys = [],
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
    mode: 'onBlur',
    defaultValues,
  });
  // 바꾼 내용이 있으면 링크 이동·새로고침·취소 전에 확인한다
  const confirmLeave = useUnsavedChanges(isDirty);
  const [imageError, setImageError] = useState<string | null>(null);
  const uploadImage = useUploadBoardImage();
  // 이번에 올린 이미지 키 (저장할 때 본문에 남은 것만 imageKeys로 보낸다)
  const uploadedKeys = useRef<string[]>([]);

  const handlePickImage = async (file: File) => {
    setImageError(null);
    const invalidMessage = validateBoardImage(file);
    if (invalidMessage) {
      setImageError(invalidMessage);
      return null;
    }

    try {
      const { key, publicUrl } = await uploadImage.mutateAsync(file);
      uploadedKeys.current.push(key);
      return publicUrl;
    } catch {
      setImageError('이미지를 올리지 못했습니다. 다시 시도해 주세요.');
      return null;
    }
  };

  const contentError = imageError ?? errors.contentHtml?.message;
  // 에디터가 센 글자 수(이미지·줄바꿈도 1자). 입력이 막히는 지점과 같게 보이도록 에디터 값을 쓴다
  const [contentLength, setContentLength] = useState(0);
  const isContentTooLong = contentLength > POST_CONTENT_TEXT_MAX;

  let submitText = submitLabel;
  if (isSubmitting) submitText = '저장 중…';
  else if (uploadImage.isPending) submitText = '이미지 올리는 중…';

  return (
    <form
      onSubmit={handleSubmit((values) =>
        onSubmit({
          ...values,
          imageKeys: collectImageKeys(values.contentHtml, [
            ...initialImageKeys,
            ...uploadedKeys.current,
          ]),
        }),
      )}
      noValidate
      className="flex flex-col gap-20 rounded-[20px] border-1 border-border-default bg-white p-20 md:p-40"
    >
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
          className="rounded-md border-1 border-neutral-300 px-12 py-10 text-16 focus:border-neutral-900 focus:outline-none aria-invalid:border-status-error-fg"
          {...register('title')}
        />
        <FieldError id="post-title-error" message={errors.title?.message} />
      </div>

      <div className="flex flex-col gap-6">
        <span className="text-14 leading-[20px] font-medium">
          본문 <span className="font-normal text-neutral-500">(필수)</span>
        </span>
        <Controller
          control={control}
          name="contentHtml"
          render={({ field }) => (
            <RichTextEditor
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              features={BOARD_EDITOR_FEATURES}
              ariaLabel="본문"
              ariaInvalid={Boolean(contentError)}
              ariaDescribedBy={contentError ? 'post-content-error' : undefined}
              maxLength={POST_CONTENT_TEXT_MAX}
              onCharacterCount={setContentLength}
              onTextLimit={() => setImageError(BOARD_IMAGE_TEXT_FULL_MESSAGE)}
              maxImages={BOARD_IMAGE_MAX}
              imageAccept={BOARD_IMAGE_ACCEPT}
              onPickImage={handlePickImage}
              onImageLimit={() => setImageError(BOARD_IMAGE_COUNT_MESSAGE)}
              isImageSrcAllowed={isBoardImageSrc}
              onImageRejected={() => setImageError(BOARD_IMAGE_EXTERNAL_MESSAGE)}
            />
          )}
        />
        {/* WEB-09: 에디터 아래에 항상 보이고, 이미지 오류는 이 문구 아래에 뜬다. 글자 수는 Figma 오류 화면 */}
        <div className="flex items-start justify-between gap-12">
          <p className="text-13 leading-[18px] text-text-secondary">
            이미지는 jpg·png·webp·gif, 장당 {MEMBER_IMAGE_MAX_MB}MB, 글당 {BOARD_IMAGE_MAX}장까지
            올릴 수 있어요
          </p>
          <span
            className={`shrink-0 text-13 leading-[18px] tabular-nums ${isContentTooLong ? 'text-status-error-fg' : 'text-base-400'}`}
          >
            {contentLength.toLocaleString('ko-KR')} /{' '}
            {POST_CONTENT_TEXT_MAX.toLocaleString('ko-KR')}
          </span>
        </div>
        <FieldError id="post-content-error" message={contentError} />
      </div>

      <FieldError message={errorMessage} />

      <div className="flex justify-end gap-8 border-t-1 border-border-divider pt-20">
        <button
          type="button"
          onClick={() => {
            if (confirmLeave()) onCancel();
          }}
          className="min-h-44 rounded-[10px] border-1 border-border-default bg-white px-20 py-10 text-15 leading-[22px] font-bold text-text-primary hover:bg-bg-subtle"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={isSubmitting || uploadImage.isPending}
          className="min-h-44 rounded-[10px] bg-action-primary px-20 py-10 text-15 leading-[22px] font-bold text-white hover:bg-action-primary-hover disabled:opacity-50"
        >
          {submitText}
        </button>
      </div>
    </form>
  );
};
