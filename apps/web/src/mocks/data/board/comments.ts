import type { Id } from '@repo/db/schemas';

import type { BoardComment } from '@/lib/schema/board';
import { MOCK_ME_ID } from '@/mocks/data/me';

import { MOCK_AUTHOR_IDS } from './authors';
import { MOCK_POST_IDS } from './posts';

/** 메모리 댓글 데이터. BoardComment에서 author·isMine을 빼고 글 id·작성자 id·숨김·삭제 상태를 더했다 */
export type MockCommentRecord = Omit<BoardComment, 'author' | 'isMine'> & {
  postId: Id;
  authorId: Id | null;
  hidden: boolean;
  deleted: boolean;
};

const toCommentId = (n: number) => `64d${n.toString(16).padStart(21, '0')}`;
const toCreatedAt = (n: number) => new Date(Date.UTC(2026, 11, 1, n, 0)).toISOString();

const SEEDS: {
  postId: Id;
  content: string;
  authorId: Id | null;
  hidden?: boolean;
  deleted?: boolean;
}[] = [
  {
    postId: MOCK_POST_IDS.withComments,
    content: '저도 첫 주가 제일 힘들었어요!',
    authorId: MOCK_AUTHOR_IDS.noBadge,
  },
  { postId: MOCK_POST_IDS.withComments, content: '탈퇴한 사람이 남긴 댓글', authorId: null },
  {
    postId: MOCK_POST_IDS.withComments,
    content: '숨김 처리된 댓글(세면 안 됨)',
    authorId: MOCK_AUTHOR_IDS.badge,
    hidden: true,
  },
  {
    postId: MOCK_POST_IDS.withComments,
    content: '삭제된 댓글(세면 안 됨)',
    authorId: MOCK_AUTHOR_IDS.badge,
    deleted: true,
  },
  {
    postId: MOCK_POST_IDS.withComments,
    content: '<b>태그</b>는 글자로 보여야 해요\n줄바꿈도 유지',
    authorId: MOCK_ME_ID,
  },
  {
    postId: MOCK_POST_IDS.mine,
    content: '스터디 참여하고 싶어요',
    authorId: MOCK_AUTHOR_IDS.banned,
  },
  { postId: MOCK_POST_IDS.mine, content: '저도요!', authorId: MOCK_AUTHOR_IDS.multiBadge },
];

export const createMockComments = (): MockCommentRecord[] =>
  SEEDS.map((seed, index) => {
    const createdAt = toCreatedAt(index + 1);
    return {
      id: toCommentId(index + 1),
      postId: seed.postId,
      content: seed.content,
      authorId: seed.authorId,
      createdAt,
      updatedAt: createdAt,
      hidden: seed.hidden ?? false,
      deleted: seed.deleted ?? false,
    };
  });
