export const InterviewError = ({ onRetry }: { onRetry: () => void }) => (
  <div
    role="alert"
    className="flex flex-col items-center gap-12 py-40 text-14 leading-[20px] text-text-secondary"
  >
    <p>인터뷰를 불러오지 못했습니다.</p>
    <button
      type="button"
      onClick={onRetry}
      className="rounded-sm border-1 border-border-default bg-bg-surface px-12 py-6 font-bold text-text-body hover:bg-bg-subtle"
    >
      다시 시도
    </button>
  </div>
);
