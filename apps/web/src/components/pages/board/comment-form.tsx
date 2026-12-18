'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import { useCreateComment } from '@/hooks/board';
import { COMMENT_CONTENT_MAX } from '@/lib/constants';
import { commentFormSchema, type CommentFormValues } from '@/lib/schema/board';

import { FieldError } from './field-error';

export const CommentForm = ({ postId }: { postId: string }) => {
  const createComment = useCreateComment(postId);
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<CommentFormValues>({
    resolver: zodResolver(commentFormSchema),
    mode: 'onBlur',
    defaultValues: { content: '' },
  });

  const content = useWatch({ control, name: 'content' });

  const onSubmit = (values: CommentFormValues) =>
    createComment.mutate(values.content, { onSuccess: () => reset() });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-10">
      <label htmlFor="comment-content" className="sr-only">
        댓글
      </label>
      <textarea
        id="comment-content"
        rows={3}
        maxLength={COMMENT_CONTENT_MAX}
        placeholder="댓글을 입력하세요"
        aria-invalid={errors.content ? true : undefined}
        className="min-h-96 resize-y rounded-[10px] border-1 border-border-default px-16 py-16 text-16 leading-[22px] text-text-primary placeholder:text-base-400 focus:border-brand-periwinkle-600 focus:outline-none aria-invalid:border-status-error-fg sm:text-15"
        {...register('content')}
      />
      <div className="flex items-center justify-between gap-8">
        <FieldError
          message={
            errors.content?.message ??
            (createComment.isError ? '댓글을 등록하지 못했습니다.' : undefined)
          }
        />
        {/* 오류 문구가 없어도 글자 수·버튼은 오른쪽에 둔다 */}
        <div className="ml-auto flex shrink-0 items-center gap-12">
          <span className="text-12 leading-[16px] text-base-400 tabular-nums">
            {content.length}/{COMMENT_CONTENT_MAX}
          </span>
          <button
            type="submit"
            disabled={createComment.isPending}
            className="h-46 rounded-[10px] bg-action-primary px-24 text-15 leading-[18px] font-bold text-white hover:bg-action-primary-hover disabled:opacity-50"
          >
            {createComment.isPending ? '등록 중…' : '댓글 등록'}
          </button>
        </div>
      </div>
    </form>
  );
};
