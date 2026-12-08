import { expect, test } from '@playwright/test';

// TODO: 실제 테스트로 교체 (파이프라인 확인용 더미 테스트)
test('홈 화면이 열린다', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.ok()).toBe(true);
});
