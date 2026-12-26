import { formatFileSize } from './format-file-size';

it('1MB보다 작으면 KB, 아니면 소수 한 자리 MB', () => {
  expect(formatFileSize(1)).toBe('1KB');
  expect(formatFileSize(1024 * 1024 - 1)).toBe('1024KB');
  expect(formatFileSize(4.2 * 1024 * 1024)).toBe('4.2MB');
});
