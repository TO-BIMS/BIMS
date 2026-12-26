import { Badge, Button, ModalTemplate } from '@repo/ui';

import { SCHEDULE_TYPE_LABELS } from '@/lib/constants';
import { scheduleTypeSchema, type Schedule } from '@/lib/schema/schedules';
import {
  formatDotDateWithWeekday,
  formatKstDateTime,
  formatKstTime,
  toKstDate,
} from '@/lib/utils/date';

type ScheduleViewModalProps = { schedule: Schedule; onClose: () => void };

/** 같은 날이면 '2026.12.16 (수) 09:00 ~ 18:00', 여러 날이면 시작·끝을 모두 쓴다 */
const formatPeriod = ({ startAt, endAt }: Schedule) => {
  const date = toKstDate(startAt);
  if (date !== toKstDate(endAt))
    return `${formatKstDateTime(startAt)} ~ ${formatKstDateTime(endAt)}`;
  return `${formatDotDateWithWeekday(date)} ${formatKstTime(startAt)} ~ ${formatKstTime(endAt)}`;
};

/** SCHEDULES_EDIT 권한이 없는 관리자가 일정을 누르면 글로만 보여 준다(담당 팀원 결정, 04번 "읽기 전용") */
export const ScheduleViewModal = ({ schedule, onClose }: ScheduleViewModalProps) => {
  // 누를 수 있는 일정(id 있음)만 열리므로 저장된 유형이다
  const type = scheduleTypeSchema.parse(schedule.type);
  const rows = [
    ['유형', SCHEDULE_TYPE_LABELS[type]],
    [type === 'LEAVE' ? '관리자' : '제목', schedule.title],
    ['시간', formatPeriod(schedule)],
  ];
  if (type === 'CLASS') rows.push(['휴강', schedule.canceledAt ? '예' : '아니요']);

  return (
    <ModalTemplate
      title={
        <>
          일정 보기
          <Badge tone="brand">{schedule.cohortBadge ?? '전체'}</Badge>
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
