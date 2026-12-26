'use client';

import { EmptyState } from '@repo/ui';

import { ErrorState } from '@/components/ui';
import { useBanners } from '@/hooks/banners';

import { BannerForm } from './banner-form';

/** 배너 하나를 돌려주는 API가 없어 목록(최대 8장)에서 찾는다 (09번) */
export const BannerEditView = ({ bannerId }: { bannerId: string }) => {
  const { data, isPending, isLoadingError, error, refetch } = useBanners();
  if (isPending) return <p className="text-15 text-text-secondary">배너를 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const banner = data.find(({ id }) => id === bannerId);
  if (!banner) return <EmptyState title="대상을 찾을 수 없습니다." />;

  return <BannerForm banner={banner} />;
};
