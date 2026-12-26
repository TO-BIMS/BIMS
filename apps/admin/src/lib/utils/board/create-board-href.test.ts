import { createBoardDetailHref, createBoardHref, createBoardReportHref } from './create-board-href';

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

describe('createBoardDetailHref, createBoardReportHref', () => {
  it('보던 목록의 조건을 list 하나에 그대로 담는다', () => {
    const list = new URLSearchParams({ tab: 'comments', q: '가 & 나', page: '2' });
    const detail = new URL(createBoardDetailHref(list, 'post1', 'comment1'), 'http://localhost');
    const report = new URL(createBoardReportHref(list, 'report1'), 'http://localhost');

    expect(detail.pathname).toBe('/cms/board/detail/post1');
    expect(detail.searchParams.get('commentId')).toBe('comment1');
    expect(detail.searchParams.get('list')).toBe(list.toString());
    expect(report.pathname).toBe('/cms/board/reports/report1');
    expect(report.searchParams.get('list')).toBe(list.toString());
  });
});
