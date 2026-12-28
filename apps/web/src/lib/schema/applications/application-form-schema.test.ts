import { PORTFOLIO_MAX_BYTES } from '@repo/db/constants';

import { applicationFormSchema } from './application-form-schema';

const pdf = new File(['x'], 'cv.pdf', { type: 'application/pdf' });
const values = {
  name: '홍길동',
  email: 'a@example.com',
  emailCode: '123456',
  portfolio: null as File | null,
  essay: '',
  agreeApplication: true,
  website: '',
};
const off = { portfolio: 'OFF', essay: 'OFF' } as const;
const optional = { portfolio: 'OPTIONAL', essay: 'OPTIONAL' } as const;
const required = { portfolio: 'REQUIRED', essay: 'REQUIRED' } as const;

const parse = (options: Parameters<typeof applicationFormSchema>[0], patch: object = {}) =>
  applicationFormSchema(options).safeParse({ ...values, ...patch });
const messageOf = (result: ReturnType<typeof parse>, field: string) =>
  result.error?.issues.find((issue) => issue.path[0] === field)?.message;

describe('수강신청 폼 스키마', () => {
  it('필수면 포트폴리오와 자소서를 비울 수 없다', () => {
    const result = parse(required, { essay: '  ' });
    expect(messageOf(result, 'portfolio')).toBe('포트폴리오 파일을 첨부해 주세요.');
    expect(messageOf(result, 'essay')).toBe('자기소개서를 입력해 주세요.');
    expect(parse(required, { portfolio: pdf, essay: '지원합니다' }).success).toBe(true);
  });

  it.each([
    ['선택', optional],
    ['받지 않음', off],
  ])('%s이면 비워도 되고, 빈 자소서는 보내지 않는다', (_name, options) => {
    const result = parse(options, { essay: '  ' });
    expect(result.success).toBe(true);
    expect(result.data?.essay).toBeUndefined();
  });

  it('선택이어도 자소서는 1,000자까지다', () => {
    expect(parse(optional, { essay: 'a'.repeat(1000) }).data?.essay).toHaveLength(1000);
    expect(messageOf(parse(optional, { essay: 'a'.repeat(1001) }), 'essay')).toBe(
      '자기소개서는 1,000자 이내로 입력해 주세요.',
    );
  });

  it.each(['', '12345', '12345a'])('인증번호가 6자리 숫자가 아니면(%j) 막는다', (emailCode) => {
    expect(messageOf(parse(off, { emailCode }), 'emailCode')).toBe(
      '인증번호 6자리를 입력해 주세요.',
    );
  });

  it('포트폴리오는 확장자로 형식을 보고 10MB까지 받는다', () => {
    const fileOf = (name: string, size = 1) => {
      const file = new File(['x'], name);
      Object.defineProperty(file, 'size', { value: size });
      return file;
    };
    // docx는 File.type이 비어 있을 수 있다
    expect(parse(optional, { portfolio: fileOf('cv.docx') }).success).toBe(true);
    expect(parse(optional, { portfolio: fileOf('CV.PDF', PORTFOLIO_MAX_BYTES) }).success).toBe(
      true,
    );
    expect(messageOf(parse(optional, { portfolio: fileOf('cv.exe') }), 'portfolio')).toBe(
      'pdf, docx 파일만 올릴 수 있습니다',
    );
    expect(
      messageOf(
        parse(optional, { portfolio: fileOf('cv.pdf', PORTFOLIO_MAX_BYTES + 1) }),
        'portfolio',
      ),
    ).toBe('10MB 이하 파일만 올릴 수 있습니다');
  });
});
