import { act } from 'react';
import { createRoot } from 'react-dom/client';

import '../tests/render-field';

import { FieldError } from './field-error';

describe('FieldError', () => {
  it('문구가 없으면 그리지 않고, 있으면 alert로 보여 준다', () => {
    const container = document.createElement('div');
    const root = createRoot(container);
    act(() => root.render(<FieldError id="e" />));
    expect(container.innerHTML).toBe('');
    act(() => root.render(<FieldError id="e" message="이메일을 입력해 주세요." />));
    expect(container.querySelector('[role="alert"]')?.textContent).toBe('이메일을 입력해 주세요.');
  });
});
