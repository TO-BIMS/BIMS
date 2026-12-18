import { InProgressCohortCard } from './in-progress-cohort-card';
import { RecruitingCohortCard } from './recruiting-cohort-card';

// 시안(ADM-03) 예시 값. JavaScript 단계에서 GET /api/dashboard/cohorts 응답으로 바꾼다.
export const CohortsBlock = () => (
  <div className="flex flex-col gap-16">
    <InProgressCohortCard
      courseCode="BE"
      name="백엔드 8기"
      status="팀 프로젝트"
      dday="수료 D-14"
      isDdayUrgent
      period="2026.07.06 ~ 2026.12.30"
      risks={[{ name: '김태윤', reason: '출석률 79.5%' }]}
      metrics={[
        { label: '진도율', value: '91%', bar: 91 },
        { label: '누적 출석률', value: '91.4%', bar: 91.4 },
        { label: '프로젝트 진척', value: '75%', bar: 75 },
        { label: '과제 제출률', value: '94%', bar: 94 },
        { label: '미제출 과제', value: '5건', bar: 20, isMuted: true },
      ]}
      completed={21}
      total={22}
      completionBar={95}
    />
    <InProgressCohortCard
      courseCode="AI"
      name="AI 2기"
      status="수업 중"
      dday="수료 D-72"
      isDdayUrgent={false}
      period="2026.09.07 ~ 2027.02.26"
      risks={[]}
      metrics={[
        { label: '진도율', value: '58%', bar: 58 },
        { label: '누적 출석률', value: '95.0%', bar: 95 },
      ]}
      completed={20}
      total={20}
      completionBar={100}
    />
    <InProgressCohortCard
      courseCode="FE"
      name="프론트엔드 16기"
      status="수업 중"
      dday="수료 D-105"
      isDdayUrgent={false}
      period="2026.10.05 ~ 2027.03.31"
      risks={[
        { name: '조하준', reason: '출석률 76.9% · 연속 결석 3일' },
        { name: '이서연', reason: '출석률 78.8%' },
        { name: '박민준', reason: '누적 지각 5회', isCaution: true },
      ]}
      metrics={[
        { label: '진도율', value: '41%', bar: 41 },
        { label: '누적 출석률', value: '93.8%', bar: 93.8 },
        { label: '프로젝트 진척', value: '10%', bar: 10 },
        { label: '과제 제출률', value: '96%', bar: 96 },
        { label: '미제출 과제', value: '2건', bar: 8, isMuted: true },
      ]}
      completed={26}
      total={28}
      completionBar={93}
    />
    <RecruitingCohortCard />
  </div>
);
