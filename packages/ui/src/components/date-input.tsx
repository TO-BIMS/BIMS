import type { Ref } from 'react';

import { fieldControlClass, type FieldSize } from '../lib/field-control-class';
import { ControlLabel } from './control-label';

export type DateInputProps = {
  /** 'YYYY-MM-DD'(00번 IsoDate). 비었으면 빈 문자열 */
  value: string;
  onChange: (value: string) => void;
  /** 화면 안내용 범위. 판단은 서버가 한다 */
  min?: string;
  max?: string;
  size?: FieldSize;
  /** 위쪽 작은 라벨(목록 필터). 폼에서는 DateField의 라벨을 쓴다 */
  label?: string;
  disabled?: boolean;
  id?: string;
  name?: string;
  onBlur?: () => void;
  ref?: Ref<HTMLInputElement>;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

/** RHF 없는 날짜 입력(브라우저 기본 달력). 목록 필터에 바로 쓰고, DateField가 이 위에 라벨·에러를 얹는다 */
export const DateInput = ({ onChange, size, label, ...inputProps }: DateInputProps) => (
  <ControlLabel label={label}>
    <input
      type="date"
      {...inputProps}
      onChange={(event) => onChange(event.target.value)}
      className={fieldControlClass(size)}
    />
  </ControlLabel>
);
