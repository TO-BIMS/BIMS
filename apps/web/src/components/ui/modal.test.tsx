import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { Modal } from './modal';

let container: HTMLDivElement;
let root: Root;
const onClose = vi.fn();

const renderModal = () => {
  act(() =>
    root.render(
      <Modal isOpen onClose={onClose} title="제목" actions={null}>
        {/* eslint-disable-next-line no-restricted-syntax -- 모달 안 입력칸에서 시작한 드래그를 흉내 내는 테스트용 요소 */}
        <textarea aria-label="입력" />
      </Modal>,
    ),
  );
  return document.querySelector('dialog')!;
};

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에 없는 <dialog> 모달 메서드만 흉내 낸다
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
});
beforeEach(() => {
  onClose.mockClear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('Modal 바깥 클릭', () => {
  it('배경을 누르고 떼면 닫힌다', () => {
    const dialog = renderModal();
    dialog.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    dialog.click();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('입력칸에서 드래그하다 배경에서 떼면 닫히지 않는다', () => {
    const dialog = renderModal();
    dialog.querySelector('textarea')!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    // 누른 곳과 뗀 곳이 다르면 브라우저는 둘을 감싸는 dialog에서 click을 낸다
    dialog.click();
    expect(onClose).not.toHaveBeenCalled();
  });
});
