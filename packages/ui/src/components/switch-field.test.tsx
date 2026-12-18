import { byLabel, click, renderField } from '../tests/render-field';
import { SwitchField } from './switch-field';

describe('SwitchField', () => {
  it('누르면 켬/끔이 바뀌고 aria-checked로 알린다', () => {
    const { container, getValue } = renderField(
      (control) => <SwitchField control={control} name="value" label="공개" />,
      { defaultValues: { value: false } },
    );
    const button = byLabel(container, '공개');
    expect(button.getAttribute('role')).toBe('switch');
    click(button);
    expect(getValue()).toBe(true);
    expect(button.getAttribute('aria-checked')).toBe('true');
  });
});
