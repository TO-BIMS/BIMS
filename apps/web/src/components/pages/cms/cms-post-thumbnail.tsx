import { cn, Icon } from '@repo/ui';

type CmsPostThumbnailProps = {
  url: string | null;
  /** 크기·모서리. 이미지와 기본 이미지 자리에 똑같이 붙는다 */
  className?: string;
};

/** 썸네일이 없으면 기본 이미지 자리를 그린다 (09번 thumbnailUrl null) */
export const CmsPostThumbnail = ({ url, className }: CmsPostThumbnailProps) => {
  if (!url) {
    return (
      <div
        aria-hidden
        className={cn(
          'flex items-center justify-center bg-base-100 text-text-primary/30',
          className,
        )}
      >
        <Icon type="image-placeholder" className="size-28" />
      </div>
    );
  }

  return (
    // next/image는 R2 주소를 remotePatterns에 등록해야 해서(앱 설정) 일반 img로 그린다
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className={cn('object-cover', className)} />
  );
};
