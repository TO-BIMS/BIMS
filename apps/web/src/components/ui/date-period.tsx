import { formatDate } from '@/lib/utils/date';

type DatePeriodProps = { start: string; end: string };

/** `시작 ~ 끝`. 좁은 칸에서 날짜가 하이픈 뒤에서 나뉘지 않고 '~' 뒤에서만 줄이 바뀐다 */
export const DatePeriod = ({ start, end }: DatePeriodProps) => (
  <>
    <span className="whitespace-nowrap">{formatDate(start)} ~</span>{' '}
    <span className="whitespace-nowrap">{formatDate(end)}</span>
  </>
);
