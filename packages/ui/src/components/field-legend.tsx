type FieldLegendProps = {
  label: string;
  required?: boolean;
};

/** 라디오·체크박스 묶음(fieldset)의 제목 + "(필수)" 표시. FieldLabel과 같은 모양. @repo/ui 필드 안에서만 쓴다 */
export const FieldLegend = ({ label, required }: FieldLegendProps) => (
  <legend className="mb-6 text-14 leading-[20px] font-bold text-text-primary">
    {label}
    {required && <span className="ml-4 text-12 font-normal text-text-link">(필수)</span>}
  </legend>
);
