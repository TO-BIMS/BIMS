import type { UploadRequest } from '@repo/db/schemas';
import { describe, expect, it } from 'vitest';

import { buildTempKey, TEMP_KEY_PATTERN, toPermanentKey } from './build-temp-key';
import { isWithinDimensions } from './is-within-dimensions';
import { ADMIN_IMAGE_MAX_DIMENSIONS, UPLOAD_RULES } from './upload-rules';
import { validateUploadRequest } from './validate-upload-request';

const MB = 1024 * 1024;
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const request = (overrides: Partial<UploadRequest>): UploadRequest => ({
  purpose: 'BOARD',
  fileName: 'a.png',
  mime: 'image/png',
  size: 1,
  ...overrides,
});

/** 실패하면 ApiError의 fields, 통과하면 null */
const fieldsOf = (...args: Parameters<typeof validateUploadRequest>) => {
  try {
    validateUploadRequest(...args);
    return null;
  } catch (error) {
    return (error as { status: number; code: string; fields?: Record<string, string> }).fields;
  }
};

describe('validateUploadRequest: 엔드포인트와 purpose', () => {
  it.each([
    ['application', 'PORTFOLIO'],
    ['member', 'BOARD'],
    ['member', 'PROFILE'],
    ['admin', 'BANNER'],
    ['admin', 'INSTRUCTOR'],
    ['admin', 'CMS_BODY'],
    ['admin', 'CMS_THUMBNAIL'],
  ] as const)('%s ← %s 허용', (endpoint, purpose) => {
    const valid =
      purpose === 'PORTFOLIO'
        ? request({ purpose, fileName: 'cv.pdf', mime: 'application/pdf' })
        : request({ purpose });
    expect(fieldsOf(endpoint, valid)).toBeNull();
  });

  it('엔드포인트와 맞지 않는 purpose는 fields.purpose', () => {
    expect(fieldsOf('member', request({ purpose: 'BANNER' }))).toEqual({
      purpose: '이 화면에서 올릴 수 없는 파일 종류입니다.',
    });
    expect(fieldsOf('application', request({ purpose: 'BOARD' }))).toHaveProperty('purpose');
  });

  it('에러는 400 VALIDATION_ERROR', () => {
    expect(() => validateUploadRequest('admin', request({ purpose: 'BOARD' }))).toThrow(
      expect.objectContaining({ status: 400, code: 'VALIDATION_ERROR' }),
    );
  });
});

describe('validateUploadRequest: 형식 (MIME과 확장자를 함께)', () => {
  it('회원 이미지 jpg·jpeg·png·webp·gif 허용', () => {
    for (const [fileName, mime] of [
      ['a.jpg', 'image/jpeg'],
      ['a.JPEG', 'image/jpeg'],
      ['a.webp', 'image/webp'],
      ['a.gif', 'image/gif'],
    ]) {
      expect(fieldsOf('member', request({ fileName, mime }))).toBeNull();
    }
  });

  it('exe 파일은 발급 단계에서 400', () => {
    expect(
      fieldsOf('application', {
        purpose: 'PORTFOLIO',
        fileName: 'virus.exe',
        mime: 'application/x-msdownload',
        size: 100,
      }),
    ).toEqual({ mime: 'pdf, docx 파일만 올릴 수 있습니다' });
  });

  it('MIME과 확장자가 다르면 400', () => {
    expect(fieldsOf('member', request({ fileName: 'a.exe', mime: 'image/png' }))).toEqual({
      mime: 'jpg, png, webp, gif 이미지만 올릴 수 있습니다',
    });
    expect(
      fieldsOf('member', request({ fileName: 'a.png', mime: 'image/svg+xml' })),
    ).toHaveProperty('mime');
    expect(fieldsOf('member', request({ fileName: 'noext', mime: 'image/png' }))).toHaveProperty(
      'mime',
    );
  });

  it('관리자 이미지는 gif 불가', () => {
    expect(
      fieldsOf('admin', request({ purpose: 'BANNER', fileName: 'a.gif', mime: 'image/gif' })),
    ).toEqual({ mime: 'jpg, png, webp 이미지만 올릴 수 있습니다' });
  });

  it('포트폴리오 docx 허용', () => {
    expect(
      fieldsOf('application', request({ purpose: 'PORTFOLIO', fileName: 'cv.docx', mime: DOCX })),
    ).toBeNull();
  });
});

describe('validateUploadRequest: 크기', () => {
  it('회원 이미지 5MB 경계', () => {
    expect(fieldsOf('member', request({ size: 5 * MB }))).toBeNull();
    expect(fieldsOf('member', request({ size: 5 * MB + 1 }))).toEqual({
      size: '5MB 이하 이미지만 올릴 수 있습니다',
    });
  });

  it('11MB 포트폴리오는 발급 단계에서 400, 10MB는 통과', () => {
    const portfolio = request({
      purpose: 'PORTFOLIO',
      fileName: 'cv.pdf',
      mime: 'application/pdf',
    });
    expect(fieldsOf('application', { ...portfolio, size: 10 * MB })).toBeNull();
    expect(fieldsOf('application', { ...portfolio, size: 11 * MB })).toEqual({
      size: '10MB 이하 파일만 올릴 수 있습니다',
    });
  });

  it('관리자 이미지 10MB 경계', () => {
    const banner = request({ purpose: 'BANNER' });
    expect(fieldsOf('admin', { ...banner, size: 10 * MB })).toBeNull();
    expect(fieldsOf('admin', { ...banner, size: 10 * MB + 1 })).toEqual({
      size: '10MB 이하 이미지만 올릴 수 있습니다',
    });
  });
});

describe('규칙 표', () => {
  it('포트폴리오만 비공개 버킷, applications/로 옮긴다', () => {
    expect(UPLOAD_RULES.PORTFOLIO).toMatchObject({
      bucket: 'private',
      destPrefix: 'applications/',
    });
    for (const purpose of ['BOARD', 'PROFILE', 'BANNER', 'INSTRUCTOR', 'CMS_BODY'] as const) {
      expect(UPLOAD_RULES[purpose].bucket).toBe('public');
    }
  });

  it('정식 경로', () => {
    expect(UPLOAD_RULES.BOARD.destPrefix).toBe('board/');
    expect(UPLOAD_RULES.PROFILE.destPrefix).toBe('profile/');
    expect(UPLOAD_RULES.CMS_THUMBNAIL.destPrefix).toBe('cms/');
    expect(UPLOAD_RULES.INSTRUCTOR.destPrefix).toBe('cms/instructors/');
  });
});

describe('buildTempKey·toPermanentKey', () => {
  it('temp/<uuid>.<ext>, 확장자는 MIME 기준', () => {
    const key = buildTempKey('BOARD', 'image/jpeg');
    expect(key).toMatch(TEMP_KEY_PATTERN);
    expect(key.endsWith('.jpg')).toBe(true);
    expect(buildTempKey('PORTFOLIO', DOCX).endsWith('.docx')).toBe(true);
  });

  it('TEMP_KEY_PATTERN은 다른 경로와 상위 경로를 받지 않는다', () => {
    expect(TEMP_KEY_PATTERN.test('board/0f8e2b1c-1a2b-4c3d-8e9f-0123456789ab.png')).toBe(false);
    expect(TEMP_KEY_PATTERN.test('temp/../board/a.png')).toBe(false);
  });

  it('같은 파일 이름으로 정식 경로', () => {
    expect(toPermanentKey('temp/abc.png', 'board/')).toBe('board/abc.png');
  });
});

describe('isWithinDimensions (FHD)', () => {
  it('1920×1080 통과, 넘으면 실패', () => {
    expect(isWithinDimensions({ width: 1920, height: 1080 }, ADMIN_IMAGE_MAX_DIMENSIONS)).toBe(
      true,
    );
    expect(isWithinDimensions({ width: 1921, height: 1080 }, ADMIN_IMAGE_MAX_DIMENSIONS)).toBe(
      false,
    );
    expect(isWithinDimensions({ width: 1920, height: 1081 }, ADMIN_IMAGE_MAX_DIMENSIONS)).toBe(
      false,
    );
  });
});
