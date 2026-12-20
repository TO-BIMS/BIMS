import { click, renderField } from '../tests/render-field';
import { DayToggleGroupField } from './day-toggle-group-field';

const days = [
  { value: 'MON', label: '월' },
  { value: 'TUE', label: '화' },
  { value: 'SAT', label: '토', disabled: true },
];

describe('DayToggleGroupField', () => {
  it('선택지 순서로 저장하고, 막힌 요일은 고를 수 없다', () => {
    const { container, getValue } = renderField(
      (control) => (
        <DayToggleGroupField control={control} name="value" label="반복 요일" options={days} />
      ),
      { defaultValues: { value: [] } },
    );
    const boxes = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    click(boxes[1]!);
    click(boxes[0]!);
    expect(getValue()).toEqual(['MON', 'TUE']);
    expect(boxes[2]!.disabled).toBe(true);
  });
});
