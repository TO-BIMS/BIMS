import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { ModalTemplate } from './modal-template';
import { useModal } from './use-modal';

let container: HTMLDivElement;
let root: Root;

type TestPageProps = { title: string; description?: string; isPending?: boolean };

const TestPage = ({ title, description, isPending }: TestPageProps) => {
  const { open, modal } = useModal((close) => (
    <ModalTemplate
      title={title}
      description={description}
      isPending={isPending}
      actions={<button onClick={close}>닫기</button>}
    >
      <textarea aria-label="입력" />
    </ModalTemplate>
  ));
  return (
    <>
      <button onClick={open}>열기</button>
      {modal}
    </>
  );
};

const render = (title: string, description?: string, isPending?: boolean) =>
  act(() =>
    root.render(<TestPage title={title} description={description} isPending={isPending} />),
  );
const findDialog = () => document.querySelector('dialog');
const openModal = () => {
  act(() => container.querySelector('button')!.click());
  return findDialog()!;
};

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom에 없는 <dialog> 모달 메서드만 흉내 낸다
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
});
beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  render('제목', '안내문');
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('useModal 바깥 클릭', () => {
  it('배경을 누르고 떼면 닫힌다', () => {
    const dialog = openModal();
    act(() => {
      dialog.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      dialog.click();
    });
    expect(findDialog()).toBeNull();
  });

  it('입력칸에서 드래그하다 배경에서 떼면 닫히지 않는다', () => {
    const dialog = openModal();
    act(() => {
      dialog
        .querySelector('textarea')!
        .dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      // 누른 곳과 뗀 곳이 다르면 브라우저는 둘을 감싸는 dialog에서 click을 낸다
      dialog.click();
    });
    expect(findDialog()).toBe(dialog);
  });
});

describe('useModal 열기·닫기', () => {
  it('Esc로 브라우저가 창을 닫으면(close 이벤트) 내용도 없앤다', () => {
    const dialog = openModal();
    expect(dialog.open).toBe(true);
    act(() => {
      dialog.dispatchEvent(new Event('close'));
    });
    expect(findDialog()).toBeNull();
  });

  it('열린 동안 부모가 바뀌면 내용도 바뀌고 입력값은 남는다', () => {
    const dialog = openModal();
    dialog.querySelector('textarea')!.value = '입력한 글';
    render('바뀐 제목');
    expect(findDialog()).toBe(dialog);
    expect(dialog.querySelector('h2')!.textContent).toBe('바뀐 제목');
    expect(dialog.querySelector('textarea')!.value).toBe('입력한 글');
  });

  it('닫고 다시 열면 입력값이 비어 있다', () => {
    const dialog = openModal();
    dialog.querySelector('textarea')!.value = '입력한 글';
    act(() => dialog.querySelector('button')!.click());
    expect(findDialog()).toBeNull();
    expect(openModal().querySelector('textarea')!.value).toBe('');
  });
});

describe('요청 처리 중인 모달', () => {
  const pressBackdrop = (dialog: HTMLElement) =>
    act(() => {
      dialog.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      dialog.click();
    });
  /** Esc를 누르면 브라우저가 먼저 보내는 cancel 이벤트. 막지 않았으면 true */
  const pressEsc = (dialog: HTMLElement) =>
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));

  it('처리 중에는 바깥 클릭과 Esc로 닫히지 않고, 끝나면 다시 닫힌다', () => {
    const dialog = openModal();
    expect(pressEsc(dialog)).toBe(true);

    render('제목', '안내문', true);
    expect(dialog.getAttribute('closedby')).toBe('none');
    pressBackdrop(dialog);
    expect(findDialog()).toBe(dialog);
    expect(pressEsc(dialog)).toBe(false);

    render('제목', '안내문', false);
    expect(dialog.hasAttribute('closedby')).toBe(false);
    expect(pressEsc(dialog)).toBe(true);
    pressBackdrop(dialog);
    expect(findDialog()).toBeNull();
  });
});

describe('ModalTemplate 이름 연결', () => {
  const textOf = (dialog: Element, attribute: string) =>
    document.getElementById(dialog.getAttribute(attribute) ?? '')?.textContent;

  it('dialog에 제목과 안내문을 연결하고, 안내문이 없어지면 연결도 지운다', () => {
    const dialog = openModal();
    expect(textOf(dialog, 'aria-labelledby')).toBe('제목');
    expect(textOf(dialog, 'aria-describedby')).toBe('안내문');
    render('제목');
    expect(textOf(dialog, 'aria-labelledby')).toBe('제목');
    expect(dialog.hasAttribute('aria-describedby')).toBe(false);
  });
});
