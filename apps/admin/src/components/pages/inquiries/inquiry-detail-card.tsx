'use client';

import { INQUIRY_STATUSES, type InquiryStatus } from '@repo/db/constants';
import { Notice, SegmentedControl } from '@repo/ui';

import { useUpdateInquiryStatus } from '@/hooks/inquiries';
import { INQUIRY_STATUS_LABELS, INQUIRY_TYPE_LABELS } from '@/lib/constants';
import type { AdminInquiryDetail } from '@/lib/schema/inquiries';
import { formatKstDateTime } from '@/lib/utils/date';

const STATUS_OPTIONS = INQUIRY_STATUSES.map((status) => ({
  value: status,
  label: INQUIRY_STATUS_LABELS[status],
}));

export const InquiryDetailCard = ({ inquiry }: { inquiry: AdminInquiryDetail }) => {
  const { mutate, isPending, error } = useUpdateInquiryStatus(inquiry.id);
  // 답변은 한 번뿐이라 보낸 뒤에는 상태를 잠근다. 이미 되돌려진 문의는 답변 완료로 바꿀 수 있게 둔다
  const isClosed = inquiry.status === 'ANSWERED' && inquiry.reply !== null;

  return (
    <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
      <div className="flex flex-wrap items-center justify-between gap-12">
        <h2 className="font-ibm-plex text-17 leading-[26px] font-bold text-text-primary">
          {INQUIRY_TYPE_LABELS[inquiry.type]} 문의 · {inquiry.name}
        </h2>
        <SegmentedControl
          aria-label="처리 상태"
          size="sm"
          options={STATUS_OPTIONS}
          value={inquiry.status}
          onChange={(status) => mutate({ status: status as InquiryStatus })}
          disabled={isPending || isClosed}
        />
      </div>
      {error && <Notice tone="error" title={error.message} className="mt-12" />}

      <dl className="mt-16 grid grid-cols-[110px_1fr] gap-x-16 gap-y-12 text-15 leading-[24px] text-text-primary">
        <dt className="font-bold text-text-secondary">이메일</dt>
        <dd className="break-all">{inquiry.email}</dd>
        <dt className="font-bold text-text-secondary">문의 유형</dt>
        <dd>{INQUIRY_TYPE_LABELS[inquiry.type]}</dd>
        <dt className="font-bold text-text-secondary">관련 과정</dt>
        <dd>{inquiry.course?.name ?? '-'}</dd>
        <dt className="font-bold text-text-secondary">접수일</dt>
        <dd>{formatKstDateTime(inquiry.createdAt)}</dd>
      </dl>

      <p className="mt-16 rounded-md bg-bg-subtle px-18 py-16 text-15 leading-[26px] wrap-break-word whitespace-pre-wrap text-text-body">
        {inquiry.content}
      </p>
    </section>
  );
};
