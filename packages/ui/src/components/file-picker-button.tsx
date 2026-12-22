import { useRef, type ChangeEvent, type ReactNode } from 'react';

import { Button } from './button';

export type FilePickerButtonProps = {
  /** input accept 값(예: ".jpg,.png") */
  accept: string;
  onSelect: (file: File) => void;
  disabled?: boolean;
  /** 버튼 문구 */
  children: ReactNode;
  /** 오류·안내 문구의 id */
  'aria-describedby'?: string;
};

/** 고른 파일 하나를 바로 넘기는 버튼(폼 밖 입력). 형식·크기 검사와 업로드는 쓰는 화면이 한다 */
export const FilePickerButton = ({
  accept,
  onSelect,
  disabled,
  children,
  'aria-describedby': describedBy,
}: FilePickerButtonProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // 같은 파일을 다시 골라도 change가 나게 비운다
    input.value = '';
    if (file) onSelect(file);
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={handleChange}
        // 키보드 포커스와 이름은 보이는 버튼이 받는다
        tabIndex={-1}
        aria-hidden
        className="sr-only"
      />
      <Button
        variant="secondary"
        disabled={disabled}
        aria-describedby={describedBy}
        onClick={() => inputRef.current?.click()}
      >
        {children}
      </Button>
    </>
  );
};
