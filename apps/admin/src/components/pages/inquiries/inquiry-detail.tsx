'use client';

import { ErrorState } from '@/components/ui';
import { useInquiry } from '@/hooks/inquiries';

import { InquiryDetailCard } from './inquiry-detail-card';
import { ReplyForm } from './reply-form';
import { SentReplyCard } from './sent-reply-card';

export const InquiryDetail = ({ inquiryId }: { inquiryId: string }) => {
  const { data: inquiry, isPending, isLoadingError, error, refetch } = useInquiry(inquiryId);

  if (isPending) {
    return <p className="p-24 text-15 text-text-secondary">문의를 불러오는 중입니다…</p>;
  }
  // 재조회 실패(isError)까지 바꾸면 쓰던 답변이 사라지므로 첫 조회 실패만 본다
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  return (
    <div className="flex flex-col gap-20">
      <InquiryDetailCard inquiry={inquiry} />
      {inquiry.reply ? (
        <SentReplyCard email={inquiry.email} reply={inquiry.reply} />
      ) : (
        <ReplyForm inquiryId={inquiry.id} email={inquiry.email} />
      )}
    </div>
  );
};
