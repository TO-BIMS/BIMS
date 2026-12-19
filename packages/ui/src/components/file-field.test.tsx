import { act } from 'react';

import { click, renderField } from '../tests/render-field';
import { FileField } from './file-field';

const chooseFile = (input: HTMLInputElement, file: File) =>
  act(() => {
    Object.defineProperty(input, 'files', { value: [file], configurable: true });
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });

describe('FileField', () => {
  it('고른 파일이 값이 되고 이름·크기를 보여 주며, 삭제하면 null이다', () => {
    const { container, getValue } = renderField((control) => (
      <FileField control={control} name="value" label="포트폴리오" accept=".pdf,.docx" />
    ));
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    const file = new File(['x'.repeat(2 * 1024 * 1024)], 'portfolio.pdf');
    chooseFile(input, file);
    expect(getValue()).toBe(file);
    expect(container.textContent).toContain('portfolio.pdf');
    expect(container.textContent).toContain('2.0MB');
    click(container.querySelector<HTMLButtonElement>('[aria-label="선택한 파일 삭제"]')!);
    expect(getValue()).toBeNull();
  });

  it('끌어다 놓으면 첫 파일만 값이 된다', () => {
    const { container, getValue } = renderField((control) => (
      <FileField control={control} name="value" label="포트폴리오" accept=".pdf" />
    ));
    const first = new File(['a'], 'first.pdf');
    const zone = container.querySelector('input[type="file"] + div')!;
    act(() => {
      const event = new Event('drop', { bubbles: true });
      Object.defineProperty(event, 'dataTransfer', {
        value: { files: [first, new File(['b'], 'second.pdf')] },
      });
      zone.dispatchEvent(event);
    });
    expect(getValue()).toBe(first);
  });
});
