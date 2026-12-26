import { buttonVariants, EmptyState } from '@repo/ui';
import Link from 'next/link';

export const ApplicationEmpty = ({ isFiltered }: { isFiltered: boolean }) => {
  if (!isFiltered) {
    return (
      <EmptyState
        title="신청 내역이 없습니다."
        description="모집이 시작되면 이곳에 신청이 쌓입니다."
      />
    );
  }

  return (
    <EmptyState
      icon="search"
      title="검색 결과가 없습니다."
      action={
        <Link href="/applications" className={buttonVariants({ variant: 'outline' })}>
          전체 목록 보기
        </Link>
      }
    />
  );
};
