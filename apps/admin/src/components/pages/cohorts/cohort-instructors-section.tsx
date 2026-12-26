import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Button } from '@repo/ui';
import { useFieldArray, type UseFormReturn } from 'react-hook-form';

import type { CohortFormValues } from '@/lib/schema/cohorts';

import { CohortInstructorRow } from './cohort-instructor-row';

const INSTRUCTOR_MAX = 10;
const NEW_INSTRUCTOR = { name: '', imageFile: null, imageKey: '', imageUrl: '', imageError: '' };

const SCREEN_READER_INSTRUCTIONS = {
  draggable:
    '스페이스를 눌러 강사를 잡고, 방향키로 옮긴 뒤 스페이스로 놓습니다. Esc를 누르면 취소합니다.',
};

type CohortInstructorsSectionProps = {
  form: UseFormReturn<CohortFormValues>;
  /** 저장된 강사 수. 저장된 이미지의 비율은 이 수로 안다 */
  savedCount: number;
};

export const CohortInstructorsSection = ({ form, savedCount }: CohortInstructorsSectionProps) => {
  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: 'instructors',
  });
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const isSingle = fields.length === 1;

  const getIndex = (id: UniqueIdentifier) => fields.findIndex((field) => field.id === id);
  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) move(getIndex(active.id), getIndex(over.id));
  };
  const announcements: Announcements = {
    onDragStart: ({ active }) => `${getIndex(active.id) + 1}번 강사를 잡았습니다.`,
    // 잡은 직후에도 제자리 위에 있다고 불려서, 그때는 잡았다는 문구를 유지한다
    onDragOver: ({ active, over }) => {
      if (!over) return undefined;
      const position = getIndex(over.id) + 1;
      return over.id === active.id
        ? `${position}번 강사를 잡았습니다.`
        : `${position}번 자리로 옮겼습니다.`;
    },
    onDragEnd: ({ active, over }) => `${getIndex(over?.id ?? active.id) + 1}번 자리에 놓았습니다.`,
    onDragCancel: () => '순서 변경을 취소했습니다.',
  };

  return (
    <section className="flex flex-col gap-16 rounded-lg border-1 border-border-default bg-bg-surface p-28">
      <div className="flex items-center justify-between">
        <h2 className="text-17 leading-[26px] font-bold text-text-primary">강사진</h2>
        <Button
          variant="secondary"
          size="sm"
          disabled={fields.length >= INSTRUCTOR_MAX}
          onClick={() => append(NEW_INSTRUCTOR)}
        >
          + 강사 추가
        </Button>
      </div>
      <p className="text-13 leading-[18px] text-text-secondary">
        강사 이름과 소개 이미지를 등록합니다. 드래그해서 순서를 바꿀 수 있습니다. 이미지:
        jpg·png·webp, 긴 변 1920px·짧은 변 1080px 이하, 10MB 이하
        <br />
        강사가 1명이면 16:9(권장 1920×1080), 2명 이상이면 3:4(권장 1080×1440) 비율이어야 합니다.
      </p>
      <DndContext
        id="instructor-order"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        accessibility={{
          announcements,
          screenReaderInstructions: SCREEN_READER_INSTRUCTIONS,
        }}
      >
        <SortableContext items={fields.map(({ id }) => id)} strategy={verticalListSortingStrategy}>
          <ol className="flex flex-col gap-12">
            {fields.map(({ id }, index) => (
              <CohortInstructorRow
                key={id}
                form={form}
                id={id}
                index={index}
                isSingle={isSingle}
                isSavedRatioValid={isSingle === (savedCount === 1)}
                onRemove={() => remove(index)}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
    </section>
  );
};
