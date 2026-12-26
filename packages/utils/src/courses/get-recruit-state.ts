type RecruitPeriod = { recruitStartAt: Date; recruitEndAt: Date };

/** 04번 모집 표시. 서버 시각 now로만 판단한다(시작·마감 시각 포함) */
export const getRecruitState = ({ recruitStartAt, recruitEndAt }: RecruitPeriod, now: Date) => {
  if (now < recruitStartAt) return 'UPCOMING' as const;
  if (now <= recruitEndAt) return 'OPEN' as const;
  return 'CLOSED' as const;
};
