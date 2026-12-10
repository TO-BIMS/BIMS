/** createdAt 정렬. 날짜 형식이 섞여 있어 MockAPI 정렬을 믿지 않고 한 번 더 정렬한다 */
export const compareByCreatedAt =
  <T extends { createdAt: string }>(order: 'asc' | 'desc') =>
  (a: T, b: T) => {
    const diff = Date.parse(a.createdAt || '0') - Date.parse(b.createdAt || '0');
    return order === 'asc' ? diff : -diff;
  };
