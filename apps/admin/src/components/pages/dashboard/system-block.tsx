import { CardLinkButton } from './card-link-button';
import { DashboardCard } from './dashboard-card';

// 시안(ADM-03) 예시 값. JavaScript 단계에서 GET /api/dashboard/system 응답으로 바꾼다.
const LOGS = [
  { at: '12.16 11:42', admin: '데모 관리자', summary: 'FE 17기 신청 검토 시작' },
  { at: '12.16 10:05', admin: '데모 매니저', summary: '출결 1건 수정 (조하준)' },
  { at: '12.15 17:31', admin: '데모 슈퍼관리자', summary: '관리자 계정 1개 생성' },
  { at: '12.15 16:20', admin: '데모 관리자', summary: 'FE 16기 2차 프로젝트 팀 수정' },
  { at: '12.15 15:02', admin: '데모 관리자', summary: 'FE 17기 신청 합격 처리' },
];

export const SystemBlock = () => (
  <DashboardCard title="최근 감사 로그" action={<CardLinkButton label="감사 로그 이동" />}>
    <ul className="flex flex-col gap-12">
      {LOGS.map((log) => (
        <li key={log.at} className="flex gap-12 text-14">
          <span className="w-80 shrink-0 text-12 leading-[20px] text-text-secondary">{log.at}</span>
          <span className="text-text-body">
            <span className="font-bold text-text-primary">{log.admin}</span> · {log.summary}
          </span>
        </li>
      ))}
    </ul>
  </DashboardCard>
);
