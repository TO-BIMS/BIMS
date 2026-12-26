import { byLabel, changeValue, renderField } from '../tests/render-field';
import { TextareaField } from './textarea-field';

describe('TextareaField', () => {
  it('글자 수를 "n/최대"로 보여 준다', () => {
    const { container } = renderField((control) => (
      <TextareaField control={control} name="value" label="문의 내용" maxLength={1000} />
    ));
    const textarea = container.querySelector('textarea')!;
    expect(byLabel(container, '문의 내용')).toBe(textarea);
    changeValue(textarea, '안녕하세요');
    expect(container.textContent).toContain('5/1000');
  });
});
