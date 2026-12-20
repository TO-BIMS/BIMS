import { click, renderField } from '../tests/render-field';
import { RadioGroupField } from './radio-group-field';

describe('RadioGroupField', () => {
  it('제목(legend)과 고른 값을 다룬다', () => {
    const { container, getValue } = renderField(
      (control) => (
        <RadioGroupField
          control={control}
          name="value"
          label="역할"
          options={[
            { value: 'admin', label: 'admin' },
            { value: 'manager', label: 'manager' },
          ]}
        />
      ),
      { defaultValues: { value: 'admin' } },
    );
    expect(container.querySelector('legend')?.textContent).toBe('역할');
    const radios = container.querySelectorAll<HTMLInputElement>('input[type="radio"]');
    expect(radios[0]?.checked).toBe(true);
    click(radios[1]!);
    expect(getValue()).toBe('manager');
  });
});
