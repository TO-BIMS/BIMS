import { CohortCardHeader } from './cohort-card-header';
import { MetricRow } from './metric-row';
import { ProgressBar } from './progress-bar';

// 시안(ADM-03) 예시 값. JavaScript 단계에서 GET /api/dashboard/cohorts 응답으로 바꾼다.
const WAITING = [
  { name: '윤서아', days: '5일 지남', isCaution: false },
  { name: '정지우', days: '4일 지남', isCaution: true },
  { name: '강예린', days: '4일 지남', isCaution: true },
];

export const RecruitingCohortCard = () => (
  <article className="rounded-lg border border-t-4 border-border-divider border-t-track-fe bg-bg-surface p-24">
    <CohortCardHeader
      courseCode="FE"
      name="프론트엔드 17기"
      status="모집 중"
      statusClassName="bg-status-info-bg text-status-info-fg"
      dday="모집 마감 D-2"
      isDdayUrgent
      period="2026.11.23 ~ 2026.12.18"
    />

    <div className="flex flex-col divide-y divide-border-divider border-t border-border-divider md:grid md:grid-cols-3 md:divide-x md:divide-y-0 md:border-t-0">
      <section className="flex flex-col py-16 md:py-0 md:pr-24">
        <h4 className="mb-12 text-14 font-bold text-text-primary">신청 검토 대기</h4>
        <ul className="flex flex-col gap-10 text-14">
          {WAITING.map((item) => (
            <li key={item.name} className="flex justify-between gap-8">
              <span className="font-bold text-text-primary">{item.name}</span>
              <span className={item.isCaution ? 'text-status-caution-fg' : 'text-status-error-fg'}>
                {item.days}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-auto border-t border-border-divider pt-12 text-14 text-text-secondary">
          전체 대기 <span className="font-bold text-text-primary">15명</span>
        </p>
      </section>

      <section className="py-16 md:px-24 md:py-0">
        <h4 className="mb-12 text-14 font-bold text-text-primary">모집 파이프라인</h4>
        <ul className="flex flex-col gap-10">
          <MetricRow label="접수" value="36/30" bar={100} />
          <MetricRow label="검토" value="24" bar={80} />
          <MetricRow label="합격" value="15" bar={50} />
          <MetricRow label="불합격" value="6" bar={20} barClassName="bg-base-300" />
          <MetricRow label="접수율" value="120%" bar={100} />
        </ul>
      </section>

      <section className="py-16 md:py-0 md:pl-24">
        <h4 className="mb-12 text-14 font-bold text-text-primary">인증 현황</h4>
        <p className="mb-8 text-14 text-text-secondary">
          <span className="mr-4 font-heading text-24 font-bold text-text-primary">9</span>/ 15명
          인증 완료
        </p>
        <ProgressBar value={60} className="bg-green-500" />
      </section>
    </div>
  </article>
);
