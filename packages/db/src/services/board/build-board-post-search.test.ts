import { beforeEach, describe, expect, it, vi } from 'vitest';

import { memberUsers } from '../members/member-user';
import { buildBoardCommentSearch } from './build-board-comment-search';
import { buildBoardPostSearch } from './build-board-post-search';

vi.mock('../members/member-user', () => ({ memberUsers: vi.fn() }));

const find = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(memberUsers).mockReturnValue({ find } as never);
  find.mockReturnValue({ toArray: async () => [{ _id: 'author-1' }] });
});

describe('buildBoardPostSearch (10번 목록 검색)', () => {
  it('제목 또는 탈퇴하지 않은 회원의 닉네임, 정규식 특수문자는 글자 그대로', async () => {
    const pattern = { $regex: 'a\\.b', $options: 'i' };
    expect(await buildBoardPostSearch('a.b')).toEqual({
      $or: [{ title: pattern }, { authorId: { $in: ['author-1'] } }],
    });
    expect(find.mock.calls[0]?.[0]).toEqual({ name: pattern, withdrawnAt: null });
  });

  it('검색어가 없으면 빈 조건이고 회원을 조회하지 않는다', async () => {
    expect(await buildBoardPostSearch(undefined)).toEqual({});
    expect(await buildBoardPostSearch('')).toEqual({});
    expect(memberUsers).not.toHaveBeenCalled();
  });
});

describe('buildBoardCommentSearch (10번 관리자 댓글 목록 검색)', () => {
  it('댓글 내용 또는 탈퇴하지 않은 회원의 닉네임', async () => {
    const pattern = { $regex: '버그', $options: 'i' };
    expect(await buildBoardCommentSearch('버그')).toEqual({
      $or: [{ content: pattern }, { authorId: { $in: ['author-1'] } }],
    });
    expect(find.mock.calls[0]?.[0]).toEqual({ name: pattern, withdrawnAt: null });
  });

  it('검색어가 없으면 빈 조건', async () => {
    expect(await buildBoardCommentSearch(undefined)).toEqual({});
    expect(memberUsers).not.toHaveBeenCalled();
  });
});
