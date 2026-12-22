import { Badge, Button, ModalTemplate } from '@repo/ui';

import { SCHEDULE_TYPE_LABELS } from '@/lib/constants';
import { formatDotDateWithWeekday } from '@/lib/utils/date';

import type { ScheduleSample } from './schedule-samples';

type ScheduleViewModalProps = {
  schedule: ScheduleSample & { type: NonNullable<ScheduleSample['type']> };
  onClose: () => void;
};

/** manager가 일정을 누르면 글로만 보여 준다(담당 팀원 결정, 04번 "읽기 전용") */
export const ScheduleViewModal = ({ schedule, onClose }: ScheduleViewModalProps) => {
  const rows = [
    ['유형', SCHEDULE_TYPE_LABELS[schedule.type]],
    [schedule.type === 'LEAVE' ? '관리자' : '제목', schedule.title],
    ['시간', `${formatDotDateWithWeekday(schedule.date)} ${schedule.start} ~ ${schedule.end}`],
  ];
  if (schedule.type === 'CLASS') rows.push(['휴강', schedule.canceled ? '예' : '아니요']);

  return (
    <ModalTemplate
      title={
        <>
          일정 보기
          <Badge tone="brand">{schedule.cohortName ?? '전체'}</Badge>
        </>
      }
      actions={
        <Button variant="outline" onClick={onClose}>
          닫기
        </Button>
      }
    >
      <dl className="grid grid-cols-[72px_1fr] gap-x-16 gap-y-12 text-15 leading-[22px]">
        {rows.map(([term, detail]) => (
          <div key={term} className="contents">
            <dt className="text-text-secondary">{term}</dt>
            <dd className="text-text-primary">{detail}</dd>
          </div>
        ))}
      </dl>
    </ModalTemplate>
  );
};
