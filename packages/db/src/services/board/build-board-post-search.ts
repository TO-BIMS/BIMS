import { escapeRegex } from '@repo/utils';

import { memberUsers } from '../members/member-user';

/** 대소문자 무시 부분 일치. 정규식 특수문자는 글자 그대로 (00번 "검색어 q") */
export const toSearchPattern = (q: string) => ({ $regex: escapeRegex(q), $options: 'i' });

/** 닉네임이 일치하는 회원 id. 탈퇴 회원은 내부 닉네임(withdrawn-…)이 걸리지 않게 뺀다 */
export const findAuthorIdsByNickname = async (pattern: ReturnType<typeof toSearchPattern>) => {
  const authors = await memberUsers()
    .find({ name: pattern, withdrawnAt: null }, { projection: { _id: 1 } })
    .toArray();
  return authors.map((user) => user._id);
};

/**
 * 게시판 글 검색 조건 (10번, 00번 "검색어 q"). 제목 또는 작성자 닉네임 부분 일치.
 * 탈퇴 회원은 닉네임으로 찾지 않는다(내부 닉네임이 걸리지 않게). q가 없으면 빈 조건.
 */
// SPEC: 10 PM 결정(2026-12-14) admin·web이 같이 쓰는 검색 조건을 이 한 곳에 둔다
export const buildBoardPostSearch = async (q: string | undefined) => {
  if (!q) return {};
  const pattern = toSearchPattern(q);
  return {
    $or: [{ title: pattern }, { authorId: { $in: await findAuthorIdsByNickname(pattern) } }],
  };
};
