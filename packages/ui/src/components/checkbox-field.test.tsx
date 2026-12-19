import { byLabel, click, renderField } from '../tests/render-field';
import { CheckboxField } from './checkbox-field';

describe('CheckboxField', () => {
  it('체크하면 true가 되고 에러 문구를 잇는다', () => {
    const { container, getValue } = renderField(
      (control) => <CheckboxField control={control} name="value" label="동의합니다" required />,
      { error: '동의해 주세요.' },
    );
    const checkbox = byLabel(container, '동의합니다');
    expect(checkbox.getAttribute('aria-invalid')).toBe('true');
    click(checkbox);
    expect(getValue()).toBe(true);
  });
});
