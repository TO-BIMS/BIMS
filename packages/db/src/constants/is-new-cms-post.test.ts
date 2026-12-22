import { describe, expect, it } from 'vitest';

import { isNewCmsPost } from './is-new-cms-post';

const now = new Date('2026-12-31T00:00:00.000Z');

describe('isNewCmsPost', () => {
  it('뉴스는 게시한 지 30일 직전까지 true, 30일이 되면 false', () => {
    const news = (publishedAt: string) => ({
      type: 'NEWS' as const,
      publishedAt: new Date(publishedAt),
    });
    expect(isNewCmsPost(news('2026-12-01T00:00:00.001Z'), now)).toBe(true);
    expect(isNewCmsPost(news('2026-12-01T00:00:00.000Z'), now)).toBe(false);
  });

  it('게시한 적 없는 뉴스는 true', () => {
    expect(isNewCmsPost({ type: 'NEWS' }, now)).toBe(true);
    expect(isNewCmsPost({ type: 'NEWS', publishedAt: null }, now)).toBe(true);
  });

  it('인터뷰는 항상 false', () => {
    expect(isNewCmsPost({ type: 'INTERVIEW' }, now)).toBe(false);
    expect(isNewCmsPost({ type: 'INTERVIEW', publishedAt: now }, now)).toBe(false);
  });
});
