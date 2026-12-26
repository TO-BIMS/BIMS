import { act, useEffect, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { useForm, type Control, type FieldValues, type UseFormReturn } from 'react-hook-form';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// 공용 필드 테스트용: useForm 하나에 필드 하나를 그리고, 값 읽기·에러 넣기를 돌려준다
type Options = { defaultValues?: FieldValues; error?: string };

export const renderField = (
  renderChildren: (control: Control<FieldValues>) => ReactNode,
  { defaultValues = {}, error }: Options = {},
) => {
  let form: UseFormReturn<FieldValues> | undefined;
  const Harness = () => {
    const created = useForm<FieldValues>({ defaultValues });
    form = created;
    useEffect(() => {
      if (error) created.setError('value', { message: error });
    }, [created]);
    return <form>{renderChildren(created.control)}</form>;
  };

  const container = document.createElement('div');
  document.body.append(container);
  act(() => createRoot(container).render(<Harness />));

  return { container, getValue: () => form?.getValues('value') };
};

// React가 값 변경을 알아차리도록 네이티브 setter로 값을 넣고 이벤트를 보낸다
export const changeValue = (
  element: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  value: string,
) => {
  const prototype = Object.getPrototypeOf(element) as object;
  const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
  act(() => {
    setter?.call(element, value);
    element.dispatchEvent(
      new Event(element.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }),
    );
  });
};

export const click = (element: HTMLElement) => act(() => element.click());

// 라벨 글자로 연결된 입력을 찾는다(htmlFor·id 연결 확인을 겸한다)
export const byLabel = (container: HTMLElement, text: string) => {
  const label = [...container.querySelectorAll('label')].find((el) =>
    el.textContent?.startsWith(text),
  );
  return container.querySelector<HTMLInputElement>(`[id="${label?.htmlFor}"]`)!;
};
