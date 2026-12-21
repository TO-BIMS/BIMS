/** 오늘 수업의 자동 갱신 표시 */
export const AttendanceRefreshStatus = () => (
  <span className="flex h-42 items-center gap-8 rounded-[10px] bg-status-success-bg px-14 text-status-success-text">
    <span
      aria-hidden
      className="size-14 rounded-full border-4 border-status-success-border bg-status-success-fg"
    />
    자동 갱신 · 방금 갱신
  </span>
);
