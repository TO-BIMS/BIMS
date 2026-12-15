import Link from 'next/link';

const InterviewNotFound = () => (
  <div className="flex flex-col items-center rounded-lg border-1 border-border-default bg-bg-surface px-20 py-80 text-center">
    <p className="text-16 leading-[24px] font-bold text-text-primary">
      존재하지 않거나 볼 수 없는 글입니다.
    </p>
    <Link href="/interviews" className="mt-12 text-14 leading-[20px] text-text-link underline">
      목록으로
    </Link>
  </div>
);

export default InterviewNotFound;
