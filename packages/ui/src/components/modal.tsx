'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { getModalRoot } from '../lib/get-modal-root';

export type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** 제목 아래 본문(입력칸 등). 없으면 제목·버튼만 보인다 */
  children?: ReactNode;
  /** 아래 오른쪽 버튼 줄 */
  actions: ReactNode;
};

/**
 * 공통 모달. 카드 모양(제목·안내문·본문·버튼 줄)은 여기서 그리고, 들어갈 내용은 쓰는 곳이 넘긴다.
 * SPEC: PM 결정 — body 최상단에 포탈로 띄운다(자리는 lib/get-modal-root).
 * 네이티브 <dialog>.showModal()이라 Esc 닫기·포커스 가두기는 브라우저가 한다.
 */
export const Modal = ({ isOpen, onClose, title, description, children, actions }: ModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOnBackdropRef = useRef(false);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (isOpen) dialogRef.current?.showModal();
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      // Esc로 닫히면 부모 상태도 맞춘다
      onClose={onClose}
      // 바깥(배경)을 누르면 닫는다. 입력칸에서 드래그하다 배경에서 떼도 click이 dialog에 오므로 누른 곳도 본다
      onMouseDown={(event) => {
        pressedOnBackdropRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && pressedOnBackdropRef.current) onClose();
      }}
      className="m-auto w-[calc(100%-40px)] max-w-480 rounded-xl bg-bg-surface p-0 shadow-xl backdrop:bg-bg-scrim"
    >
      <div className="flex flex-col gap-20 p-32">
        <div>
          <h2 id={titleId} className="text-22 leading-[32px] font-bold text-text-primary">
            {title}
          </h2>
          {description && (
            <p id={descriptionId} className="mt-16 text-15 leading-[22px] text-text-body">
              {description}
            </p>
          )}
        </div>
        {children}
        <div className="flex justify-end gap-8">{actions}</div>
      </div>
    </dialog>,
    getModalRoot(),
  );
};
