import type { RecruitState } from '@repo/db/schemas';

/** web 모집 상태 배지 문구 (04번, 2026-12-20 PM 결정). 상태는 응답의 recruitState를 그대로 쓴다 */
export const RECRUIT_STATE_LABELS: Record<RecruitState, string> = {
  UPCOMING: '모집 예정',
  OPEN: '모집 중',
  CLOSED: '모집 마감',
};
