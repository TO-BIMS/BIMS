type LoadingStateProps = {
  message?: string;
};

export const LoadingState = ({ message = '불러오는 중입니다…' }: LoadingStateProps) => (
  <p role="status" className="py-40 text-center text-14 leading-[20px] text-text-secondary">
    {message}
  </p>
);

type ErrorStateProps = {
  message?: string;
  onRetry?: () => void;
};

export const ErrorState = ({
  message = '데이터를 불러오지 못했습니다.',
  onRetry,
}: ErrorStateProps) => (
  <div
    role="alert"
    className="flex flex-col items-center gap-12 py-40 text-14 leading-[20px] text-text-secondary"
  >
    <p>{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="rounded-md border-1 border-border-default bg-white px-12 py-6 font-bold text-text-body hover:bg-bg-subtle"
      >
        다시 시도
      </button>
    )}
  </div>
);
