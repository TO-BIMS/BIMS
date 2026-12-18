import type { Ref } from 'react';

export type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
  onBlur?: () => void;
  ref?: Ref<HTMLButtonElement>;
  /** 라벨이 화면에 없을 때(표 안의 활성 토글 등) 이름 */
  'aria-label'?: string;
  'aria-describedby'?: string;
};

/** RHF 없는 켬/끔 스위치. 표 안에서 바로 저장하는 토글에 쓰고, SwitchField가 이 위에 라벨을 얹는다 */
export const Switch = ({ checked, onChange, ...buttonProps }: SwitchProps) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    {...buttonProps}
    onClick={() => onChange(!checked)}
    className="group inline-flex h-24 w-44 shrink-0 items-center rounded-full bg-base-300 p-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-brand disabled:opacity-50 aria-checked:bg-action-primary"
  >
    <span className="size-20 rounded-full bg-white transition-transform group-aria-checked:translate-x-20" />
  </button>
);
