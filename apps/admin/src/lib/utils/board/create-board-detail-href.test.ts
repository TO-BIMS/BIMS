import { createBoardDetailHref } from './create-board-detail-href';

describe('createBoardDetailHref', () => {
  it('보던 목록의 조건을 list 하나에 그대로 담는다', () => {
    const current = new URLSearchParams({ tab: 'comments', q: '가 & 나', page: '2' });
    const url = new URL(createBoardDetailHref(current, 'post1', 'comment1'), 'http://localhost');

    expect(url.pathname).toBe('/cms/board/detail/post1');
    expect(url.searchParams.get('commentId')).toBe('comment1');
    expect(url.searchParams.get('list')).toBe(current.toString());
  });
});
