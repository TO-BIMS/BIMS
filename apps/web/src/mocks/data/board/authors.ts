import type { BoardAuthor } from '@/lib/schema/board';

// 가짜 작성자 (10번 "작성자 표시"). 탈퇴 작성자는 authorId가 null인 글·댓글로 나타낸다.
export const MOCK_AUTHOR_IDS = {
  badge: '64b000000000000000000101',
  multiBadge: '64b000000000000000000102',
  noBadge: '64b000000000000000000103',
  banned: '64b000000000000000000104',
} as const;

export const mockAuthors: Record<string, BoardAuthor> = {
  // 연동 수강생: 기수 뱃지
  [MOCK_AUTHOR_IDS.badge]: {
    nickname: '코딩하는고양이',
    badges: ['FE 16기'],
    withdrawn: false,
    image: null,
  },
  [MOCK_AUTHOR_IDS.multiBadge]: {
    nickname: '두번째수강',
    badges: ['BE 3기', 'FE 16기'],
    withdrawn: false,
    image: null,
  },
  // 연동 수강생이 아닌 회원: 뱃지 없음
  [MOCK_AUTHOR_IDS.noBadge]: { nickname: '구경꾼', badges: [], withdrawn: false, image: null },
  // 밴 중인 회원: 뱃지 없음, 밴 표시도 없음
  [MOCK_AUTHOR_IDS.banned]: { nickname: '잠시쉬는중', badges: [], withdrawn: false, image: null },
};

/** 탈퇴한 작성자 (authorId null) */
export const WITHDRAWN_AUTHOR: BoardAuthor = {
  nickname: null,
  badges: [],
  withdrawn: true,
  image: null,
};
