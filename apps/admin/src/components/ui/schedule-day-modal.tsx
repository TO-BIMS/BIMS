import { Button, ModalTemplate } from '@repo/ui';

import { formatMonthDayWithWeekday } from '@/lib/utils/date';

import { ScheduleItem } from './schedule-item';
import type { ScheduleSample } from './schedule-samples';

type ScheduleDayModalProps = {
  date: string;
  schedules: ScheduleSample[];
  onSelect: (schedule: ScheduleSample) => void;
  onClose: () => void;
};

/** "+N개 더"를 누르면 그날의 일정을 모두 보여 준다 */
export const ScheduleDayModal = ({ date, schedules, onSelect, onClose }: ScheduleDayModalProps) => (
  <ModalTemplate
    title={`${formatMonthDayWithWeekday(date)} 일정 ${schedules.length}개`}
    actions={
      <Button variant="outline" onClick={onClose}>
        닫기
      </Button>
    }
  >
    <ul className="flex flex-col gap-8">
      {schedules.map((schedule) => (
        <li key={schedule.label}>
          <ScheduleItem
            schedule={schedule}
            onClick={schedule.type ? () => onSelect(schedule) : undefined}
          />
        </li>
      ))}
    </ul>
  </ModalTemplate>
);
