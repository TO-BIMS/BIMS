import { createCmsPostRequestSchema } from './create-cms-post-request-schema';
import { updateCmsPostRequestSchema } from './update-cms-post-request-schema';

const img = '<img src="https://cdn.example.com/cms/a.webp">';
const post = {
  type: 'NEWS',
  title: '소식',
  contentHtml: '<p>본문</p>',
  imageKeys: [],
  thumbnailKey: null,
  cohortId: null,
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

  it.each([
    [{ title: ' ' }, '제목을 입력해 주세요.'],
    [{ title: 'a'.repeat(101) }, '제목은 100자 이내로 입력해 주세요.'],
    [{ contentHtml: '<p></p>' }, '본문을 입력해 주세요.'],
    [{ contentHtml: 'a'.repeat(20_001) }, '본문은 20,000자 이내로 입력해 주세요.'],
    [{ contentHtml: `<p>본문</p>${img.repeat(6)}` }, '이미지는 5장까지 첨부할 수 있습니다'],
  ])('CmsPostRequest: 오류 문구 %#', (change, message) => {
    const result = updateCmsPostRequestSchema.safeParse({ ...post, ...change });
    expect(result.error?.issues.map((issue) => issue.message)).toEqual([message]);
  });

  it('CmsPostRequest: 제목 trim 1~100자', () => {
    expect(updateCmsPostRequestSchema.safeParse({ ...post, title: 'a'.repeat(101) }).success).toBe(
      false,
    );
  });
});

describe('09번 인터뷰 기수 (2026-12-15)', () => {
  const COHORT_ID = '6751a1b2c3d4e5f6a7b8c9d0';
  const fieldErrors = (input: unknown) =>
    createCmsPostRequestSchema.safeParse(input).error?.issues.map((issue) => issue.message);

  it('인터뷰는 기수 필수(임시저장 포함)', () => {
    const interview = { ...post, type: 'INTERVIEW', action: 'DRAFT' };
    expect(fieldErrors(interview)).toEqual(['기수를 선택해 주세요.']);
    expect(
      createCmsPostRequestSchema.safeParse({ ...interview, cohortId: COHORT_ID }).success,
    ).toBe(true);
  });

  it('뉴스는 기수를 받지 않는다', () => {
    expect(fieldErrors({ ...post, action: 'PUBLISH', cohortId: COHORT_ID })).toEqual([
      '뉴스에는 기수를 지정할 수 없습니다.',
    ]);
    expect(updateCmsPostRequestSchema.safeParse({ ...post, cohortId: COHORT_ID }).success).toBe(
      false,
    );
  });
});
