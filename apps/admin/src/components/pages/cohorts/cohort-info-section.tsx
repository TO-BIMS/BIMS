import { COHORT_STATUSES, WEEKDAYS } from '@repo/db/constants';
import {
  CheckboxGroupField,
  DateRangeField,
  NumberField,
  SelectField,
  TextField,
  TimeField,
} from '@repo/ui';
import { useEffect } from 'react';
import { useWatch, type UseFormReturn } from 'react-hook-form';

import { COHORT_STATUS_SHORT_LABELS } from '@/lib/constants';
import type { CohortFormValues } from '@/lib/schema/cohorts';
import type { AdminCourse } from '@/lib/schema/courses';

const DAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'];
const DAY_OPTIONS = WEEKDAYS.map((value, index) => ({ value, label: DAY_LABELS[index]! }));

type CohortInfoSectionProps = {
  form: UseFormReturn<CohortFormValues>;
  courses: AdminCourse[];
  course?: AdminCourse;
  isEdit: boolean;
  isEnded: boolean;
  isSuperAdmin: boolean;
};

export const CohortInfoSection = ({
  form,
  courses,
  course,
  isEdit,
  isEnded,
  isSuperAdmin,
}: CohortInfoSectionProps) => {
  const { control, formState, getFieldState, getValues, trigger } = form;
  const savedStartDate = formState.defaultValues?.startDate;
  const number = useWatch({ control, name: 'number' });
  const [recruitStart, startDate, classStart] = useWatch({
    control,
    name: ['recruitStart', 'startDate', 'classStart'],
  });

  // 시작 값을 고쳐 순서가 맞으면 종료 칸에 남은 오류도 지운다
  useEffect(() => {
    for (const name of ['recruitEnd', 'endDate', 'classEnd'] as const) {
      if (getFieldState(name).invalid) void trigger(name);
    }
  }, [recruitStart, startDate, classStart, getFieldState, trigger]);

  // 모집 마감일을 먼저 넣고 개강일을 나중에 골라도 저장 전에 알려 준다. 화면을 열 때는 검사하지 않는다
  useEffect(() => {
    if (startDate !== savedStartDate && getValues('recruitEnd')) void trigger('recruitEnd');
  }, [startDate, savedStartDate, getValues, trigger]);

  // SPEC: 04 PM 결정(2026-12-24) "종료"는 super_admin만 고를 수 있다
  const statusOptions = COHORT_STATUSES.filter((value) => value !== 'ENDED' || isSuperAdmin).map(
    (value) => ({ value, label: COHORT_STATUS_SHORT_LABELS[value] }),
  );

  return (
    <section className="flex flex-col gap-24 rounded-lg border-1 border-border-default bg-bg-surface p-28">
      <h2 className="text-17 leading-[26px] font-bold text-text-primary">기수 정보</h2>
      <div className="grid grid-cols-2 gap-40">
        <div className="flex min-w-0 flex-col gap-20">
          <SelectField
            control={control}
            name="courseId"
            label="과정"
            required
            placeholder="과정을 선택해 주세요"
            options={courses.map(({ id, code, name }) => ({
              value: id,
              label: `${code} · ${name}`,
            }))}
            disabled={isEdit}
          />
          <TextField
            control={control}
            name="name"
            label="기수명"
            required
            maxLength={30}
            placeholder="예: FE 16기 (정규)"
            autoComplete="off"
          />
          <NumberField
            control={control}
            name="number"
            label="기수 번호"
            required
            min={1}
            placeholder="예: 16"
            description={
              course && number
                ? `상세 페이지 주소: /courses/${course.slug}/${number} (자동)`
                : undefined
            }
          />
          <NumberField
            control={control}
            name="capacity"
            label="정원"
            required
            min={1}
            max={999}
            placeholder="예: 30"
          />
          <SelectField
            control={control}
            name="status"
            label="운영 상태"
            required
            options={statusOptions}
            description={
              isEnded
                ? "다시 진행하려면 운영 상태를 '진행'으로 바꾸고 수료일도 오늘 이후로 바꿔 주세요."
                : undefined
            }
          />
        </div>
        <div className="flex min-w-0 flex-col gap-20">
          <DateRangeField
            control={control}
            startName="recruitStart"
            endName="recruitEnd"
            label="모집 기간"
            required
          />
          <DateRangeField
            control={control}
            startName="startDate"
            endName="endDate"
            label="교육 기간"
            required
          />
          <CheckboxGroupField
            control={control}
            name="classDays"
            label="수업 요일"
            required
            options={DAY_OPTIONS}
          />
          <div className="grid grid-cols-2 gap-16">
            <TimeField control={control} name="classStart" label="수업 시작 시간" required />
            <TimeField control={control} name="classEnd" label="수업 종료 시간" required />
          </div>
        </div>
      </div>
    </section>
  );
};
