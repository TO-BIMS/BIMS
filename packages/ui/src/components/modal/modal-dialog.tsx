'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { getModalRoot } from '../../lib/get-modal-root';

type ModalDialogProps = {
  onClose: () => void;
  children: ReactNode;
};

/** 내용(ModalTemplate)이 요청 처리 중이라고 알렸는지 */
const isLocked = (dialog: HTMLDialogElement) => dialog.getAttribute('closedby') === 'none';

/**
 * useModal이 띄우는 창. 모양 없이 화면보다 넓어지지 않게만 막는다.
 * SPEC: PM 결정 — body 최상단에 포탈로 띄운다(자리는 lib/get-modal-root).
 * 네이티브 <dialog>.showModal()이라 Esc 닫기·포커스 가두기는 브라우저가 한다.
 */
export const ModalDialog = ({ onClose, children }: ModalDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOnBackdropRef = useRef(false);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return createPortal(
    <dialog
      ref={dialogRef}
      // Esc로 닫히면 부모 상태도 맞춘다
      onClose={onClose}
      onCancel={(event) => {
        if (isLocked(event.currentTarget)) event.preventDefault();
      }}
      // 바깥(배경)을 누르면 닫는다. 입력칸에서 드래그하다 배경에서 떼도 click이 dialog에 오므로 누른 곳도 본다
      onMouseDown={(event) => {
        pressedOnBackdropRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (isLocked(event.currentTarget)) return;
        if (event.target === event.currentTarget && pressedOnBackdropRef.current) onClose();
      }}
      // dialog 기본 overflow(auto)는 카드 그림자를 자르므로 풀고, 긴 내용은 ModalTemplate 안에서 스크롤한다
      className="m-auto max-w-[calc(100%-40px)] overflow-visible bg-transparent p-0 backdrop:bg-bg-scrim"
    >
      {children}
    </dialog>,
    getModalRoot(),
  );
};
