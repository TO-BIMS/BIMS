import { Button, buttonVariants, Icon } from '@repo/ui';
import Link from 'next/link';

type CardLinkButtonProps = {
  label: string;
  /** 화면 경로가 아직 정해지지 않았으면 비운다(비활성 버튼) */
  href?: string;
};

export const CardLinkButton = ({ label, href }: CardLinkButtonProps) => {
  if (!href) {
    return (
      <Button variant="secondary" size="sm" disabled>
        {label}
      </Button>
    );
  }

  return (
    <Link href={href} className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
      {label}
      <Icon type="chevron-right" className="size-12" />
    </Link>
  );
};
