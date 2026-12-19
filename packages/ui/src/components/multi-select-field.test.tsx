import { act } from 'react';

import { byLabel, click, renderField } from '../tests/render-field';
import { MultiSelectField } from './multi-select-field';

const staff = [
  { value: 's1', label: '김매니저' },
  { value: 's2', label: '이매니저' },
  { value: 's3', label: '박매니저' },
];

const pressKey = (element: Element, key: string) =>
  act(() => {
    element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  });

describe('MultiSelectField', () => {
  it('목록에서 고른 항목이 칩이 되고, 칩의 ×로 뺀다', () => {
    const { container, getValue } = renderField(
      (control) => (
        <MultiSelectField control={control} name="value" label="담당 매니저" options={staff} />
      ),
      { defaultValues: { value: [] } },
    );
    click(byLabel(container, '담당 매니저'));
    const items = container.querySelectorAll<HTMLElement>('[role="option"]');
    click(items[2]!);
    click(items[0]!);
    expect(getValue()).toEqual(['s1', 's3']);
    click(container.querySelector<HTMLButtonElement>('[aria-label="김매니저 삭제"]')!);
    expect(getValue()).toEqual(['s3']);
  });

  it('화살표·Enter로 고르고 Esc로 닫는다', () => {
    const { container, getValue } = renderField(
      (control) => (
        <MultiSelectField control={control} name="value" label="담당 매니저" options={staff} />
      ),
      { defaultValues: { value: [] } },
    );
    const button = byLabel(container, '담당 매니저');
    click(button);
    const list = container.querySelector('[role="listbox"]')!;
    pressKey(list, 'ArrowDown');
    pressKey(list, 'Enter');
    expect(getValue()).toEqual(['s2']);
    pressKey(list, 'Escape');
    expect(container.querySelector('[role="listbox"]')).toBeNull();
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });
});
