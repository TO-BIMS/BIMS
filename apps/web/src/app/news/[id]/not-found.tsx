import { Icon } from '@repo/ui';
import Link from 'next/link';

const NewsNotFound = () => (
  <div className="mx-auto w-full max-w-568 md:max-w-1200">
    <div className="flex flex-col items-center rounded-lg border-1 border-border-default bg-bg-surface px-20 py-80 text-center">
      <p className="text-16 leading-[24px] font-bold text-text-primary">
        존재하지 않거나 볼 수 없는 글입니다.
      </p>
      <Link
        href="/news"
        className="mt-12 inline-flex items-center gap-6 text-15 leading-[18px] font-bold text-text-link hover:underline"
      >
        <Icon type="chevron-left" className="size-16" />
        목록으로
      </Link>
    </div>
  </div>
);

export default NewsNotFound;
