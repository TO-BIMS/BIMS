'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Badge,
  Button,
  CheckboxField,
  DateField,
  DateTimeField,
  DayToggleGroupField,
  ModalTemplate,
  Notice,
  RadioGroupField,
  SelectField,
  TextField,
  useDraftForm,
  type FormDraftState,
} from '@repo/ui';
import { useState } from 'react';
import { useWatch } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { useAdminUserOptions } from '@/hooks/admin-users';
import { useCohorts } from '@/hooks/cohorts';
import { useCreateSchedule, useDeleteSchedule, useUpdateSchedule } from '@/hooks/schedules';
import { SCHEDULE_TYPE_LABELS } from '@/lib/constants';
import {
  scheduleFormSchema,
  scheduleTypeSchema,
  type Schedule,
  type ScheduleForm,
  type ScheduleScopeQuery,
  type UpdateScheduleRequest,
} from '@/lib/schema/schedules';

import { ScheduleScopeModal } from './schedule-scope-modal';

const toOption = (value: keyof typeof SCHEDULE_TYPE_LABELS) => ({
  value,
  label: SCHEDULE_TYPE_LABELS[value],
});
// 04번 "캘린더 두 가지": 주요 일정과 기수 캘린더는 등록할 수 있는 유형이 다르다
const MAIN_TYPE_OPTIONS = (['SPECIAL', 'PROJECT', 'HOLIDAY', 'LEAVE'] as const).map(toOption);
const COHORT_TYPE_OPTIONS = (['CLASS', 'SPECIAL', 'PROJECT', 'HOLIDAY'] as const).map(toOption);

const REPEAT_OPTIONS = [
  { value: 'NONE', label: '반복 안 함' },
  { value: 'WEEKLY', label: '매주' },
];

const WEEKDAY_OPTIONS = [
  { value: 'MON', label: '월' },
  { value: 'TUE', label: '화' },
  { value: 'WED', label: '수' },
  { value: 'THU', label: '목' },
  { value: 'FRI', label: '금' },
  { value: 'SAT', label: '토', disabled: true },
  { value: 'SUN', label: '일', disabled: true },
];

const toIso = (date: string, time: string) => new Date(`${date}T${time}:00+09:00`).toISOString();

/** 처음 값과 달라진 항목만 고른다. "이후 모두"는 보낸 값을 뒤의 일정에 모두 덮어쓴다 (04번) */
const getChanges = (schedule: Schedule, values: ScheduleForm) => {
  // 유형을 바꿀 수 없는 일정은 유형 칸이 비활성이라 폼 값에서 빠진다
  const type = schedule.type === 'CLASS' || schedule.type === 'LEAVE' ? schedule.type : values.type;
  const changes: UpdateScheduleRequest = {};
  if (type !== schedule.type) changes.type = type;
  if (values.startAt !== schedule.startAt || values.endAt !== schedule.endAt) {
    changes.startAt = values.startAt;
    changes.endAt = values.endAt;
  }
  if (type === 'LEAVE') {
    if (values.adminUserId !== schedule.adminUser?.id) changes.adminUserId = values.adminUserId;
  } else if (values.title !== schedule.title) {
    changes.title = values.title;
  }
  if (type === 'CLASS' && values.canceled !== Boolean(schedule.canceledAt)) {
    changes.canceled = values.canceled;
  }
  return changes;
};

type ScheduleModalProps = {
  /** null이면 등록 */
  schedule: Schedule | null;
  /** 등록 대상(지금 보는 캘린더). null이면 전체 일정 */
  cohortId: string | null;
  /** 서버가 정한 오늘(KST). 등록의 기본 날짜 */
  today: string;
  /** 닫아도 남길 내용. 부모의 useState<FormDrafts>를 넘긴다 */
  drafts: FormDraftState;
  onClose: () => void;
};

type Scope = ScheduleScopeQuery['scope'];

/** 일정 등록·수정 모달 (04번 "일정 등록·수정 모달") */
export const ScheduleModal = ({
  schedule,
  cohortId,
  today,
  drafts,
  onClose,
}: ScheduleModalProps) => {
  const [scopeAction, setScopeAction] = useState<'수정' | '삭제' | null>(null);
  const { data: cohorts = [] } = useCohorts();
  const { data: admins = [] } = useAdminUserOptions();
  // 누를 수 있는 일정(id 있음)만 열리므로 저장된 유형이다
  const savedType = schedule && scheduleTypeSchema.parse(schedule.type);
  const targetCohortId = schedule ? schedule.cohortId : cohortId;
  const lockedType = savedType === 'CLASS' || savedType === 'LEAVE' ? savedType : null;
  const createMutation = useCreateSchedule();
  const updateMutation = useUpdateSchedule(schedule?.id ?? '');
  const deleteMutation = useDeleteSchedule(schedule?.id ?? '');
  const isPending =
    createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;
  const error = createMutation.error ?? updateMutation.error ?? deleteMutation.error;
  const errorNotice = error && (
    <Notice
      tone="error"
      title={error.message}
      // 400이면 서버가 칸별 이유(예: 종료가 시작보다 빠름)를 fields에 담아 준다
      description={
        error instanceof ApiError && error.fields
          ? Object.values(error.fields).join(' ')
          : undefined
      }
    />
  );

  const { control, handleSubmit, draftNotice, discardDraft } = useDraftForm<ScheduleForm>({
    drafts,
    draftKey: schedule?.id ?? cohortId ?? 'all',
    // 비활성 필드는 RHF가 값을 비워 보내서, 유형을 바꿀 수 없는 일정은 원래 유형을 넣어 검사한다
    resolver: (values, context, options) =>
      zodResolver(scheduleFormSchema)(
        { ...values, type: lockedType ?? values.type },
        context,
        options,
      ),
    mode: 'onBlur',
    defaultValues: {
      type: savedType ?? (cohortId === null ? 'SPECIAL' : 'CLASS'),
      // 연차·병가는 서버가 title에 관리자 이름을 넣어 주므로 제목으로 쓰지 않는다
      title: savedType === 'LEAVE' ? '' : (schedule?.title ?? ''),
      adminUserId: schedule?.adminUser?.id ?? '',
      startAt: schedule?.startAt ?? toIso(today, '09:00'),
      endAt: schedule?.endAt ?? toIso(today, '18:00'),
      canceled: Boolean(schedule?.canceledAt),
      repeat: 'NONE',
      weekdays: [],
      until: null,
    },
  });
  // 비활성 필드는 값이 비어 있어서, 유형을 바꿀 수 없는 일정은 원래 유형을 쓴다
  const watchedType = useWatch({ control, name: 'type' });
  const type = lockedType ?? watchedType;
  const repeat = useWatch({ control, name: 'repeat' });

  const close = {
    onSuccess: () => {
      discardDraft();
      onClose();
    },
  };
  const create = (values: ScheduleForm) =>
    createMutation.mutate(
      {
        cohortId,
        type: values.type,
        startAt: values.startAt,
        endAt: values.endAt,
        ...(values.type === 'LEAVE'
          ? { adminUserId: values.adminUserId }
          : { title: values.title }),
        ...(values.repeat === 'WEEKLY' && values.until
          ? { repeat: { weekdays: values.weekdays, until: values.until } }
          : {}),
      },
      close,
    );
  const update = (request: UpdateScheduleRequest, scope: Scope) =>
    updateMutation.mutate({ request, scope }, close);
  const remove = (scope: Scope) => deleteMutation.mutate(scope, close);

  if (schedule && scopeAction !== null) {
    return (
      <ScheduleScopeModal
        action={scopeAction}
        isPending={isPending}
        errorNotice={errorNotice}
        onConfirm={(scope) =>
          scopeAction === '삭제'
            ? remove(scope)
            : handleSubmit((values) => update(getChanges(schedule, values), scope))()
        }
        onCancel={() => setScopeAction(null)}
      />
    );
  }

  const isEdit = schedule !== null;
  // 주요 일정에서 휴강한 수업을 열어도 그 기수의 유형(수업 포함)으로 보여야 한다
  const typeOptions = targetCohortId === null ? MAIN_TYPE_OPTIONS : COHORT_TYPE_OPTIONS;
  const cohort = cohorts.find(({ id }) => id === cohortId);
  const newBadge = cohort && `${cohort.courseCode} ${cohort.number}`;
  const target = (schedule ? schedule.cohortBadge : newBadge) ?? '전체';
  const adminOptions = admins.map((admin) => ({ value: admin.id, label: admin.name }));
  // 반복 일정은 범위를 먼저 고른다
  const save = handleSubmit((values) => {
    if (!isEdit) return create(values);
    const changes = getChanges(schedule, values);
    if (Object.keys(changes).length === 0) return onClose();
    if (schedule.recurrenceId) return setScopeAction('수정');
    return update(changes, 'one');
  });
  const askDelete = () => (schedule?.recurrenceId ? setScopeAction('삭제') : remove('one'));

  return (
    <ModalTemplate
      isPending={isPending}
      className="w-624"
      title={
        <>
          {isEdit ? '일정 수정' : '일정 등록'}
          <Badge tone="brand">{target}</Badge>
        </>
      }
      actions={
        <>
          {isEdit && (
            <Button
              variant="dangerOutline"
              className="mr-auto"
              onClick={askDelete}
              disabled={isPending}
            >
              삭제
            </Button>
          )}
          <Button onClick={save} disabled={isPending}>
            {isEdit ? '저장' : '등록'}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            취소
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-20">
        {draftNotice}
        {errorNotice}
        <SelectField
          control={control}
          name="type"
          label="일정 유형"
          required
          options={typeOptions}
          disabled={lockedType !== null}
          description={
            lockedType === null
              ? undefined
              : `${lockedType === 'CLASS' ? '수업은' : '연차·병가는'} 다른 유형으로 바꿀 수 없습니다.`
          }
        />
        {type === 'LEAVE' ? (
          <SelectField
            // 관리자 목록이 모달을 연 뒤에 오면 브라우저가 기존 값을 다시 고르지 않아서 새로 그린다
            key={adminOptions.length}
            control={control}
            name="adminUserId"
            label="관리자"
            required
            placeholder="관리자 선택"
            options={adminOptions}
            description="연차와 병가는 유형 하나로만 두고, 사유는 적지 않습니다."
          />
        ) : (
          <TextField control={control} name="title" label="제목" required />
        )}
        <div className="grid grid-cols-2 gap-16">
          <DateTimeField control={control} name="startAt" label="시작" required />
          <DateTimeField control={control} name="endAt" label="종료" required />
        </div>
        {isEdit && type === 'CLASS' && (
          <CheckboxField
            control={control}
            name="canceled"
            label="휴강"
            description="체크하면 이 수업은 휴강, 풀면 휴강이 취소됩니다."
          />
        )}
        {!isEdit && (
          <RadioGroupField control={control} name="repeat" label="반복" options={REPEAT_OPTIONS} />
        )}
        {!isEdit && repeat === 'WEEKLY' && (
          <>
            <DayToggleGroupField
              control={control}
              name="weekdays"
              label="반복 요일"
              required
              options={WEEKDAY_OPTIONS}
            />
            {/* 입력칸은 시작 칸과 같은 너비(반)로, 안내 문구는 시안처럼 한 줄로 둔다 */}
            <div className="w-[calc(50%-8px)] [&_p]:whitespace-nowrap">
              <DateField
                control={control}
                name="until"
                label="반복 종료일"
                required
                description="토 · 일은 고를 수 없고, 공휴일에는 일정을 만들지 않습니다."
              />
            </div>
          </>
        )}
      </div>
    </ModalTemplate>
  );
};
