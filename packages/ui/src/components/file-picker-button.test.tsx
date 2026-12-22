import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { FilePickerButton } from './file-picker-button';

const onSelect = vi.fn();
let container: HTMLDivElement;
let root: Root;

const render = (disabled = false) => {
  act(() =>
    root.render(
      <FilePickerButton accept=".png" onSelect={onSelect} disabled={disabled}>
        이미지 변경
      </FilePickerButton>,
    ),
  );
  return {
    input: container.querySelector('input')!,
    button: container.querySelector('button')!,
  };
};
const choose = (input: HTMLInputElement, files: File[]) =>
  act(() => {
    Object.defineProperty(input, 'files', { value: files, configurable: true });
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  onSelect.mockReset();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('FilePickerButton', () => {
  const file = new File(['x'], 'me.png', { type: 'image/png' });

  it('버튼을 누르면 파일 선택 창을 열고, 고른 파일을 넘긴다', () => {
    const { input, button } = render();
    const openPicker = vi.spyOn(input, 'click');
    act(() => button.click());
    expect(openPicker).toHaveBeenCalledTimes(1);

    choose(input, [file]);
    expect(onSelect.mock.calls).toEqual([[file]]);
  });

  it('고른 뒤 입력값을 비워 같은 파일을 다시 고를 수 있다', () => {
    const { input } = render();
    const setValue = vi.fn();
    Object.defineProperty(input, 'value', { set: setValue, configurable: true });

    choose(input, [file]);
    choose(input, [file]);
    expect(setValue.mock.calls).toEqual([[''], ['']]);
    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  it('선택을 취소하면 아무것도 부르지 않는다', () => {
    choose(render().input, []);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('비활성이면 파일 선택 창을 열지 않는다', () => {
    const { input, button } = render(true);
    const openPicker = vi.spyOn(input, 'click');
    act(() => button.click());
    expect(openPicker).not.toHaveBeenCalled();
  });
});
