import type { CmsPostType } from '@repo/db/constants';
import { buttonVariants, EmptyState } from '@repo/ui';
import Link from 'next/link';

import { CMS_POST_TYPE_LABELS } from '@/lib/constants';

type CmsPostEmptyProps = { type: CmsPostType; isFiltered: boolean };

export const CmsPostEmpty = ({ type, isFiltered }: CmsPostEmptyProps) => {
  if (isFiltered) {
    return (
      <EmptyState
        icon="search"
        title="검색 결과가 없습니다."
        action={
          <Link href={`/cms/posts?type=${type}`} className={buttonVariants({ variant: 'outline' })}>
            전체 목록 보기
          </Link>
        }
      />
    );
  }

  return (
    <EmptyState
      icon="document"
      title="아직 작성된 글이 없습니다."
      description={`글쓰기로 첫 ${CMS_POST_TYPE_LABELS[type]}를 올려 보세요.`}
      action={
        <Link
          href={`/cms/posts/new?type=${type}`}
          className={buttonVariants({ variant: 'primary' })}
        >
          글쓰기
        </Link>
      }
    />
  );
};
