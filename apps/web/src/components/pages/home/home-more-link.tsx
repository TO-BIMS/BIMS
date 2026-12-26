import Link from 'next/link';

/** 구역 오른쪽 위 "전체 보기" */
export const HomeMoreLink = ({ href }: { href: string }) => (
  <Link
    href={href}
    className="shrink-0 text-15 leading-[22px] font-bold text-text-link hover:underline"
  >
    전체 보기
  </Link>
);
