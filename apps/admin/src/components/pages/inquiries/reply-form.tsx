'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, ModalTemplate, Notice, TextareaField, useModal } from '@repo/ui';
import { useForm } from 'react-hook-form';

import { ModalCancelButton } from '@/components/ui';
import { useReplyInquiry } from '@/hooks/inquiries';
import { replyInquiryRequestSchema, type ReplyInquiryRequest } from '@/lib/schema/inquiries';

type ReplyFormProps = { inquiryId: string; email: string };

export const ReplyForm = ({ inquiryId, email }: ReplyFormProps) => {
  const { mutate, isPending, error } = useReplyInquiry(inquiryId);
  const { control, handleSubmit } = useForm<ReplyInquiryRequest>({
    resolver: zodResolver(replyInquiryRequestSchema),
    mode: 'onBlur',
    defaultValues: { body: '' },
  });

  const confirmModal = useModal((close) => (
    <ModalTemplate
      isPending={isPending}
      title="답변 보내기"
      description={`${email}로 답변 메일이 발송됩니다.`}
      actions={
        <>
          <Button
            onClick={handleSubmit((values) => mutate(values, { onSettled: close }))}
            disabled={isPending}
          >
            보내기
          </Button>
          <ModalCancelButton onClick={close} disabled={isPending} />
        </>
      }
    />
  ));

  return (
    <>
      {error && <Notice tone="error" title={error.message} />}
      <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
        <h2 className="font-ibm-plex text-17 leading-[26px] font-bold text-text-primary">
          답변 작성
        </h2>

        <form
          noValidate
          onSubmit={handleSubmit(confirmModal.open)}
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
              보낸 답변은 수정할 수 없습니다.
            </p>
            <Button type="submit" disabled={isPending}>
              답변 보내기
            </Button>
          </div>
        </form>

        {confirmModal.modal}
      </section>
    </>
  );
};
