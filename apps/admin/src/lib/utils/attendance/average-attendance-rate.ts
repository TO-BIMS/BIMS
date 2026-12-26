/**
 * 수강생별 출석률의 평균, 소수점 첫째 자리까지. 수업일수가 0인 수강생(null)은 빼고, 모두 빠지면 null.
 * SPEC: 19 PM 결정(2026-12-17) 수강생별로 반올림한 값을 평균한다. 보고서와 기수 상세가 함께 쓴다
 */
export const averageAttendanceRate = (rates: (number | null)[]) => {
  let total = 0;
  let count = 0;
  for (const rate of rates) {
    if (rate === null) continue;
    total += rate;
    count += 1;
  }
  return count === 0 ? null : Number((total / count).toFixed(1));
};
