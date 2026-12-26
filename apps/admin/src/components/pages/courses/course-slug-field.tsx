import { TextField } from '@repo/ui';
import { useController, type Control } from 'react-hook-form';

import type { CourseFormValues } from '@/lib/schema/courses';

type CourseSlugFieldProps = { control: Control<CourseFormValues>; savedSlug?: string };

export const CourseSlugField = ({ control, savedSlug }: CourseSlugFieldProps) => {
  const { field, fieldState } = useController({ control, name: 'slug' });
  const hasError = fieldState.invalid;

  return (
    <div className="flex flex-col gap-8">
      <TextField
        control={control}
        name="slug"
        label="과정 주소"
        required
        maxLength={50}
        placeholder="예: fe"
        // SPEC: ADM-04 오류가 나면 도움말 자리에 굵은 오류 문구를 보여 준다
        description={hasError ? undefined : '영문 소문자·숫자·하이픈 2~50자'}
        autoComplete="off"
      />
      {!hasError && field.value && (
        <p className="text-13 leading-[18px] break-all text-text-secondary">
          주소 미리보기 <b className="text-text-link">/courses/{field.value}</b>
          {savedSlug && savedSlug !== field.value && (
            <span className="block">현재 주소 /courses/{savedSlug}</span>
          )}
        </p>
      )}
    </div>
  );
};
