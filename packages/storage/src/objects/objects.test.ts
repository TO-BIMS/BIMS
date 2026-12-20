import { IMAGE_TOO_LARGE_MESSAGE } from '@repo/db/constants';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { commitUpload } from './commit-upload';
import { deleteObjects } from './delete-objects';
import { getObjectInfo } from './get-object-info';

const send = vi.fn();

vi.mock('../client/get-r2-client', () => ({
  getR2Client: () => ({ send }),
  getBucketName: (bucket: string) => `bims-dev-${bucket}`,
}));

const TEMP_KEY = 'temp/0f8e2b1c-1a2b-4c3d-8e9f-0123456789ab.png';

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

  it('포트폴리오는 비공개 버킷 안에서 applications/로 옮긴다', async () => {
    const pdfKey = 'temp/0f8e2b1c-1a2b-4c3d-8e9f-0123456789ab.pdf';
    mockObject({ ContentLength: 10, ContentType: 'application/pdf' });
    await expect(commitUpload(pdfKey, 'PORTFOLIO')).resolves.toBe(
      'applications/0f8e2b1c-1a2b-4c3d-8e9f-0123456789ab.pdf',
    );
    expect((send.mock.calls[1]?.[0] as Command).input.Bucket).toBe('bims-dev-private');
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
