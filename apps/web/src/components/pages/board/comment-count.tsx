/** 말풍선 아이콘 + 댓글 수 (목록·상세 공용). 기수 뱃지와 헷갈리지 않게 테두리 없이 채운다. */
export const CommentCount = ({ count }: { count: number }) => (
  <span
    className="inline-flex shrink-0 items-center gap-4 rounded-full bg-neutral-100 px-8 py-2 text-12 leading-[16px] font-semibold text-neutral-600"
    aria-label={`댓글 ${count}개`}
  >
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      className="size-14"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinejoin="round"
        d="M4 4.5h12a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3H4A1.5 1.5 0 0 1 2.5 13V6A1.5 1.5 0 0 1 4 4.5Z"
      />
    </svg>
    <span className="tabular-nums">{count}</span>
  </span>
);
