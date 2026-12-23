'use client';

import { BANNER_MAX } from '@repo/db/constants';
import { EmptyState, Notice } from '@repo/ui';

import { ErrorState } from '@/components/ui';
import { useBanners } from '@/hooks/banners';

import { BannerSortableList } from './banner-sortable-list';

export const BannersView = () => {
  const { data, isPending, isLoadingError, error, refetch } = useBanners();
  // SPEC: 09 PM 결정(2026-12-22) 불러오는 중 문구
  if (isPending) return <p className="text-15 text-text-secondary">배너를 불러오는 중입니다…</p>;
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  // SPEC: 09 PM 결정(2026-12-22) 빈 목록 문구
  if (data.length === 0) return <EmptyState title="등록된 배너가 없습니다." />;

  return (
    <div className="flex flex-col gap-16">
      {data.length >= BANNER_MAX && (
        <Notice
          tone="warning"
          title={`배너는 최대 ${BANNER_MAX}장까지 등록할 수 있습니다`}
          description="기존 배너를 삭제하면 다시 추가할 수 있습니다."
        />
      )}
      <div className="flex items-center justify-between text-14 leading-[20px] text-text-secondary">
        <p>
          <strong className="text-text-primary">{data.length}</strong> / 최대 {BANNER_MAX}장
          <span className="ml-16">드래그 앤 드롭으로 순서를 바꿀 수 있습니다.</span>
        </p>
        <p>업로드 규격: jpg · png · webp, 긴 변 1920px · 짧은 변 1080px 이하, 10MB 이하</p>
      </div>
      <BannerSortableList banners={data} />
    </div>
  );
};
