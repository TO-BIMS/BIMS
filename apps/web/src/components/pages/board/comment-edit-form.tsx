'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import { COMMENT_CONTENT_MAX } from '@/lib/constants';
import { commentFormSchema, type CommentFormValues } from '@/lib/schema/board';

import { FieldError } from './field-error';

type CommentEditFormProps = {
  commentId: string;
  defaultContent: string;
  isSaving: boolean;
  isError: boolean;
  onSave: (content: string) => void;
  onCancel: () => void;
};

/** 내 댓글 수정 입력창. 저장·취소 뒤에는 부모(CommentItem)가 보기 모드로 되돌린다 */
export const CommentEditForm = ({
  commentId,
  defaultContent,
  isSaving,
  isError,
  onSave,
  onCancel,
}: CommentEditFormProps) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CommentFormValues>({
    resolver: zodResolver(commentFormSchema),
    mode: 'onBlur',
    defaultValues: { content: defaultContent },
  });

  const content = useWatch({ control, name: 'content' });

  const fieldId = `comment-edit-${commentId}`;

  return (
    <form
      onSubmit={handleSubmit((values) => onSave(values.content))}
      noValidate
      className="mt-8 flex flex-col gap-8"
    >
      <label htmlFor={fieldId} className="sr-only">
        댓글 수정
      </label>
      <textarea
        id={fieldId}
        rows={3}
        maxLength={COMMENT_CONTENT_MAX}
        // 수정 버튼을 누른 직후 바로 입력하도록
        autoFocus
        aria-invalid={errors.content ? true : undefined}
        className="resize-y rounded-md border-1 border-neutral-300 px-12 py-10 text-16 focus:border-neutral-900 focus:outline-none aria-invalid:border-status-error-fg sm:text-14"
        {...register('content')}
      />
      <div className="flex items-center justify-between gap-8">
        <FieldError
          message={errors.content?.message ?? (isError ? '댓글을 수정하지 못했습니다.' : undefined)}
        />
        {/* 오류 문구가 없어도 글자 수·버튼은 오른쪽에 둔다 */}
        <div className="ml-auto flex shrink-0 items-center gap-8">
          {/* WEB-08 "댓글 글자 수": 새 댓글 입력창과 같이 입력하면서 보여 준다 */}
          <span className="text-12 leading-[16px] text-base-400 tabular-nums">
            {content.length}/{COMMENT_CONTENT_MAX}
          </span>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="rounded-md border-1 border-neutral-300 px-12 py-6 text-14 leading-[20px] text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-neutral-900 px-12 py-6 text-14 leading-[20px] font-medium text-white hover:bg-neutral-700 disabled:opacity-50"
          >
            {isSaving ? '저장 중…' : '저장'}
          </button>
        </div>
      </div>
    </form>
  );
};
