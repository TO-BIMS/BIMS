import { CohortsBlock } from './cohorts-block';
import { PendingBlock } from './pending-block';
import { StudentsBlock } from './students-block';
import { SystemBlock } from './system-block';
import { TodaySummaryBlock } from './today-summary-block';
import { WeekBlock } from './week-block';

export const DashboardPage = () => (
  <main className="flex min-h-screen flex-col gap-16 bg-bg-page p-16 md:gap-24 md:p-32">
    <header className="flex items-center justify-between">
      <h1 className="font-heading text-24 font-bold text-text-primary">대시보드</h1>
      <p className="text-14 text-text-secondary">2026.12.16 (수)</p>
    </header>

    <div className="grid gap-16 md:grid-cols-3">
      <TodaySummaryBlock className="md:col-span-2" />
      <PendingBlock />
    </div>

    <CohortsBlock />

    <div className="grid gap-16 md:grid-cols-3">
      <WeekBlock />
      <StudentsBlock />
      <SystemBlock />
    </div>
  </main>
);
