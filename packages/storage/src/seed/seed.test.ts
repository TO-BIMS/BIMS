import { beforeEach, expect, it, vi } from 'vitest';

import { deleteVisitorFiles } from './delete-visitor-files';
import { uploadSeedFiles } from './upload-seed-files';

const send = vi.fn();

vi.mock('../client/get-r2-client', () => ({
  getR2Client: () => ({ send }),
  getBucketName: (bucket: string) => `bims-dev-${bucket}`,
}));

type Command = { constructor: { name: string }; input: Record<string, unknown> };
const inputsOf = (name: string) =>
  send.mock.calls
    .map(([command]) => command as Command)
    .filter((command) => command.constructor.name === name)
    .map((command) => command.input);

beforeEach(() => {
  send.mockReset();
});

it('방문자 경로 4개를 다음 쪽까지 모두 지우고, 실패한 개수를 돌려준다', async () => {
  send.mockImplementation(async ({ constructor, input }: Command) => {
    if (constructor.name === 'DeleteObjectCommand') {
      if (input.Key === 'board/2.png') throw new Error('boom');
      return {};
    }
    if (input.Prefix === 'board/') {
      return input.ContinuationToken
        ? { Contents: [{ Key: 'board/2.png' }, { Key: 'board/3.png' }] }
        : { Contents: [{ Key: 'board/1.png' }], NextContinuationToken: 'next' };
    }
    if (input.Prefix === 'applications/') return { Contents: [{ Key: 'applications/a.pdf' }] };
    return {};
  });

  expect(await deleteVisitorFiles()).toBe(1);
  expect(inputsOf('ListObjectsV2Command').map(({ Bucket, Prefix }) => [Bucket, Prefix])).toEqual([
    ['bims-dev-public', 'board/'],
    ['bims-dev-public', 'board/'],
    ['bims-dev-public', 'profile/'],
    ['bims-dev-public', 'cms/'],
    ['bims-dev-private', 'applications/'],
  ]);
  expect(inputsOf('DeleteObjectCommand').map(({ Key }) => Key)).toEqual([
    'board/1.png',
    'board/2.png',
    'board/3.png',
    'applications/a.pdf',
  ]);
});

it('예시 PDF는 비공개 버킷에 올린다', async () => {
  const body = Buffer.from('pdf');
  await uploadSeedFiles([{ key: 'applications/a.pdf', body }]);
  expect(inputsOf('PutObjectCommand')).toEqual([
    {
      Bucket: 'bims-dev-private',
      Key: 'applications/a.pdf',
      Body: body,
      ContentType: 'application/pdf',
    },
  ]);
});
