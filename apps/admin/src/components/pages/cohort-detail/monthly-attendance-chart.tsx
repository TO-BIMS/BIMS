'use client';

import {
  CartesianGrid,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';

import type { CohortMonitorDetail } from '@/lib/schema/cohort-detail';

const AXIS_TICK = { fontSize: 11, fill: 'var(--color-text-secondary)' };

type MonthlyAttendanceChartProps = {
  months: NonNullable<CohortMonitorDetail['monthlyAttendance']>;
};

/** 수업이 없던 달(rate null)은 점도 선도 그리지 않는다 */
export const MonthlyAttendanceChart = ({ months }: MonthlyAttendanceChartProps) => {
  const rates = months.flatMap(({ rate }) => (rate === null ? [] : [rate]));
  if (rates.length === 0) {
    return <p className="text-14 text-text-secondary">아직 출석 기록이 없습니다.</p>;
  }

  // 평소에는 70~100%, 70%보다 낮은 달이 있으면 아래로 늘린다 (2026-12-24 PM 결정)
  const lowest = Math.min(...rates);
  const axisMin = lowest >= 70 ? 70 : Math.floor(lowest / 20) * 20;
  const step = axisMin === 70 ? 10 : 20;
  const ticks = [];
  for (let tick = axisMin; tick <= 100; tick += step) ticks.push(tick);

  const data = months.map(({ month, rate }) => ({ label: month.slice(2).replace('-', '.'), rate }));

  return (
    <>
      <div aria-hidden className="h-168">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 20, right: 20, bottom: 0, left: 0 }}
            accessibilityLayer={false}
          >
            <CartesianGrid vertical={false} stroke="var(--color-border-divider)" />
            <XAxis
              dataKey="label"
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              padding={{ left: 20, right: 16 }}
            />
            <YAxis
              domain={[axisMin, 100]}
              ticks={ticks}
              tickFormatter={(value) => `${value}%`}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              width={40}
            />
            <Line
              dataKey="rate"
              stroke="var(--color-action-primary)"
              strokeWidth={2}
              dot={{ r: 3, fill: 'var(--color-action-primary)' }}
              isAnimationActive={false}
            >
              <LabelList
                dataKey="rate"
                position="top"
                offset={8}
                formatter={(value) => (typeof value === 'number' ? `${value}%` : '')}
                style={{ fontSize: 12, fontWeight: 700, fill: 'var(--color-text-primary)' }}
              />
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </div>
      {/* 스크린 리더는 그래프 대신 이 목록을 읽는다 */}
      <ul className="sr-only">
        {months.map(({ month, rate }) => (
          <li key={month}>
            {month.replace('-', '.')} {rate === null ? '수업 없음' : `${rate}%`}
          </li>
        ))}
      </ul>
    </>
  );
};
