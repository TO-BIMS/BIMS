import { Button, ModalTemplate } from '@repo/ui';

import type { Schedule } from '@/lib/schema/schedules';
import { formatMonthDayWithWeekday } from '@/lib/utils/date';
import type { CalendarEntry } from '@/lib/utils/schedules';

import { ScheduleItem } from './schedule-item';

type ScheduleDayModalProps = {
  date: string;
  entries: CalendarEntry[];
  onSelect: (schedule: Schedule) => void;
  onClose: () => void;
};

/** "+N개 더"를 누르면 그날의 일정을 모두 보여 준다 */
export const ScheduleDayModal = ({ date, entries, onSelect, onClose }: ScheduleDayModalProps) => (
  <ModalTemplate
    title={`${formatMonthDayWithWeekday(date)} 일정 ${entries.length}개`}
    actions={
      <Button variant="outline" onClick={onClose}>
        닫기
      </Button>
    }
  >
    <ul className="flex flex-col gap-8">
      {entries.map((entry) => (
        <li key={entry.schedule.id ?? entry.label}>
          <ScheduleItem
            entry={entry}
            onClick={entry.schedule.id ? () => onSelect(entry.schedule) : undefined}
          />
        </li>
      ))}
    </ul>
  </ModalTemplate>
);
