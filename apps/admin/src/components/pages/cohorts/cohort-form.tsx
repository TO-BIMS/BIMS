'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, buttonVariants, Icon, ModalTemplate, Notice, useModal } from '@repo/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { ModalCancelButton } from '@/components/ui';
import { useCreateCohort, useUpdateCohort } from '@/hooks/cohorts';
import { useCourses } from '@/hooks/courses';
import { useUploadAdminImage } from '@/hooks/uploads';
import { ADMIN_IMAGE_UPLOAD_MESSAGE, HIDDEN_COURSE_MESSAGE } from '@/lib/constants';
import {
  cohortFormSchema,
  type AdminCohortDetail,
  type CohortFormValues,
} from '@/lib/schema/cohorts';
import { isClassPlanChanged, toCohortFormValues, toCohortRequest } from '@/lib/utils/cohorts';

import { CohortInfoSection } from './cohort-info-section';
import { CohortInstructorsSection } from './cohort-instructors-section';
import { CohortOptionsSection } from './cohort-options-section';
import { CohortStaffSection } from './cohort-staff-section';

const isNumberTaken = (error: unknown) =>
  error instanceof ApiError && error.code === 'COHORT_NUMBER_TAKEN';

type CohortFormProps = {
  cohort?: AdminCohortDetail;
  isSuperAdmin: boolean;
  /** 사용자 홈페이지 주소(APP_BASE_URL). 없으면 미리보기를 쓸 수 없다 */
  webUrl?: string;
};

export const CohortForm = ({ cohort, isSuperAdmin, webUrl }: CohortFormProps) => {
  const router = useRouter();
  const { data: courses = [], error: coursesError } = useCourses();
  const createCohort = useCreateCohort();
  // 등록 화면은 id가 없지만 훅은 늘 같은 순서로 불러야 해서 빈 값을 넘긴다(등록에서는 부르지 않음)
  const updateCohort = useUpdateCohort(cohort?.id ?? '');
  const uploadImage = useUploadAdminImage('INSTRUCTOR');
  const saveError = createCohort.error ?? updateCohort.error;
  const form = useForm<CohortFormValues>({
    resolver: zodResolver(cohortFormSchema),
    mode: 'onBlur',
    defaultValues: toCohortFormValues(cohort),
  });
  const { control, handleSubmit, setError, formState } = form;
  const selectedCourseId = useWatch({ control, name: 'courseId' });
  const course = courses.find(({ id }) => id === (cohort?.courseId ?? selectedCourseId));
  // 이미지 업로드는 isSubmitting에 들어 있다
  // 등록에 성공한 뒤 화면이 바뀔 때까지도 막아 두 번 등록되지 않게 한다
  const isSaving =
    formState.isSubmitting ||
    createCohort.isPending ||
    createCohort.isSuccess ||
    updateCohort.isPending;

  /** 새로 고른 이미지를 올린다. 하나라도 실패하면 그 칸에 오류를 붙이고 undefined */
  const uploadInstructors = async (values: CohortFormValues) => {
    const instructors = [];
    for (const [index, { name, imageFile, imageKey }] of values.instructors.entries()) {
      try {
        const key = imageFile ? (await uploadImage.mutateAsync(imageFile)).key : imageKey;
        instructors.push({ name, imageKey: key });
      } catch {
        setError(`instructors.${index}.imageFile`, { message: ADMIN_IMAGE_UPLOAD_MESSAGE });
        return undefined;
      }
    }
    return instructors;
  };

  const handleError = (error: Error) => {
    if (isNumberTaken(error)) setError('number', { message: error.message }, { shouldFocus: true });
    if (!(error instanceof ApiError)) return;
    for (const name of ['classManagerIds', 'adminIds'] as const) {
      const message = error.fields?.[name];
      if (message) setError(name, { message });
    }
  };

  const save = async (formValues: CohortFormValues) => {
    // 잠긴 모집 옵션은 비활성이라 폼 값에서 빠지므로 저장된 값을 그대로 보낸다
    const values = cohort?.optionsLockedAt ? { ...formValues, ...cohort.options } : formValues;
    const instructors = await uploadInstructors(values);
    if (!instructors) return;

    const request = toCohortRequest(values, instructors);
    if (cohort) {
      updateCohort.mutate(request, {
        onSuccess: () => {
          router.push('/cohorts');
          // 저장 전 값으로 그린 이 화면을 버린다. 없으면 뒤로 가기로 돌아왔을 때 옛 값이 보인다
          router.refresh();
        },
        onError: handleError,
      });
      return;
    }
    createCohort.mutate(
      { ...request, courseId: values.courseId },
      {
        onSuccess: ({ id }) => router.push(`/cohorts?created=${id}`),
        onError: handleError,
      },
    );
  };

  const scheduleModal = useModal((close) => {
    const confirm = () => {
      close();
      void handleSubmit(save)();
    };

    return (
      <ModalTemplate
        title="수업 일정 변경"
        description="내일부터의 자동 수업 일정을 다시 만듭니다. 직접 휴강 처리한 자동 일정은 휴강이 풀립니다"
        actions={
          <>
            <Button onClick={confirm}>저장</Button>
            <ModalCancelButton onClick={close} disabled={false} />
          </>
        }
      />
    );
  });

  const submit = async (values: CohortFormValues) => {
    if (cohort && isClassPlanChanged(values, cohort)) {
      scheduleModal.open();
      return;
    }
    await save(values);
  };

  return (
    <div className="flex flex-col gap-24">
      <div className="flex items-end justify-between gap-24">
        <div className="flex flex-col items-start gap-16">
          <Link
            href="/cohorts"
            className={buttonVariants({ variant: 'link', className: 'text-15' })}
          >
            <Icon type="chevron-left" className="size-16" />
            기수 목록
          </Link>
          <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
            {cohort ? '기수 수정' : '기수 등록'}
          </h1>
        </div>
        <div className="flex items-center gap-16">
          {cohort && course?.isVisible === false && (
            <p className="text-13 leading-[18px] text-text-secondary">{HIDDEN_COURSE_MESSAGE}</p>
          )}
          {cohort && course?.isVisible && webUrl ? (
            <a
              href={`${webUrl}${cohort.publicPath}`}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: 'secondary' })}
            >
              상세 페이지 미리보기
            </a>
          ) : (
            <Button variant="secondary" disabled>
              상세 페이지 미리보기
            </Button>
          )}
        </div>
      </div>

      {coursesError && <Notice tone="error" title={coursesError.message} />}
      <CohortInfoSection
        form={form}
        courses={courses}
        course={course}
        isEdit={Boolean(cohort)}
        isEnded={cohort?.status === 'ENDED'}
        isSuperAdmin={isSuperAdmin}
      />
      <div className="grid grid-cols-2 gap-24">
        <CohortOptionsSection control={control} isLocked={Boolean(cohort?.optionsLockedAt)} />
        <CohortStaffSection control={control} cohort={cohort} />
      </div>
      <CohortInstructorsSection form={form} savedCount={cohort?.instructors.length ?? 0} />

      {saveError && !isNumberTaken(saveError) && <Notice tone="error" title={saveError.message} />}
      <div className="flex justify-end gap-8">
        <Button onClick={handleSubmit(submit)} disabled={isSaving}>
          {cohort ? '저장' : '등록'}
        </Button>
        <Link href="/cohorts" className={buttonVariants({ variant: 'outline' })}>
          취소
        </Link>
      </div>
      {scheduleModal.modal}
    </div>
  );
};
