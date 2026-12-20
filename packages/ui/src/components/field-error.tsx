import { Icon } from './icon';

type FieldErrorProps = {
  /** 입력칸의 aria-describedby가 가리킬 id */
  id?: string;
  message?: string;
};

/** 입력 오류 문구 (Figma WEB-09 오류 화면: 빨간 ⓘ 아이콘 + 빨간 글자). 문구가 없으면 그리지 않는다 */
export const FieldError = ({ id, message }: FieldErrorProps) => {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-4 text-13 leading-[18px] font-semibold text-status-error-fg"
    >
      <Icon type="alert-circle" className="mt-1 size-16 shrink-0" />
      {message}
    </p>
  );
};
