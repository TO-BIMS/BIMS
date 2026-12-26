import type { RiskStudent } from '@/lib/schema/dashboard';
import { getRiskReasonText } from '@/lib/utils/dashboard';

export const RiskList = ({ risks }: { risks: RiskStudent[] }) => {
  if (risks.length === 0) {
    return <p className="text-14 text-text-secondary">위험 신호 수강생이 없습니다.</p>;
  }

  return (
    <ul className="flex flex-col gap-10 text-14">
      {risks.map((risk) => {
        // 지각만 해당하면 한 단계 약한 색으로 보인다
        const isLateOnly = risk.reasons.every((reason) => reason === 'LATE_COUNT');
        return (
          <li key={risk.studentId} className="flex justify-between gap-8">
            <span className="shrink-0 font-bold text-text-primary">{risk.name}</span>
            <span className={isLateOnly ? 'text-status-caution-fg' : 'text-status-error-fg'}>
              {getRiskReasonText(risk)}
            </span>
          </li>
        );
      })}
    </ul>
  );
};
