'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

type LoginRequiredDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  message: string;
  /** 로그인 뒤 돌아올 주소 */
  redirectTo: string;
};

/**
 * 비로그인 사용자에게 화면 위로 띄우는 로그인 안내창.
 * 네이티브 <dialog>를 써서 Esc·바깥 포커스 막기는 브라우저가 처리한다.
 * TODO(packages/ui 후보): 다른 화면에서도 쓰게 되면 공용 Dialog로 옮긴다.
 */
export const LoginRequiredDialog = ({
  isOpen,
  onClose,
  message,
  redirectTo,
}: LoginRequiredDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="login-required-title"
      // Esc로 닫히면 부모 상태도 맞춘다
      onClose={onClose}
      // 바깥(배경)을 누르면 닫는다
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto w-[calc(100%-40px)] max-w-360 rounded-lg bg-white p-0 shadow-xl backdrop:bg-black/40"
    >
      <div className="flex flex-col items-center gap-16 px-24 pt-28 pb-24 text-center">
        <p
          id="login-required-title"
          className="text-16 leading-[24px] font-semibold text-neutral-900"
        >
          {message}
        </p>
        <div className="flex w-full gap-8">
          <Link
            href={`/login?redirect=${encodeURIComponent(redirectTo)}`}
            className="flex-1 rounded-md bg-neutral-900 px-16 py-10 text-14 leading-[20px] font-medium text-white hover:bg-neutral-700"
          >
            로그인
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-md border-1 border-neutral-300 px-16 py-10 text-14 leading-[20px] text-neutral-700 hover:bg-neutral-50"
          >
            닫기
          </button>
        </div>
      </div>
    </dialog>
  );
};
