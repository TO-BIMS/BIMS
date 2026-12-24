import { IMAGE_RATIO_MISMATCH_MESSAGE } from '@repo/db/constants';

import { validateInstructorImage } from './validate-instructor-image';

const file = new File(['x'], 'a.webp', { type: 'image/webp' });
const setSize = (width: number, height: number) =>
  vi.stubGlobal('createImageBitmap', async () => ({ width, height, close: vi.fn() }));

afterEach(() => vi.unstubAllGlobals());

it('강사가 1명이면 16:9, 2명 이상이면 3:4만 통과한다', async () => {
  setSize(1920, 1080);
  expect(await validateInstructorImage(file, true)).toBeNull();
  expect(await validateInstructorImage(file, false)).toBe(IMAGE_RATIO_MISMATCH_MESSAGE);
  setSize(1080, 1440);
  expect(await validateInstructorImage(file, false)).toBeNull();
  expect(await validateInstructorImage(file, true)).toBe(IMAGE_RATIO_MISMATCH_MESSAGE);
});
