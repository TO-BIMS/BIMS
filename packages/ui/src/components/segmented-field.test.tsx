import { click, renderField } from '../tests/render-field';
import { SegmentedField } from './segmented-field';

const options = [
  { value: 'RECRUITING', label: '모집 중' },
  { value: 'IN_PROGRESS', label: '진행 중' },
];

describe('SegmentedField', () => {
  it('누른 선택지가 값이 되고, 묶음 이름은 라벨이다', () => {
    const { container, getValue } = renderField(
      (control) => (
        <SegmentedField control={control} name="value" label="기수 상태" options={options} />
      ),
      { defaultValues: { value: 'RECRUITING' } },
    );
    const group = container.querySelector('[role="radiogroup"]')!;
    const labelId = group.getAttribute('aria-labelledby')!;
    expect(container.querySelector(`[id="${labelId}"]`)?.textContent).toBe('기수 상태');
    click(container.querySelector<HTMLInputElement>('input[value="IN_PROGRESS"]')!);
    expect(getValue()).toBe('IN_PROGRESS');
  });

  it('disabled면 모든 선택지를 잠근다', () => {
    const { container } = renderField((control) => (
      <SegmentedField control={control} name="value" label="기수 상태" options={options} disabled />
    ));
    const radios = [...container.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    expect(radios.every((radio) => radio.disabled)).toBe(true);
  });
});
