import { buttonVariants, EmptyState } from '@repo/ui';
import Link from 'next/link';

export const StudentEmpty = ({ isFiltered }: { isFiltered: boolean }) => {
  if (!isFiltered) return <EmptyState title="등록된 수강생이 없습니다." />;

  return (
    <EmptyState
      icon="search"
      title="검색 결과가 없습니다."
      action={
        <Link href="/students" className={buttonVariants({ variant: 'outline' })}>
          전체 목록 보기
        </Link>
      }
    />
  );
};
