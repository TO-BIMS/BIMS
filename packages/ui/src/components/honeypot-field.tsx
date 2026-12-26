import { useId } from 'react';
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

export type HoneypotFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
};

/** 공개 폼의 숨은 입력(00번 "공개 POST 보호"). 사람에게 보이지 않고 스크린리더·탭 이동에서도 빠진다 */
export const HoneypotField = <T extends FieldValues>({ control, name }: HoneypotFieldProps<T>) => {
  const { field } = useController({ control, name });
  const id = useId();

  return (
    <div aria-hidden="true" className="sr-only">
      <label htmlFor={id}>웹사이트</label>
      <input
        id={id}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        {...field}
        value={field.value ?? ''}
      />
    </div>
  );
};
