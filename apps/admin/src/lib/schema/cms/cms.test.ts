import { createCmsPostRequestSchema } from './create-cms-post-request-schema';
import { updateCmsPostRequestSchema } from './update-cms-post-request-schema';

const img = '<img src="https://cdn.example.com/cms/a.webp">';
const post = {
  type: 'NEWS',
  title: '소식',
  contentHtml: '<p>본문</p>',
  imageKeys: [],
  thumbnailKey: null,
};

describe('09번 CMS 요청', () => {
  it('CreateCmsPostRequest: action 필수', () => {
    expect(createCmsPostRequestSchema.safeParse({ ...post, action: 'DRAFT' }).success).toBe(true);
    expect(createCmsPostRequestSchema.safeParse(post).success).toBe(false);
    expect(createCmsPostRequestSchema.safeParse({ ...post, action: 'HIDE' }).success).toBe(false);
  });

  it('CmsPostRequest: 본문 텍스트 1~20,000자, 이미지 5개 이하', () => {
    expect(updateCmsPostRequestSchema.safeParse({ ...post, contentHtml: '<p></p>' }).success).toBe(
      false,
    );
    expect(
      updateCmsPostRequestSchema.safeParse({
        ...post,
        contentHtml: `<p>${'가'.repeat(20_000)}</p>`,
      }).success,
    ).toBe(true);
    expect(
      updateCmsPostRequestSchema.safeParse({
        ...post,
        contentHtml: `<p>${'가'.repeat(20_001)}</p>`,
      }).success,
    ).toBe(false);
    expect(
      updateCmsPostRequestSchema.safeParse({ ...post, contentHtml: `<p>본문</p>${img.repeat(6)}` })
        .success,
    ).toBe(false);
    const six = Array.from({ length: 6 }, (_, i) => `cms/${i}.webp`);
    expect(updateCmsPostRequestSchema.safeParse({ ...post, imageKeys: six }).success).toBe(false);
  });

  it('CmsPostRequest: 제목 trim 1~100자', () => {
    expect(updateCmsPostRequestSchema.safeParse({ ...post, title: 'a'.repeat(101) }).success).toBe(
      false,
    );
  });
});
