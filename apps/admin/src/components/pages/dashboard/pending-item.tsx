import { cn, Icon } from '@repo/ui';
import Link from 'next/link';

type PendingItemProps = {
  label: string;
  detail: string;
  count: number;
  /** 숫자 색 클래스 */
  countClassName?: string;
  /** 있으면 줄 전체가 링크다 */
  href?: string;
};

export const PendingItem = ({ label, detail, count, countClassName, href }: PendingItemProps) => {
  const content = (
    <>
      <span className="flex-1">
        <span className="block text-14 font-bold text-text-primary">{label}</span>
        <span className="block text-12 text-text-secondary">{detail}</span>
      </span>
      <span className={cn('font-heading text-20 font-bold text-text-primary', countClassName)}>
        {count}
      </span>
    </>
  );

  return (
    <li className="border-b border-border-divider last:border-b-0">
      {href ? (
        <Link href={href} className="flex items-center gap-12 py-12 hover:bg-bg-subtle">
          {content}
          <Icon type="chevron-right" className="size-16 text-text-secondary" />
        </Link>
      ) : (
        <div className="flex items-center gap-12 py-12">{content}</div>
      )}
    </li>
  );
};
