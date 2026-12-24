import { WITHDRAWN_MEMBER_LABEL } from '@/lib/constants';
import type { AdminBoardAuthor } from '@/lib/schema/board';

/** 목록 표의 작성자·신고자 이름 */
export const BoardAuthorName = ({ author }: { author: AdminBoardAuthor }) =>
  author.withdrawn ? (
    <span className="text-text-secondary">{WITHDRAWN_MEMBER_LABEL}</span>
  ) : (
    author.nickname
  );
