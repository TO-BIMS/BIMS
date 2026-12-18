import { CardLinkButton } from './card-link-button';
import { DashboardCard } from './dashboard-card';

// 시안(ADM-03) 예시 값. JavaScript 단계에서 GET /api/dashboard/students 응답으로 바꾼다.
const STATS = [
  { label: '재적', value: 82, note: null },
  { label: '휴학', value: 3, note: null },
  { label: '하차', value: 6, note: '하차율 1.2%' },
  { label: '수료', value: 418, note: null },
];

export const StudentsBlock = () => (
  <DashboardCard title="수강생 현황" action={<CardLinkButton label="수강생 목록 이동" />}>
    <dl className="grid grid-cols-1 gap-12 md:grid-cols-2">
      {STATS.map((stat) => (
        <div key={stat.label} className="rounded-md bg-bg-subtle p-16">
          <dt className="text-12 text-text-secondary">{stat.label}</dt>
          <dd className="mt-4 text-14 text-text-secondary">
            <span className="mr-2 font-heading text-28 font-bold text-text-primary">
              {stat.value}
            </span>
            명
          </dd>
          {stat.note && <dd className="mt-2 text-12 text-text-secondary">{stat.note}</dd>}
        </div>
      ))}
    </dl>
  </DashboardCard>
);
