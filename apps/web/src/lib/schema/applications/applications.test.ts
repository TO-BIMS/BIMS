import { applyFormSchema } from './apply-form-schema';
import { createApplicationRequestSchema } from './create-application-request-schema';

const ID = '6751a1b2c3d4e5f6a7b8c9d0';
const request = {
  cohortId: ID,
  name: ' 홍길동 ',
  email: 'A@Example.com',
  agreeApplication: true,
  realEmailConfirmed: true,
};

describe('05번 web', () => {
  it('ApplyForm: 정상 예시', () => {
    expect(
      applyFormSchema.safeParse({
        course: {
          slug: 'frontend',
          code: 'FE',
          name: '프론트엔드',
          thumbnailUrl: 'https://cdn.bims.kr/cms/fe.webp',
        },
        cohort: {
          id: ID,
          number: 17,
          name: 'FE 17기',
          recruitState: 'OPEN',
          recruitStartAt: '2027-03-01T00:00:00.000Z',
          recruitEndAt: '2027-03-09T00:00:00.000Z',
          startDate: '2027-03-20',
          endDate: '2027-08-20',
          classTime: { days: ['MON', 'TUE', 'WED', 'THU', 'FRI'], start: '09:00', end: '18:00' },
          capacity: 30,
        },
        options: { portfolio: 'OPTIONAL', essay: 'REQUIRED' },
      }).success,
    ).toBe(true);
  });

  it('CreateApplicationRequest: 이름·이메일 정규화, 선택 필드 생략 가능', () => {
    const parsed = createApplicationRequestSchema.parse(request);
    expect(parsed).toMatchObject({ name: '홍길동', email: 'a@example.com' });
  });

  it('CreateApplicationRequest: 자기소개서·이름 실패 문구 (00·05번 2026-12-14)', () => {
    const message = (patch: object) =>
      createApplicationRequestSchema.safeParse({ ...request, ...patch }).error?.issues[0]?.message;
    expect(message({ essay: '  ' })).toBe('자기소개서를 입력해 주세요.');
    expect(message({ essay: 'a'.repeat(1001) })).toBe('자기소개서는 1,000자 이내로 입력해 주세요.');
    expect(message({ name: '' })).toBe('이름을 입력해 주세요.');
    expect(message({ email: 'not-email' })).toBe('올바른 이메일 주소를 입력해 주세요.');
  });

  it('CreateApplicationRequest: 자기소개서 1~1000자, 동의·이메일 확인은 true만', () => {
    expect(
      createApplicationRequestSchema.safeParse({ ...request, essay: 'a'.repeat(1000) }).success,
    ).toBe(true);
    expect(
      createApplicationRequestSchema.safeParse({ ...request, essay: 'a'.repeat(1001) }).success,
    ).toBe(false);
    expect(createApplicationRequestSchema.safeParse({ ...request, essay: '  ' }).success).toBe(
      false,
    );
    expect(
      createApplicationRequestSchema.safeParse({ ...request, agreeApplication: false }).success,
    ).toBe(false);
    expect(
      createApplicationRequestSchema.safeParse({ ...request, realEmailConfirmed: false }).success,
    ).toBe(false);
  });

  it('honeypot website는 값이 있어도 400을 내지 않는다', () => {
    expect(createApplicationRequestSchema.safeParse({ ...request, website: 'spam' }).success).toBe(
      true,
    );
  });
});
