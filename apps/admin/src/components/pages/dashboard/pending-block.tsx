import { DashboardCard } from './dashboard-card';

// 시안(ADM-03) 예시 값. JavaScript 단계에서 GET /api/dashboard/pending 응답으로 바꾼다.
const ITEMS = [
  { label: '미확인 출결', detail: '어제 3 · 오늘 4', count: 7, color: 'text-status-error-fg' },
  { label: '신청 접수', detail: 'FE 17기', count: 12, color: 'text-status-info-fg' },
  { label: '검토 대기', detail: '포트폴리오 있음 2건', count: 3, color: 'text-status-caution-fg' },
  { label: '미처리 문의', detail: '24시간 지난 문의 2건', count: 5, color: 'text-text-primary' },
  { label: '게시판 신고', detail: '글 1 · 댓글 1', count: 2, color: 'text-text-primary' },
];

export const PendingBlock = () => (
  <DashboardCard title="처리 대기">
    <ul>
      {ITEMS.map((item) => (
        <li key={item.label} className="border-b border-border-divider last:border-b-0">
          <button type="button" className="flex w-full items-center gap-12 py-12 text-left">
            <span className="flex-1">
              <span className="block text-14 font-bold text-text-primary">{item.label}</span>
              <span className="block text-12 text-text-secondary">{item.detail}</span>
            </span>
            <span className={`font-heading text-20 font-bold ${item.color}`}>{item.count}</span>
            <span aria-hidden="true" className="text-16 text-text-secondary">
              ›
            </span>
          </button>
        </li>
      ))}
    </ul>
  </DashboardCard>
);
