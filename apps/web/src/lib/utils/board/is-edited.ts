/** 작성 직후의 저장 시각 차이는 수정으로 보지 않는다 */
const EDIT_THRESHOLD_MS = 60 * 1000;

/** 글·댓글이 작성 후 수정되었는지. updatedAt이 createdAt보다 1분 이상 늦으면 수정된 것 */
export const isEdited = ({ createdAt, updatedAt }: { createdAt: string; updatedAt: string }) => {
  const created = Date.parse(createdAt);
  const updated = Date.parse(updatedAt);
  if (Number.isNaN(created) || Number.isNaN(updated)) return false;
  return updated - created >= EDIT_THRESHOLD_MS;
};
