'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { FieldError, TextareaField } from '@/components/ui/form';
import { COMMENT_CONTENT_MAX } from '@/lib/constants';
import { commentFormSchema, type CommentFormValues } from '@/lib/schema/board';

type CommentEditFormProps = {
  defaultContent: string;
  isSaving: boolean;
  isError: boolean;
  onSave: (content: string) => void;
  onCancel: () => void;
};

/** 내 댓글 수정 입력창. 저장·취소 뒤에는 부모(CommentItem)가 보기 모드로 되돌린다 */
export const CommentEditForm = ({
  defaultContent,
  isSaving,
  isError,
  onSave,
  onCancel,
}: CommentEditFormProps) => {
  const { handleSubmit, control } = useForm<CommentFormValues>({
    resolver: zodResolver(commentFormSchema),
    mode: 'onBlur',
    defaultValues: { content: defaultContent },
  });

  return (
    <form
      onSubmit={handleSubmit((values) => onSave(values.content))}
      noValidate
      className="mt-8 flex flex-col gap-8"
    >
      <TextareaField
        control={control}
        name="content"
        label="댓글 수정"
        hideLabel
        maxLength={COMMENT_CONTENT_MAX}
        // 수정 버튼을 누른 직후 바로 입력하도록
        autoFocus
      />
      {/* 수정 실패는 입력 오류가 아니라서 필드 밖에 둔다 */}
      <div className="flex items-center justify-between gap-8">
        <FieldError message={isError ? '댓글을 수정하지 못했습니다.' : undefined} />
        {/* 오류 문구가 없어도 버튼은 오른쪽에 둔다 */}
        <div className="ml-auto flex shrink-0 items-center gap-8">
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
