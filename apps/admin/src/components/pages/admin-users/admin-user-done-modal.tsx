import { buttonVariants, ModalTemplate } from '@repo/ui';

type AdminUserDoneModalProps = { title: string; message: string; onClose: () => void };

/** 생성·비밀번호 변경 완료 안내. 폼이 있던 창의 내용만 바뀐다 */
export const AdminUserDoneModal = ({ title, message, onClose }: AdminUserDoneModalProps) => (
  <ModalTemplate
    title={title}
    description={message}
    actions={
      <button
        type="button"
        // 누른 제출 버튼이 사라지므로 초점을 옮긴다. Button은 ref를 안 받는다
        ref={(button) => button?.focus()}
        className={buttonVariants({})}
        onClick={onClose}
      >
        확인
      </button>
    }
  />
);
