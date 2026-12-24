import { Icon } from '@repo/ui';

/** 화면 위 가운데 오류 토스트 (19번). useErrorToast의 message를 넘긴다 */
export const ErrorToast = ({ message }: { message: string | null }) =>
  message && (
    <div
      role="alert"
      className="fixed top-120 left-1/2 z-30 flex w-max max-w-600 -translate-x-1/2 items-center gap-12 rounded-[10px] bg-bg-dark px-20 py-14 text-15 leading-[22px] font-bold text-text-inverse shadow-lg"
    >
      <Icon type="alert-circle" className="size-20 shrink-0 text-status-error-border" />
      {message}
    </div>
  );
