import { AUTHOR_TAG_BANNED, AUTHOR_TAG_MEMBER, AUTHOR_TAG_WITHDRAWN } from '@/lib/constants';
import type { Author, AuthorTag } from '@/types';

/**
 * 작성자 옆에 보일 태그 목록. 어떤 작성자든 최소 1개를 돌려준다.
 * - 탈퇴: '탈퇴'만, 정지: '정지'만 (기수 태그는 숨긴다)
 * - 그 밖: 기수 태그, 기수가 없으면 '회원'
 * SPEC: 10 명세는 기수가 없으면 뱃지 없음, 탈퇴도 뱃지 없음이다. 사용자 결정(2026-12-10)으로
 * 모든 작성자에게 태그를 1개 이상 보이도록 바꿨다. 명세 수정 필요.
 */
export const getAuthorTags = (author: Author): AuthorTag[] => {
  if (author.withdrawn) return [{ label: AUTHOR_TAG_WITHDRAWN, kind: 'withdrawn' }];
  if (author.banned) return [{ label: AUTHOR_TAG_BANNED, kind: 'banned' }];

  const cohortTags: AuthorTag[] = author.badges.map((badge) => ({ label: badge, kind: 'cohort' }));
  return cohortTags.length > 0 ? cohortTags : [{ label: AUTHOR_TAG_MEMBER, kind: 'member' }];
};
