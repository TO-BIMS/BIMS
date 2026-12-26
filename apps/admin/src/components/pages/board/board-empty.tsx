import { buttonVariants, EmptyState } from '@repo/ui';
import Link from 'next/link';

const EMPTY_TITLES = {
  posts: '아직 작성된 게시글이 없습니다.',
  comments: '아직 작성된 댓글이 없습니다.',
  reports: '아직 들어온 신고가 없습니다.',
} as const;

type BoardEmptyProps = { tab: keyof typeof EMPTY_TITLES; isFiltered: boolean };

export const BoardEmpty = ({ tab, isFiltered }: BoardEmptyProps) => {
  if (!isFiltered) return <EmptyState title={EMPTY_TITLES[tab]} />;

  return (
    <EmptyState
      icon="search"
      title="검색 결과가 없습니다."
      action={
        <Link href={`/cms/board?tab=${tab}`} className={buttonVariants({ variant: 'outline' })}>
          전체 목록 보기
        </Link>
      }
    />
  );
};
