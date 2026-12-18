import { CohortChip } from './cohort-chip';
import { DashboardCard } from './dashboard-card';
import { ProgressBar } from './progress-bar';

// 시안(ADM-03) 예시 값. JavaScript 단계에서 GET /api/dashboard/today 응답으로 바꾼다.
const ROWS = [
  {
    courseCode: 'BE',
    name: 'BE 8기',
    state: '팀 프로젝트',
    present: '20/22',
    late: 1,
    unconfirmed: 1,
    rate: 91,
  },
  {
    courseCode: 'AI',
    name: 'AI 2기',
    state: '수업 중',
    present: '18/20',
    late: 1,
    unconfirmed: 1,
    rate: 90,
  },
  {
    courseCode: 'FE',
    name: 'FE 16기',
    state: '수업 중',
    present: '24/28',
    late: 2,
    unconfirmed: 2,
    rate: 86,
  },
];

export const TodaySummaryBlock = ({ className }: { className?: string }) => (
  <DashboardCard
    className={className}
    title="금일 출결 요약 · 진행 중 기수"
    action={<span className="w-full text-12 text-text-secondary md:w-auto">2026.12.16 (수)</span>}
  >
    <div className="mb-16 flex flex-col gap-12 rounded-md bg-bg-subtle px-20 py-16 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="text-12 text-text-secondary">전체 출석률 · 진행 중 기수 3개</p>
        <p className="font-heading text-32 font-bold text-text-primary">89%</p>
      </div>
      <dl className="flex gap-24 md:text-center">
        <div>
          <dt className="text-12 text-text-secondary">출석</dt>
          <dd className="text-20 font-bold text-text-primary">
            62<span className="text-14 font-normal text-text-secondary">/70</span>
          </dd>
        </div>
        <div>
          <dt className="text-12 text-text-secondary">지각</dt>
          <dd className="text-20 font-bold text-status-caution-fg">4</dd>
        </div>
        <div>
          <dt className="text-12 text-text-secondary">미확인</dt>
          <dd className="text-20 font-bold text-status-error-fg">4</dd>
        </div>
      </dl>
    </div>

    {/* 모바일(800px 미만)은 표 대신 줄마다 세 줄로 쌓는다(시안 모바일) */}
    <ul className="md:hidden">
      {ROWS.map((row) => (
        <li
          key={row.name}
          className="flex flex-col gap-6 border-t border-border-divider py-12 text-14"
        >
          <p className="flex items-center gap-8">
            <CohortChip courseCode={row.courseCode} label={row.name} />
            <span className="font-bold text-text-primary">{row.state}</span>
            <span className="text-12 text-text-secondary">09:00 ~ 18:00</span>
          </p>
          <p className="flex gap-12 text-text-secondary">
            <span>
              출석 <span className="font-bold text-text-primary">{row.present}</span>
            </span>
            <span>
              지각 <span className="font-bold text-status-caution-fg">{row.late}</span>
            </span>
            <span>
              미확인 <span className="font-bold text-status-error-fg">{row.unconfirmed}</span>
            </span>
          </p>
          <div className="flex items-center gap-12">
            <ProgressBar value={row.rate} />
            <span className="font-bold text-text-primary">{row.rate}%</span>
          </div>
        </li>
      ))}
    </ul>

    <div className="hidden md:block">
      <table className="w-full text-14">
        <thead>
          <tr className="border-b border-border-divider text-left text-12 text-text-secondary">
            <th className="py-8 font-normal">기수</th>
            <th className="py-8 font-normal">상태</th>
            <th className="py-8 font-normal">출석</th>
            <th className="py-8 font-normal">지각</th>
            <th className="py-8 font-normal">미확인</th>
            <th className="py-8 font-normal">출석률</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.name} className="border-b border-border-divider">
              <td className="py-10">
                <CohortChip courseCode={row.courseCode} label={row.name} />
              </td>
              <td className="py-10">
                <span className="font-bold text-text-primary">{row.state}</span>
                <span className="ml-6 text-12 text-text-secondary">09:00 ~ 18:00</span>
              </td>
              <td className="py-10 text-text-primary">{row.present}</td>
              <td className="py-10 text-status-caution-fg">{row.late}</td>
              <td className="py-10 text-status-error-fg">{row.unconfirmed}</td>
              <td className="py-10">
                <div className="flex items-center gap-8">
                  <div className="w-80">
                    <ProgressBar value={row.rate} />
                  </div>
                  <span className="font-bold text-text-primary">{row.rate}%</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </DashboardCard>
);
