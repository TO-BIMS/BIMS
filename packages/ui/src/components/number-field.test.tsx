import { byLabel, changeValue, renderField } from '../tests/render-field';
import { NumberField } from './number-field';

describe('NumberField', () => {
  it('입력은 number, 비우면 undefined가 되고 단위 글을 보여 준다', () => {
    const { container, getValue } = renderField((control) => (
      <NumberField
        control={control}
        name="value"
        label="최소 출석률"
        min={1}
        max={100}
        suffix="% 미만"
      />
    ));
    const input = byLabel(container, '최소 출석률');
    changeValue(input, '80');
    expect(getValue()).toBe(80);
    changeValue(input, '');
    expect(getValue()).toBeUndefined();
    expect(container.textContent).toContain('% 미만');
  });
});
