import { byLabel, changeValue, renderField } from '../tests/render-field';
import { DateTimeField } from './date-time-field';

describe('DateTimeField', () => {
  it('KST로 보여 주고 UTC IsoDateTime으로 저장하며, 비우면 null이다', () => {
    const { container, getValue } = renderField(
      (control) => <DateTimeField control={control} name="value" label="모집 마감" />,
      { defaultValues: { value: '2027-01-05T10:00:00.000Z' } },
    );
    const input = byLabel(container, '모집 마감');
    expect(input.value).toBe('2027-01-05T19:00');
    changeValue(input, '2027-01-01T08:30');
    expect(getValue()).toBe('2026-12-31T23:30:00.000Z');
    changeValue(input, '');
    expect(getValue()).toBeNull();
  });
});
