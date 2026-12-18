'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { FieldError, TextareaField } from '@/components/ui/form';
import { useCreateComment } from '@/hooks/board';
import { COMMENT_CONTENT_MAX } from '@/lib/constants';
import { commentFormSchema, type CommentFormValues } from '@/lib/schema/board';

export const CommentForm = ({ postId }: { postId: string }) => {
  const createComment = useCreateComment(postId);
  const { handleSubmit, reset, control } = useForm<CommentFormValues>({
    resolver: zodResolver(commentFormSchema),
    mode: 'onBlur',
    defaultValues: { content: '' },
  });

  const onSubmit = (values: CommentFormValues) =>
    createComment.mutate(values.content, { onSuccess: () => reset() });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-10">
      <TextareaField
        control={control}
        name="content"
        label="댓글"
        hideLabel
        maxLength={COMMENT_CONTENT_MAX}
        placeholder="댓글을 입력하세요"
      />
      {/* 등록 실패는 입력 오류가 아니라서 필드 밖에 둔다 */}
      <div className="flex items-center justify-between gap-8">
        <FieldError message={createComment.isError ? '댓글을 등록하지 못했습니다.' : undefined} />
        {/* 오류 문구가 없어도 버튼은 오른쪽에 둔다 */}
        <div className="ml-auto flex shrink-0 items-center gap-12">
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
