import { Button } from '@repo/ui';

type ErrorStateProps = {
  /** 서버(또는 axios)가 준 에러 문구. FE 가이드 3.4: 화면에서 다시 쓰지 않고 그대로 보여 준다 */
  message: string;
  onRetry: () => void;
};

export const ErrorState = ({ message, onRetry }: ErrorStateProps) => (
  <div
    role="alert"
    className="flex flex-col items-center gap-12 py-40 text-14 leading-[20px] text-text-secondary"
  >
    <p>{message}</p>
    <Button variant="outline" onClick={onRetry}>
      다시 시도
    </Button>
  </div>
);
