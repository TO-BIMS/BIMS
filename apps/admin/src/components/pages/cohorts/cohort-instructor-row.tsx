import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { IMAGE_RATIO_MISMATCH_MESSAGE } from '@repo/db/constants';
import { Button, Icon, ImageField, TextField } from '@repo/ui';
import { useEffect } from 'react';
import { useWatch, type UseFormReturn } from 'react-hook-form';

import { ADMIN_IMAGE_TYPES } from '@/lib/constants';
import type { CohortFormValues } from '@/lib/schema/cohorts';
import { validateInstructorImage } from '@/lib/utils/image';

type CohortInstructorRowProps = {
  form: UseFormReturn<CohortFormValues>;
  id: string;
  index: number;
  isSingle: boolean;
  /** 저장된 이미지가 지금 강사 수의 비율과 맞는지 */
  isSavedRatioValid: boolean;
  onRemove: () => void;
};

export const CohortInstructorRow = ({
  form,
  id,
  index,
  isSingle,
  isSavedRatioValid,
  onRemove,
}: CohortInstructorRowProps) => {
  const { control, getValues, setValue, trigger } = form;
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const { imageFile, imageKey, imageUrl } = useWatch({ control, name: `instructors.${index}` });

  // SPEC: ADM-05 PM 결정(2026-12-24) 강사 수가 1명 ↔ 2명 이상으로 바뀌면 이미지 비율을 다시 본다
  useEffect(() => {
    let isStale = false;
    const check = async () => {
      let message = '';
      if (imageFile) message = (await validateInstructorImage(imageFile, isSingle)) ?? '';
      else if (imageKey && !isSavedRatioValid) message = IMAGE_RATIO_MISMATCH_MESSAGE;
      if (isStale || getValues(`instructors.${index}.imageError`) === message) return;
      setValue(`instructors.${index}.imageError`, message);
      void trigger(`instructors.${index}.imageFile`);
    };
    void check();
    return () => {
      isStale = true;
    };
  }, [imageFile, imageKey, index, isSingle, isSavedRatioValid, getValues, setValue, trigger]);

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className="flex items-center gap-16 rounded-lg border-1 border-border-default bg-bg-surface p-16"
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`${index + 1}번 강사 순서 변경`}
        className="cursor-grab touch-none p-8 text-text-secondary"
      >
        <Icon type="drag-handle" className="size-16" />
      </button>
      <span className="text-14 font-bold text-text-link">{index + 1}</span>
      <div className="w-220 shrink-0">
        <TextField
          control={control}
          name={`instructors.${index}.name`}
          label="강사 이름"
          required
          maxLength={20}
          autoComplete="off"
        />
      </div>
      <div className="min-w-0 flex-1">
        <ImageField
          control={control}
          name={`instructors.${index}.imageFile`}
          label="소개 이미지"
          required
          accept={ADMIN_IMAGE_TYPES.join(',')}
          previewUrl={imageUrl}
          previewClassName={isSingle ? 'h-90 w-160' : 'h-120 w-90'}
        />
      </div>
      <Button variant="dangerOutline" size="table" onClick={onRemove}>
        강사 삭제
      </Button>
    </li>
  );
};
