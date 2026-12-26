import { Badge } from '@repo/ui';

import { INQUIRY_STATUS_LABELS, INQUIRY_TYPE_LABELS } from '@/lib/constants';
import type { AdminInquiryListItem } from '@/lib/schema/inquiries';
import { toKstDate } from '@/lib/utils/date';

const STATUS_TONES = { OPEN: 'error', IN_PROGRESS: 'warning', ANSWERED: 'success' } as const;

type InquiryListProps = {
  inquiries: AdminInquiryListItem[];
  selectedId: string;
  onSelect: (inquiryId: string) => void;
};

export const InquiryList = ({ inquiries, selectedId, onSelect }: InquiryListProps) => (
  <ul className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
    {inquiries.map((inquiry) => (
      <li key={inquiry.id} className="border-b-1 border-border-divider last:border-b-0">
        <button
          type="button"
          onClick={() => onSelect(inquiry.id)}
          aria-current={inquiry.id === selectedId ? 'true' : undefined}
          className="flex w-full cursor-pointer items-center justify-between gap-12 px-20 py-16 text-left hover:bg-bg-subtle aria-current:bg-bg-brand"
        >
          <span className="min-w-0 space-y-4">
            <span className="block truncate text-15 leading-[22px] font-bold text-text-primary">
              {inquiry.name}
            </span>
            <span className="block text-13 leading-[20px] text-text-secondary">
              {[INQUIRY_TYPE_LABELS[inquiry.type], inquiry.course?.name]
                .filter(Boolean)
                .join(' · ')}{' '}
              · <span className="whitespace-nowrap">{toKstDate(inquiry.createdAt)}</span>
            </span>
          </span>
          <Badge tone={STATUS_TONES[inquiry.status]} size="table">
            {INQUIRY_STATUS_LABELS[inquiry.status]}
          </Badge>
        </button>
      </li>
    ))}
  </ul>
);
