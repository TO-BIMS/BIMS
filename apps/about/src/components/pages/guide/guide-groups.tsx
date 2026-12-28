import type { ContentGroup } from '@/components/ui';
import { FEATURE_COUNTS, HOMEPAGE_FEATURES, QR_FEATURES } from '@/lib/constants';

import { AdminFeatureList, FeatureItems } from './feature-lists';
import { ScenarioSteps } from './scenario-steps';
import { ATTENDANCE_STEPS, ENROLL_STEPS, NEWS_STEPS } from './scenarios';
import { ScreenTour } from './screen-tour';
import {
  TOUR_APPLICATION,
  TOUR_APPLY,
  TOUR_ATTENDANCE,
  TOUR_DASHBOARD,
  TOUR_NEWS,
  TOUR_QR,
  TOUR_WEB_HOME,
} from './tours';

const FOUR_COLUMNS_CLASS = 'min-[1440px]:grid-cols-4';

/** 튜토리얼의 본문과 목차. 홈이 이 id로 이동하므로 바꾸면 홈의 링크도 고친다 */
export const GUIDE_GROUPS: ContentGroup[] = [
  {
    id: 'features',
    title: '전체 기능',
    items: [
      {
        id: 'features-admin',
        title: `관리자 시스템 (${FEATURE_COUNTS.admin}개)`,
        content: <AdminFeatureList />,
      },
      {
        id: 'features-homepage',
        title: `사용자 홈페이지 (${FEATURE_COUNTS.homepage}개)`,
        content: <FeatureItems items={HOMEPAGE_FEATURES} className={FOUR_COLUMNS_CLASS} />,
      },
      {
        id: 'features-qr',
        title: `QR 출결 (${FEATURE_COUNTS.qr}개)`,
        content: <FeatureItems items={QR_FEATURES} className={FOUR_COLUMNS_CLASS} />,
      },
    ],
  },
  {
    id: 'tour',
    title: '화면 둘러보기',
    description: '번호가 붙은 곳마다 어떤 기능인지 설명합니다.',
    items: [
      { id: 'tour-web-home', title: 'web 메인', content: <ScreenTour {...TOUR_WEB_HOME} /> },
      { id: 'tour-apply', title: '신청 폼', content: <ScreenTour {...TOUR_APPLY} /> },
      { id: 'tour-qr', title: 'QR 출결', content: <ScreenTour {...TOUR_QR} /> },
      {
        id: 'tour-dashboard',
        title: 'admin 대시보드',
        content: <ScreenTour {...TOUR_DASHBOARD} />,
      },
      { id: 'tour-application', title: '신청 상세', content: <ScreenTour {...TOUR_APPLICATION} /> },
      { id: 'tour-attendance', title: '출결 현황', content: <ScreenTour {...TOUR_ATTENDANCE} /> },
      { id: 'tour-news', title: '뉴스 편집', content: <ScreenTour {...TOUR_NEWS} /> },
    ],
  },
  {
    id: 'scenarios',
    title: '시나리오',
    description: '실제로 쓰는 순서대로 화면이 어떻게 이어지는지 보여 줍니다.',
    items: [
      {
        id: 'scenario-enroll',
        title: '신청 → 합격 → 수강 확정 → 커뮤니티 뱃지',
        content: <ScenarioSteps steps={ENROLL_STEPS} />,
      },
      {
        id: 'scenario-attendance',
        title: 'QR 출결 → 관리자 화면 자동 반영',
        content: <ScenarioSteps steps={ATTENDANCE_STEPS} />,
      },
      {
        id: 'scenario-news',
        title: '뉴스 작성 → 홈페이지 반영',
        content: <ScenarioSteps steps={NEWS_STEPS} />,
      },
    ],
  },
];
