import { ID, ID2 } from '../test-fixtures';
import { bannerOrderRequestSchema } from './banner-order-request-schema';
import { bannerRequestSchema } from './banner-request-schema';
import { updateBannerRequestSchema } from './update-banner-request-schema';

const banner = {
  imageKey: 'temp/a.webp',
  mobileImageKey: 'temp/b.webp',
  textColor: 'DARK',
  alt: '배너',
  subtitle: '소제목',
  title: '제목',
  description: '설명',
  linkUrl: null,
  isActive: true,
};

describe('09번 배너', () => {
  it.each([
    ['alt', 100, '대체 텍스트를 입력해 주세요.', '대체 텍스트는 100자 이내로 입력해 주세요.'],
    ['subtitle', 50, '소제목을 입력해 주세요.', '소제목은 50자 이내로 입력해 주세요.'],
    ['title', 60, '제목을 입력해 주세요.', '제목은 60자 이내로 입력해 주세요.'],
    ['description', 150, '설명을 입력해 주세요.', '설명은 150자 이내로 입력해 주세요.'],
  ])('BannerRequest: %s는 trim 1~%i자', (field, max, required, tooLong) => {
    const messageOf = (value: unknown) =>
      bannerRequestSchema.safeParse({ ...banner, [field]: value }).error?.issues[0]?.message;
    expect(messageOf('a'.repeat(max))).toBeUndefined();
    expect(messageOf(' ')).toBe(required);
    expect(messageOf(undefined)).toBe(required);
    expect(messageOf('a'.repeat(max + 1))).toBe(tooLong);
  });

  it.each([
    ['imageKey', 'PC 배경 이미지를 올려 주세요.'],
    ['mobileImageKey', '모바일 배경 이미지를 올려 주세요.'],
  ])('BannerRequest: %s 필수', (field, required) => {
    for (const value of ['', undefined]) {
      const { error } = bannerRequestSchema.safeParse({ ...banner, [field]: value });
      expect(error?.issues[0]?.message).toBe(required);
    }
  });

  it('BannerRequest: textColor는 DARK·LIGHT만, 필수', () => {
    const isValid = (textColor: unknown) =>
      bannerRequestSchema.safeParse({ ...banner, textColor }).success;
    expect(['DARK', 'LIGHT'].every(isValid)).toBe(true);
    expect([undefined, null, '', 'dark'].some(isValid)).toBe(false);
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
