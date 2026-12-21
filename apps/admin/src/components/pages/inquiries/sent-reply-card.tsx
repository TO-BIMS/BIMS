import type { AdminInquiryDetail } from '@/lib/schema/inquiries';
import { formatKstDateTime } from '@/lib/utils/date';

type SentReplyCardProps = {
  email: string;
  reply: NonNullable<AdminInquiryDetail['reply']>;
};

export const SentReplyCard = ({ email, reply }: SentReplyCardProps) => (
  <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
    <h2 className="font-ibm-plex text-17 leading-[26px] font-bold text-text-primary">보낸 답변</h2>

    <dl className="mt-16 grid grid-cols-[110px_1fr] gap-x-16 gap-y-12 text-15 leading-[24px] text-text-primary">
      <dt className="font-bold text-text-secondary">발송 일시</dt>
      <dd>{formatKstDateTime(reply.sentAt)}</dd>
      <dt className="font-bold text-text-secondary">수신 주소</dt>
      <dd className="break-all">{email}</dd>
      <dt className="font-bold text-text-secondary">처리자</dt>
      <dd>{reply.sentBy.name}</dd>
    </dl>

    <p className="mt-16 rounded-md bg-bg-subtle px-18 py-16 text-15 leading-[26px] wrap-break-word whitespace-pre-wrap text-text-body">
      {reply.body}
    </p>
  </section>
);
