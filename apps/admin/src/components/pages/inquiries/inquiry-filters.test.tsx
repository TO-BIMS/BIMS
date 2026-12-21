import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { useCourses } from '@/hooks/courses';

import { InquiryFilters } from './inquiry-filters';

// 과정 필터가 주소의 조건을 어떻게 바꾸는지 확인한다
const { push, params } = vi.hoisted(() => ({ push: vi.fn(), params: { current: '' } }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(params.current),
}));
vi.mock('@/hooks/courses', () => ({ useCourses: vi.fn() }));

const COURSE_ID = '64b0000000000000000000c1';
let container: HTMLDivElement;
let root: Root;

const courseSelect = () => container.querySelectorAll('select')[1]!;
const render = (search: string) => {
  params.current = search;
  act(() => root.render(<InquiryFilters />));
};
const choose = (value: string) =>
  act(() => {
    courseSelect().value = value;
    courseSelect().dispatchEvent(new Event('change', { bubbles: true }));
  });

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  push.mockClear();
  vi.mocked(useCourses).mockReturnValue({
    data: [
      { id: '64b0000000000000000000c2', name: '나중 과정' },
      { id: COURSE_ID, name: '가장 과정' },
    ],
  } as never);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('InquiryFilters 관련 과정', () => {
  it('첫 항목은 전체이고 과정은 받은 순서 그대로 나온다', () => {
    render('');
    const labels = [...courseSelect().options].map((option) => option.text);
    expect(labels).toEqual(['전체', '나중 과정', '가장 과정']);
  });

  it('과정을 고르면 다른 필터는 두고 1쪽으로 돌아간다', () => {
    render('type=COST&status=OPEN&page=3');
    choose(COURSE_ID);
    expect(push).toHaveBeenCalledWith(`/inquiries?type=COST&status=OPEN&courseId=${COURSE_ID}`);
  });

  it('전체를 고르면 courseId를 보내지 않는다', () => {
    render(`type=COST&courseId=${COURSE_ID}`);
    choose('');
    expect(push).toHaveBeenCalledWith('/inquiries?type=COST');
  });
});
