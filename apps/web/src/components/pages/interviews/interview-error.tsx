type InterviewErrorProps = {
  /** 서버(또는 axios)가 준 에러 문구. FE 가이드 3.4: 화면에서 다시 쓰지 않고 그대로 보여 준다 */
  message: string;
  onRetry: () => void;
};

export const InterviewError = ({ message, onRetry }: InterviewErrorProps) => (
  <div
    role="alert"
    className="flex flex-col items-center gap-12 py-40 text-14 leading-[20px] text-text-secondary"
  >
    <p>{message}</p>
    <button
      type="button"
      onClick={onRetry}
      className="rounded-sm border-1 border-border-default bg-bg-surface px-12 py-6 font-bold text-text-body hover:bg-bg-subtle"
    >
      다시 시도
    </button>
  </div>
);
