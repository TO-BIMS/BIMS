'use client';

import {
  Badge,
  Button,
  CheckboxField,
  DateField,
  DateTimeField,
  DayToggleGroupField,
  ModalTemplate,
  RadioGroupField,
  SelectField,
  TextField,
} from '@repo/ui';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { SCHEDULE_TYPE_LABELS } from '@/lib/constants';

import type { ScheduleSample } from './schedule-samples';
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

// 시안 예시 값. JavaScript 단계에서 GET /api/admin-users/options 응답으로 바꾼다.
const ADMIN_OPTIONS = [
  { value: 'admin', label: '데모 관리자' },
  { value: 'manager', label: '데모 매니저' },
];

const toIso = (date: string, time: string) => new Date(`${date}T${time}:00+09:00`).toISOString();

type ScheduleModalProps = {
  /** null이면 등록 */
  schedule: ScheduleSample | null;
  /** 등록 대상. null이면 전체 일정 */
  cohortName: string | null;
  onClose: () => void;
};

/** 일정 등록·수정 모달. 검증과 저장은 JavaScript 단계에서 연결한다 */
export const ScheduleModal = ({ schedule, cohortName, onClose }: ScheduleModalProps) => {
  const [scopeAction, setScopeAction] = useState<'수정' | '삭제' | null>(null);
  const date = schedule?.date ?? '2026-12-21';
  const { control } = useForm({
    mode: 'onBlur',
    defaultValues: {
      type: schedule?.type ?? (cohortName === null ? 'SPECIAL' : 'CLASS'),
      title: schedule?.title ?? '',
      // 연차·병가를 열면 기존 관리자가 골라져 있어야 한다(04번). 예시 값은 이름으로 찾는다
      adminUserId: ADMIN_OPTIONS.find((option) => option.label === schedule?.title)?.value ?? '',
      startAt: toIso(date, schedule?.start ?? '09:00'),
      endAt: toIso(date, schedule?.end ?? '18:00'),
      canceled: schedule?.canceled ?? false,
      repeat: 'NONE',
      weekdays: [],
      until: null,
    },
  });
  // 비활성 필드는 RHF가 값을 비워서, 유형을 바꿀 수 없는 일정은 원래 유형을 쓴다
  const lockedType =
    schedule?.type === 'CLASS' || schedule?.type === 'LEAVE' ? schedule.type : null;
  const watchedType = useWatch({ control, name: 'type' });
  const type = lockedType ?? watchedType;
  const repeat = useWatch({ control, name: 'repeat' });

  if (scopeAction !== null) {
    return <ScheduleScopeModal action={scopeAction} onClose={onClose} />;
  }

  const isEdit = schedule !== null;
  // 주요 일정에서 휴강한 수업을 열어도 유형이 "수업"으로 보여야 한다
  const typeOptions =
    cohortName !== null || type === 'CLASS' ? COHORT_TYPE_OPTIONS : MAIN_TYPE_OPTIONS;
  const target = (isEdit ? schedule.cohortName : cohortName) ?? '전체';
  const finish = (action: '수정' | '삭제') =>
    schedule?.recurring ? setScopeAction(action) : onClose();

  return (
    <ModalTemplate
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
            <Button variant="dangerOutline" className="mr-auto" onClick={() => finish('삭제')}>
              삭제
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            취소
          </Button>
          <Button onClick={() => (isEdit ? finish('수정') : onClose())}>
            {isEdit ? '저장' : '등록'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-20">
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
              : `${lockedType === 'CLASS' ? '수업은' : '연차·병가는'} 다른 유형으로 바꿀 수 없어요.`
          }
        />
        {type === 'LEAVE' ? (
          <SelectField
            control={control}
            name="adminUserId"
            label="관리자"
            required
            placeholder="관리자 선택"
            options={ADMIN_OPTIONS}
            description="연차와 병가는 유형 하나로만 두고, 사유는 적지 않아요."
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
            description="체크하면 이 수업은 휴강, 풀면 휴강이 취소돼요."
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
                description="토 · 일은 고를 수 없고, 공휴일에는 일정을 만들지 않아요."
              />
            </div>
          </>
        )}
      </div>
    </ModalTemplate>
  );
};
