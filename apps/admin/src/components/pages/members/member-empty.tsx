import { buttonVariants, EmptyState } from '@repo/ui';
import Link from 'next/link';

export const MemberEmpty = ({ isFiltered }: { isFiltered: boolean }) => {
  if (!isFiltered) return <EmptyState title="아직 가입한 회원이 없습니다." />;

  return (
    <EmptyState
      icon="search"
      title="검색 결과가 없습니다."
      action={
        <Link href="/cms/members" className={buttonVariants({ variant: 'outline' })}>
          전체 목록 보기
        </Link>
      }
    />
  );
};
