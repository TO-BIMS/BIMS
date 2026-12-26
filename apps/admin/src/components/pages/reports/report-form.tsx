'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { REPORT_TYPES } from '@repo/db/constants';
import {
  Button,
  CheckboxField,
  DateRangeField,
  Notice,
  RadioGroupField,
  SelectField,
  TextareaField,
} from '@repo/ui';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { useCohorts } from '@/hooks/cohorts';
import { useExportReport } from '@/hooks/reports';
import {
  REPORT_ALLOWED_FORMATS,
  REPORT_FORMAT_LABELS,
  REPORT_PREVIEW_STORAGE_KEY,
  REPORT_TITLES,
} from '@/lib/constants';
import { reportFormSchema, type ReportFormValues } from '@/lib/schema/reports';
import {
  getDefaultMonth,
  toMonthOptions,
  toReportFormValues,
  toReportRequest,
} from '@/lib/utils/reports';

const TYPE_OPTIONS = REPORT_TYPES.map((value) => ({ value, label: REPORT_TITLES[value] }));

/** today는 서버가 정한 오늘(KST). 기본 기간과 수강생 명단 요청에 쓴다 */
export const ReportForm = ({ today }: { today: string }) => {
  const router = useRouter();
  const { data: cohorts = [] } = useCohorts();
  const exportReport = useExportReport();
  const { control, getFieldState, handleSubmit, reset, setValue, subscribe, trigger } =
    useForm<ReportFormValues>({
      resolver: zodResolver(reportFormSchema),
      mode: 'onBlur',
      defaultValues: toReportFormValues(today),
    });
  const [type, cohortId] = useWatch({ control, name: ['type', 'cohortId'] });
  const cohort = cohorts.find(({ id }) => id === cohortId);

  // 미리보기에서 돌아오면 고른 값을 한 번 되살리고 지운다(특이사항에 개인정보가 있을 수 있다)
  useEffect(() => {
    const saved = sessionStorage.getItem(REPORT_PREVIEW_STORAGE_KEY);
    if (!saved) return;
    sessionStorage.removeItem(REPORT_PREVIEW_STORAGE_KEY);
    reset(toReportFormValues(today, JSON.parse(saved)));
  }, [reset, today]);

  // 사용자가 칸을 바꿨을 때만 이어지는 칸을 맞춘다. 값을 되살릴 때(reset)는 name이 없다
  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ name, values }) => {
          // 다른 종류를 되살렸으면 월별로 바꿀 때 달이 비어 있다
          if (name === 'cohortId' || (name === 'type' && !values.month)) {
            const selected = cohorts.find(({ id }) => id === values.cohortId);
            setValue('month', selected ? getDefaultMonth(selected, today) : null);
          }
          if (name === 'type') {
            const formats = REPORT_ALLOWED_FORMATS[values.type];
            if (!formats.includes(values.format)) setValue('format', formats[0]!);
          }
          // 시작일을 고쳐 기간이 맞으면 종료일에 남은 오류도 지운다
          if (name === 'from' && getFieldState('to').invalid) void trigger('to');
        },
      }),
    [cohorts, getFieldState, setValue, subscribe, today, trigger],
  );

  const openPreview = (values: ReportFormValues) => {
    const request = toReportRequest(values, today);
    sessionStorage.setItem(REPORT_PREVIEW_STORAGE_KEY, JSON.stringify(request));
    router.push('/reports/preview');
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => exportReport.mutate(toReportRequest(values, today)))}
      className="flex flex-col gap-24 rounded-lg border-1 border-border-default bg-bg-surface p-32"
    >
      <div className="flex gap-36">
        <div className="w-240 shrink-0">
          <RadioGroupField
            control={control}
            name="type"
            label="보고서 종류"
            required
            options={TYPE_OPTIONS}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-20">
          <SelectField
            control={control}
            name="cohortId"
            label="기수"
            required
            placeholder="기수를 선택해 주세요"
            options={cohorts.map(({ id, name }) => ({ value: id, label: name }))}
          />
          {type === 'MONTHLY_ATTENDANCE' && (
            <SelectField
              control={control}
              name="month"
              label="기간"
              required
              disabled={!cohort}
              placeholder={cohort ? undefined : '기수를 먼저 선택해 주세요'}
              options={cohort ? toMonthOptions(cohort) : []}
            />
          )}
          {(type === 'ATTENDANCE_RATE' || type === 'DROPOUTS') && (
            <DateRangeField control={control} startName="from" endName="to" label="기간" required />
          )}
          <RadioGroupField
            control={control}
            name="format"
            label="형식"
            options={REPORT_ALLOWED_FORMATS[type].map((value) => ({
              value,
              label: REPORT_FORMAT_LABELS[value],
            }))}
          />
          {type === 'ROSTER' && (
            <CheckboxField
              control={control}
              name="maskPhone"
              label="전화번호 마스킹"
              description="010-****-0000 형태로 내보냅니다."
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <TextareaField
            control={control}
            name="note"
            label="특이사항 (선택)"
            maxLength={1000}
            rows={7}
            placeholder="보고서 3. 특이사항에 들어갈 내용"
          />
        </div>
      </div>
      {exportReport.error && <Notice tone="error" title={exportReport.error.message} />}
      <div className="flex justify-end gap-8">
        <Button
          variant="secondary"
          disabled={exportReport.isPending}
          onClick={handleSubmit(openPreview)}
        >
          서식 미리보기
        </Button>
        <Button type="submit" disabled={exportReport.isPending}>
          {exportReport.isPending ? '만드는 중…' : '내보내기'}
        </Button>
      </div>
    </form>
  );
};
