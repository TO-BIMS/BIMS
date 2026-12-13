import { ID, ID2 } from '../test-fixtures';
import { bannerOrderRequestSchema } from './banner-order-request-schema';
import { bannerRequestSchema } from './banner-request-schema';
import { updateBannerRequestSchema } from './update-banner-request-schema';

const banner = { imageKey: 'temp/a.webp', alt: '배너', linkUrl: null, isActive: true };

describe('09번 배너', () => {
  it('BannerRequest: alt trim 1~100자', () => {
    expect(bannerRequestSchema.safeParse(banner).success).toBe(true);
    expect(bannerRequestSchema.safeParse({ ...banner, alt: ' ' }).success).toBe(false);
    expect(bannerRequestSchema.safeParse({ ...banner, alt: 'a'.repeat(101) }).success).toBe(false);
  });

  it("BannerRequest: linkUrl은 'https://' 또는 '/' 시작, 500자 이하", () => {
    expect(
      bannerRequestSchema.safeParse({ ...banner, linkUrl: 'https://example.com' }).success,
    ).toBe(true);
    expect(bannerRequestSchema.safeParse({ ...banner, linkUrl: '/courses/fe' }).success).toBe(true);
    expect(
      bannerRequestSchema.safeParse({ ...banner, linkUrl: 'http://example.com' }).success,
    ).toBe(false);
    expect(
      bannerRequestSchema.safeParse({ ...banner, linkUrl: 'javascript:alert(1)' }).success,
    ).toBe(false);
    expect(
      bannerRequestSchema.safeParse({ ...banner, linkUrl: `/${'a'.repeat(500)}` }).success,
    ).toBe(false);
  });

  it('UpdateBannerRequest·BannerOrderRequest', () => {
    expect(updateBannerRequestSchema.safeParse({ isActive: false }).success).toBe(true);
    expect(bannerOrderRequestSchema.safeParse({ ids: [ID, ID2] }).success).toBe(true);
    expect(bannerOrderRequestSchema.safeParse({ ids: [ID, ID] }).success).toBe(false);
  });
});
