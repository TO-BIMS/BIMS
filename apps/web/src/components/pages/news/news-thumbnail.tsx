import { cn } from '@repo/ui';

type NewsThumbnailProps = {
  url: string | null;
  /** 크기·비율·여백. 이미지와 기본 이미지 자리에 똑같이 붙는다 */
  className?: string;
};

/** 썸네일이 없으면 기본 이미지 자리를 그린다 (09번 thumbnailUrl null) */
export const NewsThumbnail = ({ url, className }: NewsThumbnailProps) => {
  if (!url) {
    return (
      <div
        aria-hidden
        className={cn(
          'flex items-center justify-center bg-bg-subtle text-text-secondary',
          className,
        )}
      >
        <svg viewBox="0 0 24 24" className="size-28" fill="none" stroke="currentColor">
          <rect x="3" y="5" width="18" height="14" rx="2" strokeWidth={1.5} />
          <circle cx="9" cy="10" r="1.5" strokeWidth={1.5} />
          <path d="m3 17 5-5 4 4 3-3 6 6" strokeWidth={1.5} strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  return (
    // next/image는 R2 주소를 remotePatterns에 등록해야 해서(앱 설정) 일반 img로 그린다
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className={cn('object-cover', className)} />
  );
};
