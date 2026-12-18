import { renderField } from '../tests/render-field';
import { HoneypotField } from './honeypot-field';

describe('HoneypotField', () => {
  it('보조기기·탭 이동에서 빠진다', () => {
    const { container } = renderField((control) => (
      <HoneypotField control={control} name="value" />
    ));
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
    expect(container.querySelector('input')?.tabIndex).toBe(-1);
  });
});
