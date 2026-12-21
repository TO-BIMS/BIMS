import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import AttendancePage from './page';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

let container: HTMLDivElement;
let root: Root;

const renderPage = async (searchParams = {}) => {
  const page = await AttendancePage({
    params: Promise.resolve({}),
    searchParams: Promise.resolve(searchParams),
  });
  act(() => root.render(page));
};

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  push.mockClear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe('출결 현황 페이지 (08번, ADM-11)', () => {
  it('자동 갱신 표시와 새 기록 강조는 오늘만 보인다', async () => {
    await renderPage();
    expect(container.textContent).toContain('자동 갱신 · 방금 갱신');
    expect(container.textContent).toContain('방금 새 스캔이 들어왔어요.');

    await renderPage({ date: '2026-12-10' });
    expect(container.textContent).toContain('지난 날짜 · 자동 갱신 안 함');
    expect(container.textContent).not.toContain('방금');
    expect(container.querySelector('table')).not.toBeNull();
  });

  it('과정을 바꾸면 기수를 비우고, 고른 값을 주소에 남긴다', async () => {
    await renderPage({ courseId: '', cohortId: '' });
    expect(container.textContent).toContain('과정과 기수를 선택해 주세요.');

    const select = container.querySelector('select')!;
    act(() => {
      select.value = 'FE';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(push).toHaveBeenCalledWith('/attendance?courseId=FE&cohortId=&date=2026-12-11');
  });

  it('관리자가 공결로 고치면 입실 기록이 없어도 최종 결과에 보인다', async () => {
    await renderPage();
    const row = [...container.querySelectorAll('tbody tr')].find((tr) =>
      tr.textContent?.includes('강예린'),
    );
    expect(row?.textContent).toContain('기록 없음');
    expect(row?.textContent).toContain('공결');
    expect(row?.textContent).toContain('관리자 수정');
  });

  it('수업이 없거나 휴강이면 결과 섹션에 표 대신 안내를 보여 준다', async () => {
    await renderPage({ date: '2026-12-06' });
    expect(container.querySelector('section[aria-label="출결 결과"]')?.textContent).toContain(
      '이 날짜에는 수업이 없습니다.',
    );
    expect(container.querySelector('table')).toBeNull();

    await renderPage({ date: '2026-12-09' });
    expect(container.textContent).toContain('휴강한 수업입니다.');
    expect(container.querySelector('table')).toBeNull();
  });
});
