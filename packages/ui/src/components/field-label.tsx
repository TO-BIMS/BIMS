type FieldLabelProps = {
  htmlFor: string;
  label: string;
  required?: boolean;
  /** 화면에서 숨긴다(스크린리더에는 읽힘) */
  hidden?: boolean;
};

/** 공용 필드의 라벨 + "(필수)" 표시(시안: 15 bold, (필수) 13). @repo/ui 필드 안에서만 쓴다 */
export const FieldLabel = ({ htmlFor, label, required, hidden }: FieldLabelProps) => (
  <label
    htmlFor={htmlFor}
    className={hidden ? 'sr-only' : 'text-15 leading-[22px] font-bold text-text-primary'}
  >
    {label}
    {required && <span className="ml-4 text-13 font-normal text-text-link">(필수)</span>}
  </label>
);
