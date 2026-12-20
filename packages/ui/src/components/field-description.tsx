import { cn } from '../lib/cn';

type FieldDescriptionProps = {
  id: string;
  text?: string;
  /** 에러 문구 대신 안내 문구를 빨갛게 보여 줄 때 */
  invalid?: boolean;
};

/** 입력 아래 안내 문구. 문구가 없으면 그리지 않는다. @repo/ui 필드 안에서만 쓴다 */
export const FieldDescription = ({ id, text, invalid }: FieldDescriptionProps) => {
  if (!text) return null;

  return (
    <p
      id={id}
      className={cn(
        'text-13 leading-[18px]',
        invalid ? 'text-status-error-fg' : 'text-text-secondary',
      )}
    >
      {text}
    </p>
  );
};
