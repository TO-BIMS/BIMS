'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, FieldError, TextareaField } from '@repo/ui';
import { useForm } from 'react-hook-form';

import { useCreateStudentMemo } from '@/hooks/students';
import { STUDENT_MEMO_MAX } from '@/lib/constants';
import {
  createStudentMemoRequestSchema,
  type CreateStudentMemoRequest,
} from '@/lib/schema/students';

/** 관리자 메모 추가. 저장에 실패하면 적은 내용이 남는다 (07번) */
export const StudentMemoForm = ({ studentId }: { studentId: string }) => {
  const { mutate, isPending, error } = useCreateStudentMemo(studentId);
  const { control, handleSubmit, reset } = useForm<CreateStudentMemoRequest>({
    resolver: zodResolver(createStudentMemoRequestSchema, { error: () => '메모를 입력해 주세요.' }),
    mode: 'onBlur',
    defaultValues: { content: '' },
  });

  return (
    <form
      onSubmit={handleSubmit((values) => mutate(values, { onSuccess: () => reset() }))}
      noValidate
      className="mt-16 flex flex-col gap-12"
    >
      <TextareaField
        control={control}
        name="content"
        label="메모"
        hideLabel
        maxLength={STUDENT_MEMO_MAX}
        placeholder="수강생의 특이사항을 적어 주세요"
      />
      <FieldError message={error?.message} />
      <Button type="submit" className="self-end" disabled={isPending}>
        {isPending ? '추가 중…' : '메모 추가'}
      </Button>
    </form>
  );
};
