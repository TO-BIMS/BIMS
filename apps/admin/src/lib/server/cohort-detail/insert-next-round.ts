import 'server-only';

const ATTEMPT_MAX = 3;

/** 차수를 "가장 큰 차수 + 1"로 매겨 넣고 그 차수를 돌려준다. 동시에 만들어 겹치면 다시 매긴다(최대 3회, 19번) */
export const insertNextRound = async (
  findLast: () => Promise<{ round: number } | null>,
  insert: (round: number) => Promise<unknown>,
) => {
  for (let attempt = 1; ; attempt += 1) {
    const round = ((await findLast())?.round ?? 0) + 1;
    try {
      await insert(round);
      return round;
    } catch (error) {
      const isDuplicate = (error as { code?: number }).code === 11000;
      if (!isDuplicate || attempt === ATTEMPT_MAX) throw error;
    }
  }
};
