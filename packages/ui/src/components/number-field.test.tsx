import { byLabel, changeValue, renderField } from '../tests/render-field';
import { NumberField } from './number-field';

describe('NumberField', () => {
  it('입력은 number, 비우면 null이 되고 단위 글을 보여 준다', () => {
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
    expect(getValue()).toBeNull();
    expect(container.textContent).toContain('% 미만');
  });

  it('기본값이 있어도 비우면 빈 칸으로 남는다', () => {
    const { container } = renderField(
      (control) => <NumberField control={control} name="value" label="진척률" />,
      { defaultValues: { value: 20 } },
    );
    const input = byLabel(container, '진척률');
    changeValue(input, '');
    expect(input.value).toBe('');
  });
});
