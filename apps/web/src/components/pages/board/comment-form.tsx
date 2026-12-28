'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, FieldError, TextareaField } from '@repo/ui';
import { useForm } from 'react-hook-form';

import { useCreateComment } from '@/hooks/board';
import { COMMENT_CONTENT_MAX } from '@/lib/constants';
import { commentFormSchema, type CommentFormValues } from '@/lib/schema/board';
import { getSubmitErrorMessage } from '@/lib/utils/board';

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
        <FieldError
          message={
            createComment.isError
              ? getSubmitErrorMessage(createComment.error, '댓글을 등록하지 못했습니다.')
              : undefined
          }
        />
        {/* 오류 문구가 없어도 버튼은 오른쪽에 둔다 */}
        <div className="ml-auto flex shrink-0 items-center gap-12">
          <Button type="submit" disabled={createComment.isPending}>
            {createComment.isPending ? '등록 중…' : '댓글 등록'}
          </Button>
        </div>
      </div>
    </form>
  );
};
