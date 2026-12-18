import { act } from 'react';

import { renderField } from '../tests/render-field';
import { ImageField } from './image-field';

describe('ImageField', () => {
  it('저장된 이미지가 있으면 미리 보고, 새 파일을 고르면 그 파일로 바꾼다', () => {
    URL.createObjectURL = () => 'blob:preview';
    URL.revokeObjectURL = () => {};
    const { container, getValue } = renderField((control) => (
      <ImageField
        control={control}
        name="value"
        label="프로필 이미지"
        accept="image/*"
        previewUrl="https://cdn/x.webp"
      />
    ));
    expect(container.querySelector('img')?.getAttribute('src')).toBe('https://cdn/x.webp');
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    const file = new File(['x'], 'me.png', { type: 'image/png' });
    act(() => {
      Object.defineProperty(input, 'files', { value: [file], configurable: true });
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(getValue()).toBe(file);
    expect(container.querySelector('img')?.getAttribute('src')).toBe('blob:preview');
  });
});
