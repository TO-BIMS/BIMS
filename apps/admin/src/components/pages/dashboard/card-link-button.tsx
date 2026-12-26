import { buttonVariants, Icon } from '@repo/ui';
import Link from 'next/link';

type CardLinkButtonProps = { label: string; href: string };

export const CardLinkButton = ({ label, href }: CardLinkButtonProps) => (
  <Link href={href} className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
    {label}
    <Icon type="chevron-right" className="size-12" />
  </Link>
);
