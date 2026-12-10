'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import { useCreateComment } from '@/hooks/board';
import { COMMENT_CONTENT_MAX } from '@/lib/constants';
import { commentFormSchema, type CommentFormValues } from '@/lib/schema/board';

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
    defaultValues: { content: '' },
  });

  const content = useWatch({ control, name: 'content' });

  const onSubmit = (values: CommentFormValues) =>
    createComment.mutate(values.content, { onSuccess: () => reset() });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-8">
      <label htmlFor="comment-content" className="sr-only">
        댓글
      </label>
      <textarea
        id="comment-content"
        rows={3}
        maxLength={COMMENT_CONTENT_MAX}
        placeholder="댓글을 입력해 주세요."
        aria-invalid={errors.content ? true : undefined}
        className="resize-y rounded-md border-1 border-neutral-300 px-12 py-10 text-16 focus:border-neutral-900 focus:outline-none sm:text-14"
        {...register('content')}
      />
      <div className="flex items-center justify-between gap-8">
        <p role="alert" className="text-14 leading-[20px] text-red-600">
          {errors.content?.message ?? (createComment.isError ? '댓글을 등록하지 못했습니다.' : '')}
        </p>
        <div className="flex shrink-0 items-center gap-12">
          <span className="text-12 leading-[16px] text-neutral-400 tabular-nums">
            {content.length}/{COMMENT_CONTENT_MAX}
          </span>
          <button
            type="submit"
            disabled={createComment.isPending}
            className="rounded-md bg-neutral-900 px-16 py-8 text-14 leading-[20px] font-medium text-white hover:bg-neutral-700 disabled:opacity-50"
          >
            {createComment.isPending ? '등록 중…' : '댓글 등록'}
          </button>
        </div>
      </div>
    </form>
  );
};
