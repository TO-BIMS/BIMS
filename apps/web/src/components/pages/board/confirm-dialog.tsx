'use client';

import { useEffect, useId, useRef } from 'react';

type ConfirmDialogProps = {
  isOpen: boolean;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * 삭제 확인창 (글·댓글 삭제). window.confirm 대신 써서 디자인 토큰을 입힌다.
 * 네이티브 <dialog>라 Esc·포커스 가두기는 브라우저가 처리한다(login-required-dialog.tsx와 같은 방식).
 */
export const ConfirmDialog = ({ isOpen, message, onConfirm, onCancel }: ConfirmDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // 상세 화면에 글·댓글 삭제 창이 함께 있으므로 창마다 다른 id를 쓴다
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // Esc로 닫히면 취소로 본다
      onClose={onCancel}
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
      className="m-auto w-[calc(100%-40px)] max-w-360 rounded-lg bg-bg-surface p-0 shadow-xl backdrop:bg-bg-scrim"
    >
      <div className="flex flex-col items-center gap-20 px-24 pt-28 pb-24 text-center">
        <p id={titleId} className="text-16 leading-[24px] font-bold text-text-primary">
          {message}
        </p>
        <div className="flex w-full gap-8">
          <button
            type="button"
            onClick={onCancel}
            className="h-44 flex-1 rounded-md border-1 border-border-default text-14 leading-[20px] font-bold text-text-body hover:bg-bg-subtle"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-44 flex-1 rounded-md bg-status-error-fg text-14 leading-[20px] font-bold text-text-inverse hover:opacity-90"
          >
            삭제
          </button>
        </div>
      </div>
    </dialog>
  );
};
