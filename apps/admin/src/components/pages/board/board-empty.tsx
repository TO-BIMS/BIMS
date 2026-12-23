import { buttonVariants, EmptyState } from '@repo/ui';
import Link from 'next/link';

import { BOARD_TAB_LABELS } from '@/lib/constants';

type BoardEmptyProps = { tab: 'posts' | 'comments'; isFiltered: boolean };

export const BoardEmpty = ({ tab, isFiltered }: BoardEmptyProps) => {
  if (!isFiltered) return <EmptyState title={`아직 작성된 ${BOARD_TAB_LABELS[tab]}이 없어요.`} />;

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
