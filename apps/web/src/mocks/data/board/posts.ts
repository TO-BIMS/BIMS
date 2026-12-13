import type { Id } from '@repo/db/schemas';

import type { PostDetail } from '@/lib/schema/board';
import { MOCK_ME_ID } from '@/mocks/data/me';

import { MOCK_AUTHOR_IDS } from './authors';

/**
 * 메모리 글 데이터. PostDetail에서 응답할 때 계산하는 값(author·isMine·commentCount)을 빼고
 * 작성자 id(탈퇴면 null)와 숨김·삭제 상태만 더했다.
 */
export type MockPostRecord = Omit<PostDetail, 'author' | 'isMine' | 'commentCount'> & {
  authorId: Id | null;
  hidden: boolean;
  deleted: boolean;
};

const toPostId = (n: number) => `64c${n.toString(16).padStart(21, '0')}`;
// 1번 글이 가장 오래되고, 번호가 클수록 최근 글이다(하루 간격)
const toCreatedAt = (n: number) => new Date(Date.UTC(2026, 10, 20 + n, 1, 0)).toISOString();

const SEEDS: {
  title: string;
  authorId: Id | null;
  edited?: boolean;
  hidden?: boolean;
  deleted?: boolean;
}[] = [
  { title: '부트캠프 첫 주 후기', authorId: MOCK_AUTHOR_IDS.badge },
  { title: 'Git 브랜치 전략 질문드립니다', authorId: MOCK_AUTHOR_IDS.noBadge },
  { title: '탈퇴한 사용자가 남긴 글', authorId: null },
  { title: 'React 상태 관리 공부 자료 공유', authorId: MOCK_AUTHOR_IDS.multiBadge, edited: true },
  { title: '알고리즘 스터디 모집합니다', authorId: MOCK_ME_ID },
  { title: '숨김 처리된 글(목록에 보이면 안 됨)', authorId: MOCK_AUTHOR_IDS.noBadge, hidden: true },
  { title: '포트폴리오 피드백 부탁드려요', authorId: MOCK_AUTHOR_IDS.banned },
  { title: '삭제된 글(목록에 보이면 안 됨)', authorId: MOCK_AUTHOR_IDS.badge, deleted: true },
  { title: 'TypeScript 제네릭이 어려워요', authorId: MOCK_AUTHOR_IDS.badge },
  { title: '팀 프로젝트 회고', authorId: MOCK_AUTHOR_IDS.multiBadge },
  { title: '면접 준비 팁 있을까요?', authorId: MOCK_AUTHOR_IDS.noBadge },
  { title: 'CSS Grid 정리', authorId: MOCK_ME_ID, edited: true },
  { title: 'Next.js App Router 질문', authorId: MOCK_AUTHOR_IDS.badge },
  { title: '오늘 배운 것: 테스트 코드', authorId: MOCK_AUTHOR_IDS.multiBadge },
];

export const createMockPosts = (): MockPostRecord[] =>
  SEEDS.map((seed, index) => {
    const n = index + 1;
    const createdAt = toCreatedAt(n);
    return {
      id: toPostId(n),
      title: seed.title,
      contentHtml: `<p>${seed.title} 본문입니다.</p><p>MSW 가짜 데이터예요.</p>`,
      imageKeys: [],
      authorId: seed.authorId,
      createdAt,
      updatedAt: seed.edited
        ? new Date(Date.parse(createdAt) + 3_600_000).toISOString()
        : createdAt,
      hidden: seed.hidden ?? false,
      deleted: seed.deleted ?? false,
    };
  });

export const MOCK_POST_IDS = {
  /** 댓글이 있는 글 (숨김·삭제 댓글 포함) */
  withComments: toPostId(1),
  /** 내가 쓴 글 */
  mine: toPostId(5),
  hidden: toPostId(6),
  deleted: toPostId(8),
} as const;
