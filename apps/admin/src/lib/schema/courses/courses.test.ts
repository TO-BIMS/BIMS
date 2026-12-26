import { createCourseRequestSchema } from './create-course-request-schema';
import { updateCourseRequestSchema } from './update-course-request-schema';

const course = {
  code: 'FE',
  name: '프론트엔드',
  slug: 'frontend-bootcamp',
  templateKey: 'fe',
  summary: '',
  thumbnailKey: 'temp/thumb.webp',
  isVisible: false,
};

describe('04번 과정 요청', () => {
  it('CreateCourseRequest: code 대문자 2~10, slug 소문자·숫자·하이픈 2~50', () => {
    expect(createCourseRequestSchema.safeParse(course).success).toBe(true);
    expect(createCourseRequestSchema.safeParse({ ...course, code: 'fe' }).success).toBe(false);
    expect(createCourseRequestSchema.safeParse({ ...course, code: 'F' }).success).toBe(false);
    expect(createCourseRequestSchema.safeParse({ ...course, slug: 'Front' }).success).toBe(false);
    expect(createCourseRequestSchema.safeParse({ ...course, slug: 'a' }).success).toBe(false);
    expect(
      createCourseRequestSchema.safeParse({ ...course, summary: 'a'.repeat(201) }).success,
    ).toBe(false);
    expect(createCourseRequestSchema.safeParse({ ...course, isVisible: undefined }).success).toBe(
      false,
    );
  });

  it('CreateCourseRequest: 썸네일은 필수, 비우면 "썸네일 이미지를 올려 주세요."', () => {
    for (const thumbnailKey of [undefined, '']) {
      const result = createCourseRequestSchema.safeParse({ ...course, thumbnailKey });
      expect(result.error?.issues[0]?.message).toBe('썸네일 이미지를 올려 주세요.');
    }
    expect(
      createCourseRequestSchema.safeParse({ ...course, thumbnailKey: 'https://cdn/a.webp' })
        .success,
    ).toBe(false);
  });

  it('UpdateCourseRequest: 모두 선택, order 추가', () => {
    expect(updateCourseRequestSchema.safeParse({}).success).toBe(true);
    expect(updateCourseRequestSchema.safeParse({ isVisible: true, order: 2 }).success).toBe(true);
    expect(updateCourseRequestSchema.safeParse({ code: 'x' }).success).toBe(false);
  });
});
