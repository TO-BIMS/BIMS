import { useEffect, type ReactNode } from 'react';
import { useForm, useWatch, type Control, type FieldValues } from 'react-hook-form';

type FieldStoryFormProps = {
  children: (control: Control<FieldValues>) => ReactNode;
  defaultValues?: FieldValues;
  /** 'value' 필드에 넣어 볼 에러 문구 */
  error?: string;
};

/** 공용 필드 stories용 폼: 필드 하나와 지금 값을 보여 준다. stories에서만 쓴다 */
export const FieldStoryForm = ({ children, defaultValues, error }: FieldStoryFormProps) => {
  const form = useForm<FieldValues>({ defaultValues });
  const value: unknown = useWatch({ control: form.control, name: 'value' });

  useEffect(() => {
    if (error) form.setError('value', { message: error });
  }, [error, form]);

  return (
    <form noValidate className="flex w-480 flex-col gap-16">
      {children(form.control)}
      <output className="text-12 text-text-secondary">
        값: {value instanceof File ? `File(${value.name})` : JSON.stringify(value)}
      </output>
    </form>
  );
};
