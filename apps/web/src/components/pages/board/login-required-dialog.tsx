'use client';

import { Button, buttonVariants, Modal } from '@repo/ui';
import Link from 'next/link';

type LoginRequiredDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  message: string;
  /** 로그인 뒤 돌아올 주소 */
  returnTo: string;
};

/** 비로그인 사용자에게 화면 위로 띄우는 로그인 안내창 */
export const LoginRequiredDialog = ({
  isOpen,
  onClose,
  message,
  returnTo,
}: LoginRequiredDialogProps) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={message}
    actions={
      <>
        <Button variant="outline" size="sm" onClick={onClose}>
          닫기
        </Button>
        <Link
          href={`/login?returnTo=${encodeURIComponent(returnTo)}`}
          className={buttonVariants({ size: 'sm' })}
        >
          로그인
        </Link>
      </>
    }
  />
);
