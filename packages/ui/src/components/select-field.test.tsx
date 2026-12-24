import { byLabel, changeValue, renderField } from '../tests/render-field';
import { SelectField } from './select-field';

const options = [
  { value: 'APPLY', label: '수강 신청' },
  { value: 'ETC', label: '기타' },
];

describe('SelectField', () => {
  it('고른 값이 폼 값이 되고, 빈 선택지는 null이다', () => {
    const { container, getValue } = renderField((control) => (
      <SelectField
        control={control}
        name="value"
        label="문의 유형"
        placeholder="선택하세요"
        options={options}
      />
    ));
    const select = container.querySelector('select')!;
    expect(byLabel(container, '문의 유형')).toBe(select);
    expect(select.options[0]?.textContent).toBe('선택하세요');
    changeValue(select, 'ETC');
    expect(getValue()).toBe('ETC');
    changeValue(select, '');
    expect(getValue()).toBeNull();
  });

  it('라벨을 숨겨도 이름이 있고, disabled 선택지는 고를 수 없다', () => {
    const { container } = renderField((control) => (
      <SelectField
        control={control}
        name="value"
        label="수강생"
        hideLabel
        options={[...options, { value: 'TAKEN', label: '심은우 (3팀)', disabled: true }]}
      />
    ));
    const select = container.querySelector('select')!;
    expect(byLabel(container, '수강생')).toBe(select);
    expect(container.querySelector('label')!.className).toBe('sr-only');
    expect([...select.options].map((option) => option.disabled)).toEqual([false, false, true]);
  });

  it('에러가 있으면 aria-invalid와 문구를 보여 준다', () => {
    const { container } = renderField(
      (control) => (
        <SelectField control={control} name="value" label="문의 유형" options={options} />
      ),
      { error: '문의 유형을 선택해 주세요.' },
    );
    expect(container.querySelector('select')?.getAttribute('aria-invalid')).toBe('true');
    expect(container.textContent).toContain('문의 유형을 선택해 주세요.');
  });
});
