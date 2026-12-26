import { byLabel, changeValue, renderField } from '../tests/render-field';
import { DateRangeField } from './date-range-field';

describe('DateRangeField', () => {
  it('시작일·종료일을 각각의 필드 이름에 저장한다', () => {
    const { container, getValue } = renderField(
      (control) => (
        <DateRangeField
          control={control}
          startName="value.start"
          endName="value.end"
          label="기수 기간"
        />
      ),
      { defaultValues: { value: { start: '', end: '' } } },
    );
    changeValue(byLabel(container, '기수 기간'), '2027-01-05');
    changeValue(container.querySelector('[aria-label="기수 기간 종료일"]')!, '2027-06-30');
    expect(getValue()).toEqual({ start: '2027-01-05', end: '2027-06-30' });
  });
});
