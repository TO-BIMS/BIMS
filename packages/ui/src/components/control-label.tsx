import type { ReactNode } from 'react';

type ControlLabelProps = {
  label?: string;
  children: ReactNode;
};

/** RHF 없는 기본 입력(필터) 위의 작은 라벨(시안: 13 bold base-600). 라벨이 없으면 입력만 그린다. @repo/ui 안에서만 쓴다 */
export const ControlLabel = ({ label, children }: ControlLabelProps) => {
  if (!label) return children;

  return (
    <label className="flex flex-col gap-8">
      <span className="text-13 leading-[18px] font-bold text-text-secondary">{label}</span>
      {children}
    </label>
  );
};
