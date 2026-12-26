'use client';

import { Button, FieldError, ModalTemplate, useModal } from '@repo/ui';
import { useRouter } from 'next/navigation';

import { ModalCancelButton } from '@/components/ui';
import { useDeleteCourse } from '@/hooks/courses';
import type { AdminCourse } from '@/lib/schema/courses';

type CourseDeleteBoxProps = { course: AdminCourse; disabled: boolean };

export const CourseDeleteBox = ({ course, disabled }: CourseDeleteBoxProps) => {
  const router = useRouter();
  const { mutate, reset, isPending, error } = useDeleteCourse();
  const hasCohorts = course.cohortCount > 0;

  const { open, modal } = useModal((close) => (
    <ModalTemplate
      isPending={isPending}
      title="과정 삭제"
      description={`${course.name} 과정을 삭제하시겠습니까? 되돌릴 수 없습니다.`}
      actions={
        <>
          <Button
            variant="danger"
            onClick={() => mutate(course.id, { onSuccess: () => router.push('/courses') })}
            disabled={isPending}
          >
            삭제
          </Button>
          <ModalCancelButton onClick={close} disabled={isPending} />
        </>
      }
    >
      <FieldError message={error?.message} />
    </ModalTemplate>
  ));

  const openConfirm = () => {
    reset();
    open();
  };

  return (
    <div className="flex items-center gap-12 rounded-md bg-bg-subtle p-16">
      <Button variant="dangerOutline" disabled={hasCohorts || disabled} onClick={openConfirm}>
        과정 삭제
      </Button>
      {hasCohorts && (
        <p className="text-13 leading-[18px] text-text-secondary">
          기수가 있는 과정은 삭제할 수 없습니다. 비공개로 전환할 수 있습니다.
        </p>
      )}
      {modal}
    </div>
  );
};
