import { createBoardHref } from './create-board-href';

const current = new URLSearchParams('tab=reports&status=PENDING&page=2');

describe('createBoardHref', () => {
  it('조건을 바꾸면 나머지는 두고 1쪽으로 돌아간다', () => {
    expect(createBoardHref(current, 'targetType', 'POST')).toBe(
      '/cms/board?tab=reports&status=PENDING&targetType=POST',
    );
  });

  it('값이 비면 그 조건을 지운다', () => {
    expect(createBoardHref(current, 'status', '')).toBe('/cms/board?tab=reports');
  });

  it('쪽을 바꾸면 조건은 그대로다', () => {
    expect(createBoardHref(current, 'page', '3')).toBe(
      '/cms/board?tab=reports&status=PENDING&page=3',
    );
  });
});
