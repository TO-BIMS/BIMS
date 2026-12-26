'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Badge, buttonVariants, Icon } from '@repo/ui';
import Link from 'next/link';

import type { AdminBanner } from '@/lib/schema/banners';

import { BannerDeleteButton } from './banner-delete-button';

export const BannerItem = ({ banner, position }: { banner: AdminBanner; position: number }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: banner.id,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className="flex items-center gap-20 rounded-lg border-1 border-border-default bg-bg-surface px-24 py-16"
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`${position}번 배너 순서 변경`}
        className="cursor-grab touch-none p-8 text-text-secondary"
      >
        <Icon type="drag-handle" className="size-16" />
      </button>
      <span className="text-14 font-bold text-text-link">{position}</span>

      {/* next/image는 R2 주소를 remotePatterns에 등록해야 해서(앱 설정) 일반 img로 그린다 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={banner.imageUrl}
        alt={banner.alt}
        className="h-96 w-176 rounded-md bg-bg-page object-cover object-[72%_50%]"
      />
      <div className="min-w-0 flex-1">
        <p className="text-15 leading-[22px] font-bold text-text-primary">{banner.title}</p>
        {banner.linkUrl && (
          <p className="text-13 leading-[18px] break-all text-text-secondary">
            링크 {banner.linkUrl}
          </p>
        )}
      </div>
      <Badge tone={banner.isActive ? 'brand' : 'neutral'} size="table">
        {banner.isActive ? '활성' : '비활성'}
      </Badge>
      <div className="flex gap-8">
        <Link
          href={`/cms/banners/${banner.id}/edit`}
          className={buttonVariants({ variant: 'secondary', size: 'table' })}
        >
          수정
        </Link>
        <BannerDeleteButton bannerId={banner.id} />
      </div>
    </li>
  );
};
