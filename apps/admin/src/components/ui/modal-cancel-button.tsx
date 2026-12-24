import { buttonVariants } from '@repo/ui';

type ModalCancelButtonProps = { onClick: () => void; disabled: boolean };

// React autoFocus는 dialog에 안 먹고 Button은 ref를 안 받는다.
// autofocus는 모달이 열릴 때, focus()는 열린 모달의 내용이 확인창으로 바뀔 때 쓰인다
const focusOnShow = (button: HTMLButtonElement | null) => {
  button?.setAttribute('autofocus', '');
  button?.focus();
};

/** 입력칸 없는 확인창의 취소 버튼. 첫 버튼(실행)에 초점이 가면 Enter로 바로 실행되므로 취소에 준다 */
export const ModalCancelButton = ({ onClick, disabled }: ModalCancelButtonProps) => (
  <button
    type="button"
    ref={focusOnShow}
    className={buttonVariants({ variant: 'outline' })}
    onClick={onClick}
    disabled={disabled}
  >
    취소
  </button>
);
