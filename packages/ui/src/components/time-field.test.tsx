import { byLabel, changeValue, renderField } from '../tests/render-field';
import { TimeField } from './time-field';

describe('TimeField', () => {
  it("값은 'HH:mm'이고 에러를 잇는다", () => {
    const { container, getValue } = renderField(
      (control) => <TimeField control={control} name="value" label="수업 종료 시간" />,
      { error: '종료 시간은 시작 시간보다 늦어야 해요.' },
    );
    const input = byLabel(container, '수업 종료 시간');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    changeValue(input, '18:00');
    expect(getValue()).toBe('18:00');
  });
});
