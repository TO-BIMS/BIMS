import { buttonVariants } from '@repo/ui';

type ModalCancelButtonProps = { onClick: () => void; disabled: boolean };

/** 입력칸 없는 확인창의 취소 버튼. 첫 버튼(실행)에 초점이 가면 Enter로 바로 실행되므로 취소에 준다 */
export const ModalCancelButton = ({ onClick, disabled }: ModalCancelButtonProps) => (
  <button
    type="button"
    // React autoFocus는 dialog에 안 먹고 Button은 ref를 안 받는다
    ref={(button) => button?.setAttribute('autofocus', '')}
    className={buttonVariants({ variant: 'outline' })}
    onClick={onClick}
    disabled={disabled}
  >
    취소
  </button>
);
