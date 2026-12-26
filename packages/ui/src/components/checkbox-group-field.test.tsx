import { click, renderField } from '../tests/render-field';
import { CheckboxGroupField } from './checkbox-group-field';

const days = ['월', '화', '수'].map((day) => ({ value: day, label: day }));

describe('CheckboxGroupField', () => {
  it('고른 값을 선택지 순서의 배열로 저장한다', () => {
    const { container, getValue } = renderField((control) => (
      <CheckboxGroupField control={control} name="value" label="수업 요일" options={days} />
    ));
    const boxes = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    click(boxes[2]!);
    click(boxes[0]!);
    expect(getValue()).toEqual(['월', '수']);
    click(boxes[2]!);
    expect(getValue()).toEqual(['월']);
  });
});
