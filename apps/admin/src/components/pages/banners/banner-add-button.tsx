'use client';

import { BANNER_MAX } from '@repo/db/constants';
import { Button, buttonVariants } from '@repo/ui';
import Link from 'next/link';

import { useBanners } from '@/hooks/banners';

export const BannerAddButton = () => {
  const { data = [] } = useBanners();
  // 링크는 잠글 수 없어 8장이면 버튼으로 그린다
  if (data.length >= BANNER_MAX) return <Button disabled>배너 추가</Button>;

  return (
    <Link href="/cms/banners/new" className={buttonVariants({})}>
      배너 추가
    </Link>
  );
};
