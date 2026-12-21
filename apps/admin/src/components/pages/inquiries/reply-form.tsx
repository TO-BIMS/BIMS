'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Modal, Notice, TextareaField } from '@repo/ui';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { useReplyInquiry } from '@/hooks/inquiries';
import { replyInquiryRequestSchema, type ReplyInquiryRequest } from '@/lib/schema/inquiries';

type ReplyFormProps = { inquiryId: string; email: string };

export const ReplyForm = ({ inquiryId, email }: ReplyFormProps) => {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { mutate, isPending, error } = useReplyInquiry(inquiryId);
  const { control, handleSubmit } = useForm<ReplyInquiryRequest>({
    resolver: zodResolver(replyInquiryRequestSchema),
    mode: 'onBlur',
    defaultValues: { body: '' },
  });

  const handleSend = handleSubmit((values) =>
    mutate(values, { onSettled: () => setIsConfirmOpen(false) }),
  );

  return (
    <>
      {error && <Notice tone="error" title={error.message} />}
      <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
        <h2 className="font-ibm-plex text-17 leading-[26px] font-bold text-text-primary">
          답변 작성
        </h2>

        <form
          noValidate
          onSubmit={handleSubmit(() => setIsConfirmOpen(true))}
          className="mt-16 flex flex-col gap-16"
        >
          <TextareaField
            control={control}
            name="body"
            label="답변 내용"
            hideLabel
            maxLength={5000}
            placeholder="답변 내용을 입력하세요"
          />
          <div className="flex flex-wrap items-center justify-between gap-12">
            <p className="text-13 leading-[20px] text-text-secondary">
              보낸 답변은 수정할 수 없어요.
            </p>
            <Button type="submit" disabled={isPending}>
              답변 보내기
            </Button>
          </div>
        </form>

        <Modal
          isOpen={isConfirmOpen}
          onClose={() => setIsConfirmOpen(false)}
          title="답변 보내기"
          description={`${email}로 답변 메일이 발송돼요.`}
          actions={
            <>
              <Button
                variant="outline"
                onClick={() => setIsConfirmOpen(false)}
                disabled={isPending}
              >
                취소
              </Button>
              <Button onClick={handleSend} disabled={isPending}>
                보내기
              </Button>
            </>
          }
        />
      </section>
    </>
  );
};
