import Link from 'next/link';

export const InterviewBackLink = () => (
  <Link
    href="/interviews"
    className="inline-flex items-center gap-6 text-15 leading-[18px] font-bold text-text-link hover:underline"
  >
    <svg aria-hidden viewBox="0 0 16 16" fill="none" className="size-16" stroke="currentColor">
      <path strokeWidth={1.33} strokeLinecap="round" strokeLinejoin="round" d="M10 4 6 8l4 4" />
    </svg>
    목록으로
  </Link>
);
