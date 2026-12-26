import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getStudents } from '@/api/students';
import type { AdminStudentListItem, StudentListQuery } from '@/lib/schema/students';

import { StudentsView } from './students-view';

vi.mock('@/api/students', () => ({ getStudents: vi.fn() }));
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('status=ENROLLED&page=2'),
}));

const student: AdminStudentListItem = {
  id: '64b0000000000000000000a1',
  cohortId: '64b0000000000000000000c1',
  cohortName: 'FE 16기',
  cohortBadge: 'FE 16',
  name: '김하늘',
  email: 'haneul@example.com',
  status: 'ENROLLED',
  createdAt: '2026-12-10T05:30:00.000Z',
};

let container: HTMLDivElement;
let root: Root;

const render = (query: Partial<StudentListQuery> = {}) =>
  act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <StudentsView query={{ page: 1, limit: 20, ...query }} />
      </QueryClientProvider>,
    ),
  );
const mockList = (data: AdminStudentListItem[], total = data.length, totalPages = 1) =>
  vi
    .mocked(getStudents)
    .mockResolvedValue({ data, page: { page: 1, limit: 20, total, totalPages } });
const waitForText = (text: string) =>
  vi.waitFor(() => expect(container.textContent).toContain(text));

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  container = document.createElement('div');
  root = createRoot(container);
});
afterEach(() => act(() => root.unmount()));

describe('수강생 목록 (ADM-09)', () => {
  it('이름, 이메일, 기수 뱃지, 상태, 상세 보기만 보여 주고 상세 주소에 보던 조건을 담는다', async () => {
    mockList([student, { ...student, id: '2', status: 'DROPPED' }]);
    await render();
    await waitForText('김하늘');

    const rows = [...container.querySelectorAll('tbody tr')].map((row) =>
      [...row.querySelectorAll('td')].map((cell) => cell.textContent),
    );
    expect(rows).toEqual([
      ['김하늘', 'haneul@example.com', 'FE 16', '재적', '상세 보기'],
      ['김하늘', 'haneul@example.com', 'FE 16', 'DROP', '상세 보기'],
    ]);
    expect(container.querySelector('tbody a')?.getAttribute('href')).toBe(
      `/students/${student.id}?list=${encodeURIComponent('status=ENROLLED&page=2')}`,
    );
    expect(container.querySelector('nav')).toBeNull();
  });

  it('2쪽 이상이면 조건을 유지한 쪽 번호를 보여 준다', async () => {
    mockList([student], 21, 2);
    await render({ status: 'ENROLLED' });
    await waitForText('김하늘');
    expect(container.querySelector('a[href="/students?status=ENROLLED&page=2"]')).not.toBeNull();
  });

  it('수강생이 없을 때와 조건에 맞는 수강생이 없을 때의 안내가 다르다', async () => {
    mockList([]);
    await render();
    await waitForText('등록된 수강생이 없습니다.');

    await render({ q: '없는 이름' });
    await waitForText('검색 결과가 없습니다.');
    expect(container.querySelector('a')?.textContent).toBe('전체 목록 보기');
    expect(container.querySelector('a')?.getAttribute('href')).toBe('/students');
  });
});
