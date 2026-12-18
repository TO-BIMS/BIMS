import { Icon } from '@repo/ui';
import Link from 'next/link';

export const InterviewBackLink = () => (
  <Link
    href="/interviews"
    className="inline-flex items-center gap-6 text-15 leading-[18px] font-bold text-text-link hover:underline"
  >
    <Icon type="chevron-left" className="size-16" />
    목록으로
  </Link>
);
