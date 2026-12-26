type LoadingStateProps = {
  message?: string;
};

export const LoadingState = ({ message = '불러오는 중입니다…' }: LoadingStateProps) => (
  <p role="status" className="py-40 text-center text-14 leading-[20px] text-text-secondary">
    {message}
  </p>
);
