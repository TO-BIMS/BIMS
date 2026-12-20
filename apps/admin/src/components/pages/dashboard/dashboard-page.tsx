import { CohortsBlock } from './cohorts-block';
import { PendingBlock } from './pending-block';
import { StudentsBlock } from './students-block';
import { SystemBlock } from './system-block';
import { TodaySummaryBlock } from './today-summary-block';
import { WeekBlock } from './week-block';

export const DashboardPage = () => (
  // 배경을 화면 끝까지 칠하려고 layout main의 여백만큼 밖으로 뺀다
  <div className="-mx-32 -my-40 flex min-h-screen flex-col gap-24 bg-bg-page px-32 py-40">
    <header className="flex items-center justify-between">
      <h1 className="font-heading text-24 font-bold text-text-primary">대시보드</h1>
      <p className="text-14 text-text-secondary">2026.12.16 (수)</p>
    </header>

    <div className="grid grid-cols-3 gap-16">
      <TodaySummaryBlock className="col-span-2" />
      <PendingBlock />
    </div>

    <CohortsBlock />

    <div className="grid grid-cols-3 gap-16">
      <WeekBlock />
      <StudentsBlock />
      <SystemBlock />
    </div>
  </div>
);
