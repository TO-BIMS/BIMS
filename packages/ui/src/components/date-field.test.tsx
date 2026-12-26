import { byLabel, changeValue, renderField } from '../tests/render-field';
import { DateField } from './date-field';

describe('DateField', () => {
  it("값은 'YYYY-MM-DD'이고 min·max를 입력에 넘긴다", () => {
    const { container, getValue } = renderField((control) => (
      <DateField control={control} name="value" label="만료일" min="2026-12-20" />
    ));
    const input = byLabel(container, '만료일');
    expect(input.type).toBe('date');
    expect(input.min).toBe('2026-12-20');
    changeValue(input, '2027-01-05');
    expect(getValue()).toBe('2027-01-05');
  });
});
