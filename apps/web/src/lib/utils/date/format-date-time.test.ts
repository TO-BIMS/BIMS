import { describe, expect, it } from 'vitest';

import { formatDateTime } from './format-date-time';

describe('formatDateTime', () => {
  it('UTC 시각을 한국 시간 YYYY.MM.DD HH:mm으로 바꾼다', () => {
    expect(formatDateTime('2026-12-10T04:05:00.000Z')).toBe('2026.12.10 13:05');
  });

  it('한국 시간으로 날짜가 넘어가면 다음 날로 표시하고, 자정은 00시로 쓴다', () => {
    expect(formatDateTime('2026-12-10T15:00:00.000Z')).toBe('2026.12.11 00:00');
  });

  it('읽을 수 없는 값이면 빈 문자열', () => {
    expect(formatDateTime('not-a-date')).toBe('');
  });
});
