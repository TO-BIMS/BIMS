import { cn } from '@repo/ui';

import { CardLinkButton } from './card-link-button';
import { CohortChip } from './cohort-chip';
import { DashboardCard } from './dashboard-card';

// 시안(ADM-03) 예시 값. JavaScript 단계에서 GET /api/dashboard/week 응답으로 바꾼다.
const SCHEDULES = [
  { date: '12.15 (화)', category: '행사', title: '오프라인 설명회', target: null, isToday: false },
  {
    date: '12.16 (수)',
    category: '연차·평가',
    title: '데모 관리자 연차',
    target: null,
    isToday: true,
  },
  {
    date: '12.17 (목)',
    category: '팀 프로젝트',
    title: '2차 팀 프로젝트 시작',
    target: { courseCode: 'FE', label: 'FE 16기' },
    isToday: false,
  },
  {
    date: '12.18 (금)',
    category: '모집',
    title: '모집 마감',
    target: { courseCode: 'FE', label: 'FE 17기' },
    isToday: false,
  },
];

export const WeekBlock = () => (
  <DashboardCard title="주요 일정" action={<CardLinkButton label="캘린더 이동" />}>
    <p className="-mt-12 mb-12 text-12 text-text-secondary">이번 주 · 12.14 (월) ~ 12.20 (일)</p>
    <ul className="flex flex-col gap-12">
      {SCHEDULES.map((item) => (
        <li
          key={item.date + item.title}
          className="flex flex-wrap items-center gap-x-12 gap-y-6 text-14"
        >
          <span
            className={cn(
              'shrink-0 md:w-72',
              item.isToday ? 'font-bold text-text-link' : 'text-text-body',
            )}
          >
            {item.date}
          </span>
          {/* 모바일은 날짜 옆에 대상, 다음 줄에 분류·제목(시안 모바일) */}
          <span className="order-last flex w-full min-w-0 flex-wrap items-center gap-6 md:order-none md:w-auto md:flex-1">
            <span className="rounded-sm border border-border-default px-6 py-2 text-12 text-text-body">
              {item.category}
            </span>
            <span className="text-text-primary">{item.title}</span>
          </span>
          {item.target ? (
            <CohortChip courseCode={item.target.courseCode} label={item.target.label} />
          ) : (
            <span className="rounded-sm bg-bg-subtle px-8 py-2 text-12 font-bold text-text-primary">
              전체
            </span>
          )}
        </li>
      ))}
    </ul>
  </DashboardCard>
);
