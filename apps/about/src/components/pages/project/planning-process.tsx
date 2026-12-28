import { CONTENT_PLAN_URL, DEV_GUIDE_URL, WIREFRAME_URL } from '@/lib/constants';

import { CardList } from './card-list';
import { SubSection } from './sub-section';

const STEPS = [
  {
    title: '1. 개발 컨벤션',
    text: '협업 방식, 브랜치, 자동 검사, 배포, 코드 구조를 먼저 정했습니다.',
  },
  {
    title: '2. 콘텐츠 기획서',
    text: '문제 정의부터 사용자 · 관리자 기능, 운영 정책까지 정리했습니다.',
  },
  {
    title: '3. 화면설계서',
    text: '앞의 두 문서를 바탕으로 IA, User Flow, 화면별 와이어프레임을 만들었습니다.',
  },
];

const DOCUMENTS = [
  {
    title: '개발 컨벤션',
    text: 'docs/planning/dev-guide.md',
    link: { href: DEV_GUIDE_URL, text: 'GitHub에서 보기' },
  },
  {
    title: '콘텐츠 기획서',
    text: 'docs/planning/content-plan.md',
    link: { href: CONTENT_PLAN_URL, text: 'GitHub에서 보기' },
  },
  {
    title: '화면설계서',
    text: 'IA · User Flow · 화면별 와이어프레임',
    link: { href: WIREFRAME_URL, text: 'Figma에서 보기' },
  },
];

/** 기획 순서와 기획 문서 링크 */
export const PlanningProcess = () => (
  <div className="flex flex-col gap-40 md:gap-44">
    <ol className="divide-y-1 divide-border-brand-subtle">
      {STEPS.map((step) => (
        <li
          key={step.title}
          className="flex flex-col gap-6 py-24 first:pt-0 last:pb-0 md:gap-10 md:py-36"
        >
          <h4 className="font-ibm-plex text-17 leading-[26px] font-bold text-text-primary md:text-22 md:leading-[34px]">
            {step.title}
          </h4>
          <p className="text-14 leading-[24px] text-text-secondary md:text-16 md:leading-[28px]">
            {step.text}
          </p>
        </li>
      ))}
    </ol>
    <SubSection title="기획 문서">
      <CardList columns={3} items={DOCUMENTS} />
    </SubSection>
  </div>
);
