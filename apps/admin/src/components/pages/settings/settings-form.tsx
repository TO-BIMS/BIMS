'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Notice, NumberField } from '@repo/ui';
import { useForm } from 'react-hook-form';

import { useSaveSettings } from '@/hooks/settings';
import { operationSettingsSchema, type OperationSettings } from '@/lib/schema/settings';

export const SettingsForm = ({ settings }: { settings: OperationSettings }) => {
  const save = useSaveSettings();
  const { control, handleSubmit, reset, formState } = useForm<OperationSettings>({
    resolver: zodResolver(operationSettingsSchema),
    mode: 'onBlur',
    // 새로 받은 값은 고치지 않은 칸에만 넣는다. 없으면 다른 관리자의 변경을 옛 값으로 되돌린다
    values: settings,
    resetOptions: { keepDirtyValues: true },
  });
  const { isDirty, isSubmitting } = formState;

  // 저장한 값을 새 기준으로 삼아 저장 버튼을 다시 끈다
  const onSubmit = handleSubmit((values) =>
    save.mutate(values, { onSuccess: (saved) => reset(saved, { keepDirtyValues: false }) }),
  );

  return (
    <div>
      <div role="status">
        {save.isSuccess && (
          <Notice tone="success" title="운영 설정을 저장했습니다." className="mb-24" />
        )}
      </div>
      {save.error && <Notice tone="error" title={save.error.message} className="mb-24" />}
      {/* 값을 다시 바꾸면 앞서 저장한 결과 안내를 지운다 */}
      <form
        noValidate
        onSubmit={onSubmit}
        onChange={() => save.reset()}
        className="w-784 rounded-lg border-1 border-border-default bg-bg-surface p-32"
      >
        <h2 className="text-17 leading-[26px] font-bold text-text-primary">위험 신호 기준</h2>
        {/* 공용 필드에는 너비 옵션이 없어 여기서 입력칸만 줄인다 */}
        <fieldset disabled={save.isPending} className="mt-20 flex flex-col gap-24 [&_input]:w-120">
          <NumberField
            control={control}
            name="attendanceRateMin"
            label="최소 출석률"
            suffix="% 미만이면 위험 신호"
            description="1~100 · 기본 80 · 이 값 이상이면 수료 기준 충족"
            required
            size="sm"
            min={1}
            max={100}
          />
          <NumberField
            control={control}
            name="consecutiveAbsenceAlert"
            label="연속 결석"
            suffix="일 이상이면 위험 신호"
            description="1~30 · 기본 3"
            required
            size="sm"
            min={1}
            max={30}
          />
          <NumberField
            control={control}
            name="lateCountAlert"
            label="누적 지각"
            suffix="회 이상이면 위험 신호"
            description="1~100 · 기본 4"
            required
            size="sm"
            min={1}
            max={100}
          />
        </fieldset>
        <Notice
          tone="info"
          title="저장하면 대시보드, 기수 상세, 보고서에 바로 적용됩니다."
          className="mt-24"
        />
        <div className="mt-24 flex justify-end">
          <Button
            type="submit"
            disabled={!isDirty || isSubmitting || save.isPending}
            // 누르는 순간 입력칸 검증으로 오류 문구가 생기거나 사라지면 버튼이 밀려 클릭이 무시된다
            onMouseDown={(event) => event.preventDefault()}
          >
            {save.isPending ? '저장 중…' : '저장'}
          </Button>
        </div>
      </form>
    </div>
  );
};
