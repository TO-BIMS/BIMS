'use client';

import { Button, buttonVariants, ModalTemplate } from '@repo/ui';
import Link from 'next/link';

type LoginRequiredDialogProps = {
  onClose: () => void;
  message: string;
  /** 로그인 뒤 돌아올 주소 */
  returnTo: string;
};

/** 비로그인 사용자에게 화면 위로 띄우는 로그인 안내창. useModal의 내용으로 쓴다 */
export const LoginRequiredDialog = ({ onClose, message, returnTo }: LoginRequiredDialogProps) => (
  <ModalTemplate
    title={message}
    actions={
      <>
        <Link
          href={`/login?returnTo=${encodeURIComponent(returnTo)}`}
          className={buttonVariants({})}
        >
          로그인
        </Link>
        <Button variant="outline" onClick={onClose}>
          닫기
        </Button>
      </>
    }
  />
);
