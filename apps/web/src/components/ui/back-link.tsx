import { Icon } from '@repo/ui';
import Link from 'next/link';

/** 상세·없는 글 화면에서 목록으로 돌아가는 링크 */
export const BackLink = ({ href, label = '목록으로' }: { href: string; label?: string }) => (
  <Link
    href={href}
    className="inline-flex items-center gap-6 text-15 leading-[18px] font-bold text-text-link hover:underline"
  >
    <Icon type="chevron-left" className="size-16" />
    {label}
  </Link>
);
