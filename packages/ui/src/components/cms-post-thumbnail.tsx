import { cn } from '../lib/cn';
import { Icon } from './icon';

export type CmsPostThumbnailProps = {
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

  return <img src={url} alt="" className={cn('object-cover', className)} />;
};
