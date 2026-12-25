'use client';

import { useState, type ReactNode } from 'react';

import { ModalDialog } from './modal-dialog';

/**
 * 모달을 열고 닫는다. 크기와 모양은 내용(보통 ModalTemplate)이 정한다.
 * 내용은 부모가 다시 그려질 때 함께 바뀌고, 닫으면 사라져 다시 열 때 입력값이 비어 있다.
 * 작성하던 내용을 남길 폼은 내용 안에서 useDraftForm을 쓴다.
 *
 * const { open, modal } = useModal((close) => <ModalTemplate title="제목" actions={...} />);
 * return <><Button onClick={open}>열기</Button>{modal}</>;
 */
export const useModal = (renderContent: (close: () => void) => ReactNode) => {
  const [isOpen, setIsOpen] = useState(false);
  const open = () => setIsOpen(true);
  const close = () => setIsOpen(false);

  const modal = isOpen ? <ModalDialog onClose={close}>{renderContent(close)}</ModalDialog> : null;

  return { open, close, modal };
};
