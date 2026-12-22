import { bannerSchema } from './banner-schema';
import { cmsPostDetailSchema } from './cms-post-detail-schema';
import { cmsPostListQuerySchema } from './cms-post-list-query-schema';

const ID = '6751a1b2c3d4e5f6a7b8c9d0';

describe('09번 web', () => {
  it('Banner: linkUrl null 가능', () => {
    expect(
      bannerSchema.safeParse({
        id: ID,
        imageUrl: 'https://cdn.example.com/cms/a.webp',
        mobileImageUrl: 'https://cdn.example.com/cms/a.webp',
        alt: '배너',
        subtitle: '소제목',
        title: '제목',
        description: '설명',
        linkUrl: null,
        textColor: 'DARK',
      }).success,
    ).toBe(true);
  });

  it('CmsPostDetail: 카드 필드 + contentHtml', () => {
    const card = {
      id: ID,
      type: 'NEWS',
      title: '소식',
      thumbnailUrl: null,
      excerpt: '본문',
      publishedAt: '2026-12-01T00:00:00.000Z',
      cohortBadge: null,
      isNew: true,
    };
    expect(cmsPostDetailSchema.safeParse({ ...card, contentHtml: '<p>본문</p>' }).success).toBe(
      true,
    );
    expect(cmsPostDetailSchema.safeParse(card).success).toBe(false);
  });

  it('CmsPostListQuery: type 필수, limit 1~8 기본 8', () => {
    expect(cmsPostListQuerySchema.parse({ type: 'NEWS' })).toEqual({
      type: 'NEWS',
      page: 1,
      limit: 8,
    });
    expect(cmsPostListQuerySchema.parse({ type: 'INTERVIEW', limit: '4' }).limit).toBe(4);
    expect(cmsPostListQuerySchema.safeParse({ type: 'NEWS', limit: '9' }).success).toBe(false);
    expect(cmsPostListQuerySchema.safeParse({}).success).toBe(false);
  });

  it('CmsPostListQuery: q는 trim 후 50자까지, 빈 값은 없는 것으로 본다', () => {
    const parseQ = (q: string) => cmsPostListQuerySchema.safeParse({ type: 'NEWS', q });
    expect(parseQ(' 모집 ').data?.q).toBe('모집');
    expect(parseQ(' ').data?.q).toBeUndefined();
    expect(parseQ('a'.repeat(50)).success).toBe(true);
    expect(parseQ('a'.repeat(51)).success).toBe(false);
  });
});
