// @vitest-environment node
import { listInquiries } from '@/lib/server/inquiries';

import Page from './page';

// 서버의 첫 목록 조회가 실패해도 페이지가 깨지지 않는지 확인한다
vi.mock('next/headers', () => ({ headers: vi.fn() }));
vi.mock('@/lib/auth', () => ({ getAdminSession: vi.fn().mockResolvedValue({ user: {} }) }));
vi.mock('@/lib/server/courses', () => ({ listAdminCourses: vi.fn().mockResolvedValue([]) }));
vi.mock('@/lib/server/inquiries', () => ({
  findInquiry: vi.fn(),
  listInquiries: vi.fn(),
  toDetail: vi.fn(),
}));
vi.mock('@/components/pages/inquiries', () => ({
  InquiriesView: vi.fn(),
  InquiryFilters: vi.fn(),
}));

it('목록 조회가 실패해도 화면을 그려 ErrorState가 나올 수 있게 한다', async () => {
  vi.mocked(listInquiries).mockRejectedValue(new Error('DB 연결 실패'));
  const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
  await expect(Page(props)).resolves.toBeDefined();
  expect(listInquiries).toHaveBeenCalled();
});
