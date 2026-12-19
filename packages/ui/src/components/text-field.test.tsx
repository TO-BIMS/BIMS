import { byLabel, changeValue, renderField } from '../tests/render-field';
import { TextField } from './text-field';

describe('TextField', () => {
  it('라벨과 입력이 이어지고 입력값이 폼 값이 된다', () => {
    const { container, getValue } = renderField((control) => (
      <TextField control={control} name="value" label="전화번호" type="tel" required />
    ));
    const input = byLabel(container, '전화번호');
    expect(input.type).toBe('tel');
    changeValue(input, '010-1234-5678');
    expect(getValue()).toBe('010-1234-5678');
  });

  it('에러가 있으면 문구를 보여 주고 aria로 잇는다', () => {
    const { container } = renderField(
      (control) => <TextField control={control} name="value" label="이메일" />,
      { error: '이메일 형식이 올바르지 않아요.' },
    );
    const input = byLabel(container, '이메일');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const error = container.querySelector(`[id="${input.getAttribute('aria-describedby')}"]`);
    expect(error?.textContent).toBe('이메일 형식이 올바르지 않아요.');
  });

  it('disabled면 입력을 막는다', () => {
    const { container } = renderField((control) => (
      <TextField control={control} name="value" label="팀 번호" disabled />
    ));
    expect(byLabel(container, '팀 번호').disabled).toBe(true);
  });

  it('showCount면 라벨 줄에 "n/최대"를 보여 준다', () => {
    const { container } = renderField(
      (control) => (
        <TextField control={control} name="value" label="과정명" maxLength={30} showCount />
      ),
      { defaultValues: { value: '프론트엔드' } },
    );
    expect(container.textContent).toContain('5/30');
  });
});
