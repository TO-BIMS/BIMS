import { IMAGE_TOO_LARGE_MESSAGE, PORTFOLIO_MIME } from '@repo/db/constants';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { checkUpload, commitUpload } from './commit-upload';
import { deleteObjects } from './delete-objects';
import { getObjectInfo } from './get-object-info';

const send = vi.fn();

vi.mock('../client/get-r2-client', () => ({
  getR2Client: () => ({ send }),
  getBucketName: (bucket: string) => `bims-dev-${bucket}`,
}));

const TEMP_KEY = 'temp/0f8e2b1c-1a2b-4c3d-8e9f-0123456789ab.png';
const [PDF_MIME, DOCX_MIME] = PORTFOLIO_MIME;

/** 가로·세로만 맞는 최소 PNG 헤더 (image-size가 IHDR만 읽는다) */
const pngBytes = (width: number, height: number) => {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  const view = new DataView(bytes.buffer);
  view.setUint32(8, 13);
  bytes.set([0x49, 0x48, 0x44, 0x52], 12);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
};

/** EXIF 회전값이 든 최소 JPG: APP1(Exif) + SOF0 */
const jpgBytes = (width: number, height: number, orientation: number) => {
  const word = (value: number) => [value >> 8, value & 0xff];
  const tiff = [
    ...[0x4d, 0x4d, 0x00, 0x2a, 0, 0, 0, 8],
    ...[0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, ...word(orientation), 0, 0],
    ...[0, 0, 0, 0],
  ];
  const exif = [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff];
  const sof = [8, ...word(height), ...word(width), 3, 1, 0x11, 0, 2, 0x11, 1, 3, 0x11, 1];
  return new Uint8Array([
    ...[0xff, 0xd8, 0xff, 0xe1, ...word(exif.length + 2), ...exif],
    ...[0xff, 0xc0, ...word(sof.length + 2), ...sof],
    ...[0xff, 0xd9],
  ]);
};

type Command = { constructor: { name: string }; input: Record<string, unknown> };
const commandNames = () =>
  send.mock.calls.map(([command]) => (command as Command).constructor.name);

const mockObject = (head: { ContentLength?: number; ContentType?: string }, body?: Uint8Array) => {
  send.mockImplementation(async (command: Command) => {
    switch (command.constructor.name) {
      case 'HeadObjectCommand':
        return head;
      case 'GetObjectCommand':
        return { Body: { transformToByteArray: async () => body } };
      default:
        return {};
    }
  });
};

beforeEach(() => {
  send.mockReset();
});

describe('commitUpload', () => {
  it('temp/ 키가 아니면 400 INVALID_UPLOAD (DB에 temp/·임의 경로가 저장되지 않는다)', async () => {
    for (const key of [
      'board/a.png',
      'temp/../board/a.png',
      'https://cdn.bims.kr/temp/a.png',
      '',
    ]) {
      await expect(commitUpload(key, 'BOARD')).rejects.toMatchObject({
        status: 400,
        code: 'INVALID_UPLOAD',
        message: '파일 업로드가 만료되었습니다. 다시 올려 주세요.',
      });
    }
    expect(send).not.toHaveBeenCalled();
  });

  it('객체가 없으면(만료) 400 INVALID_UPLOAD', async () => {
    send.mockRejectedValue(Object.assign(new Error('nf'), { name: 'NotFound' }));
    await expect(commitUpload(TEMP_KEY, 'BOARD')).rejects.toMatchObject({ code: 'INVALID_UPLOAD' });
  });

  it('실제 크기·Content-Type이 규칙 밖이면 400 INVALID_UPLOAD', async () => {
    mockObject({ ContentLength: 5 * 1024 * 1024 + 1, ContentType: 'image/png' });
    await expect(commitUpload(TEMP_KEY, 'BOARD')).rejects.toMatchObject({ code: 'INVALID_UPLOAD' });
    mockObject({ ContentLength: 10, ContentType: 'text/html' });
    await expect(commitUpload(TEMP_KEY, 'BOARD')).rejects.toMatchObject({ code: 'INVALID_UPLOAD' });
  });

  it('정식 경로로 복사하고 temp 원본을 지운 뒤 정식 키를 돌려준다', async () => {
    mockObject({ ContentLength: 10, ContentType: 'image/png' });
    await expect(commitUpload(TEMP_KEY, 'BOARD')).resolves.toBe(
      'board/0f8e2b1c-1a2b-4c3d-8e9f-0123456789ab.png',
    );
    expect(commandNames()).toEqual([
      'HeadObjectCommand',
      'CopyObjectCommand',
      'DeleteObjectCommand',
    ]);
    const copy = send.mock.calls[1]?.[0] as Command;
    expect(copy.input).toMatchObject({
      Bucket: 'bims-dev-public',
      CopySource: `bims-dev-public/${TEMP_KEY}`,
    });
  });

  it.each([
    ['pdf', PDF_MIME, '%PDF-1.7'],
    ['docx', DOCX_MIME, 'PK\x03\x04 [Content_Types].xml word/document.xml'],
  ])('포트폴리오(%s)는 비공개 버킷 안에서 applications/로 옮긴다', async (ext, mime, content) => {
    mockObject({ ContentLength: 10, ContentType: mime }, new TextEncoder().encode(content));
    await expect(commitUpload(TEMP_KEY.replace('png', ext), 'PORTFOLIO')).resolves.toBe(
      `applications/0f8e2b1c-1a2b-4c3d-8e9f-0123456789ab.${ext}`,
    );
    expect(commandNames()).toEqual([
      'HeadObjectCommand',
      'GetObjectCommand',
      'CopyObjectCommand',
      'DeleteObjectCommand',
    ]);
    for (const [command] of send.mock.calls) {
      expect((command as Command).input.Bucket).toBe('bims-dev-private');
    }
  });

  it.each([
    ['형식만 pdf인 png', PDF_MIME, pngBytes(10, 10)],
    ['word/가 없는 zip', DOCX_MIME, new TextEncoder().encode('PK\x03\x04 a.txt')],
    ['본문 없음', PDF_MIME, undefined],
  ])('포트폴리오 내용이 형식과 다르면 400이고 옮기지 않는다: %s', async (_name, mime, body) => {
    mockObject({ ContentLength: 10, ContentType: mime }, body);
    await expect(commitUpload(TEMP_KEY, 'PORTFOLIO')).rejects.toMatchObject({
      status: 400,
      code: 'INVALID_UPLOAD',
    });
    expect(commandNames()).toEqual(['HeadObjectCommand', 'GetObjectCommand']);
  });

  it('관리자 이미지가 FHD를 넘으면 400 IMAGE_TOO_LARGE, 이하면 cms/로', async () => {
    mockObject({ ContentLength: 33, ContentType: 'image/png' }, pngBytes(1921, 1080));
    await expect(commitUpload(TEMP_KEY, 'BANNER')).rejects.toMatchObject({
      status: 400,
      code: 'IMAGE_TOO_LARGE',
      message: IMAGE_TOO_LARGE_MESSAGE,
    });

    mockObject({ ContentLength: 33, ContentType: 'image/png' }, pngBytes(1920, 1080));
    await expect(commitUpload(TEMP_KEY, 'INSTRUCTOR')).resolves.toBe(
      'cms/instructors/0f8e2b1c-1a2b-4c3d-8e9f-0123456789ab.png',
    );

    mockObject({ ContentLength: 33, ContentType: 'image/png' }, pngBytes(1920, 1080));
    await expect(commitUpload(TEMP_KEY, 'COURSE_THUMBNAIL')).resolves.toBe(
      'cms/courses/0f8e2b1c-1a2b-4c3d-8e9f-0123456789ab.png',
    );
  });

  it('세로형 관리자 이미지: 1080×1920 통과, 1081×1921 거부', async () => {
    mockObject({ ContentLength: 33, ContentType: 'image/png' }, pngBytes(1081, 1921));
    await expect(commitUpload(TEMP_KEY, 'BANNER')).rejects.toMatchObject({
      status: 400,
      code: 'IMAGE_TOO_LARGE',
    });

    mockObject({ ContentLength: 33, ContentType: 'image/png' }, pngBytes(1080, 1920));
    await expect(commitUpload(TEMP_KEY, 'CMS_THUMBNAIL')).resolves.toBe(
      'cms/0f8e2b1c-1a2b-4c3d-8e9f-0123456789ab.png',
    );
  });

  it('이미지로 읽을 수 없으면 400 INVALID_UPLOAD', async () => {
    mockObject({ ContentLength: 4, ContentType: 'image/png' }, new Uint8Array([1, 2, 3, 4]));
    await expect(commitUpload(TEMP_KEY, 'BANNER')).rejects.toMatchObject({
      code: 'INVALID_UPLOAD',
    });
  });

  it('temp 원본 삭제가 실패해도 정식 키를 돌려준다', async () => {
    send.mockImplementation(async (command: Command) => {
      if (command.constructor.name === 'HeadObjectCommand') {
        return { ContentLength: 10, ContentType: 'image/png' };
      }
      if (command.constructor.name === 'DeleteObjectCommand') {
        throw new Error('delete failed');
      }
      return {};
    });
    await expect(commitUpload(TEMP_KEY, 'PROFILE')).resolves.toMatch(/^profile\//);
  });
});

describe('checkUpload', () => {
  it('확인만 하고 옮기지 않으며, 형식과 가로·세로를 돌려준다', async () => {
    mockObject({ ContentLength: 33, ContentType: 'image/png' }, pngBytes(1920, 1080));
    await expect(checkUpload(TEMP_KEY, 'INSTRUCTOR')).resolves.toEqual({
      contentType: 'image/png',
      dimensions: { width: 1920, height: 1080 },
    });
    expect(commandNames()).toEqual(['HeadObjectCommand', 'GetObjectCommand']);
  });

  it('EXIF로 90도 돌아간 JPG는 보이는 방향의 가로·세로를 돌려준다', async () => {
    mockObject({ ContentLength: 60, ContentType: 'image/jpeg' }, jpgBytes(1080, 810, 6));
    expect((await checkUpload(TEMP_KEY, 'INSTRUCTOR')).dimensions).toEqual({
      width: 810,
      height: 1080,
    });
    mockObject({ ContentLength: 60, ContentType: 'image/jpeg' }, jpgBytes(1080, 810, 1));
    expect((await checkUpload(TEMP_KEY, 'INSTRUCTOR')).dimensions).toEqual({
      width: 1080,
      height: 810,
    });
  });
});

describe('deleteObjects', () => {
  it('실패는 throw하지 않고 결과로 돌려준다. 버킷은 경로로, seed/는 지우지 않는다', async () => {
    send.mockImplementation(async (command: Command) => {
      if (command.input.Key === 'board/fail.png') {
        throw new Error('boom');
      }
      return {};
    });
    const result = await deleteObjects([
      'board/a.png',
      'applications/cv.pdf',
      'assignments/report.pdf',
      'board/fail.png',
      'seed/demo.png',
      'board/a.png',
    ]);
    expect(result).toEqual({
      deleted: ['board/a.png', 'applications/cv.pdf', 'assignments/report.pdf'],
      failed: ['board/fail.png'],
    });
    const buckets = send.mock.calls.map(([command]) => (command as Command).input.Bucket);
    expect(buckets).toEqual([
      'bims-dev-public',
      'bims-dev-private',
      'bims-dev-private',
      'bims-dev-public',
    ]);
  });
});

describe('getObjectInfo', () => {
  it('applications/ 키는 비공개 버킷에서 크기·형식을 읽는다', async () => {
    send.mockReset();
    send.mockResolvedValue({ ContentLength: 2048, ContentType: 'application/pdf' });

    expect(await getObjectInfo('applications/a.pdf')).toEqual({
      size: 2048,
      mime: 'application/pdf',
    });
    expect((send.mock.calls[0]![0] as Command).input).toEqual({
      Bucket: 'bims-dev-private',
      Key: 'applications/a.pdf',
    });
  });
});
