import { describe, expect, it } from 'vitest';

import { zodErrorToFields } from './zod-error-to-fields';

describe('zodErrorToFields', () => {
  it('최상위 필드마다 첫 메시지 하나', () => {
    const issues = [
      { path: ['title'], message: '제목은 2자 이상' },
      { path: ['tags', 0], message: '태그 필수' },
      { path: ['tags', 1], message: '태그 필수(두 번째)' },
    ];
    expect(zodErrorToFields(issues)).toEqual({ title: '제목은 2자 이상', tags: '태그 필수' });
  });

  it('경로가 없는 오류는 fields에 넣지 않는다', () => {
    expect(zodErrorToFields([{ path: [], message: '잘못된 값' }])).toEqual({});
  });
});
