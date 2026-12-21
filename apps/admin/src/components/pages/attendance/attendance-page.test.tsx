import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { AttendancePage } from './attendance-page';
import { SAMPLE_CANCELED_DATE, SAMPLE_NO_CLASS_DATE } from './attendance-samples';

let container: HTMLDivElement;
let root: Root;

const changeDate = (value: string) => {
  const input = container.querySelector<HTMLInputElement>('input[type="date"]')!;
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  act(() => {
    setValue.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
};

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  act(() => root.render(<AttendancePage />));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe('AttendancePage', () => {
  it('자동 갱신 표시와 새 기록 강조는 오늘만 보인다', () => {
    expect(container.textContent).toContain('자동 갱신 · 방금 갱신');
    expect(container.textContent).toContain('방금 새 스캔이 들어왔어요.');

    changeDate('2026-12-10');
    expect(container.textContent).toContain('지난 날짜 · 자동 갱신 안 함');
    expect(container.textContent).not.toContain('방금');
    expect(container.querySelector('table')).not.toBeNull();

    changeDate('');
    expect(container.textContent).toContain('자동 갱신 · 방금 갱신');
  });

  it('관리자가 공결로 고치면 입실 기록이 없어도 최종 결과에 보인다', () => {
    const row = [...container.querySelectorAll('tbody tr')].find((tr) =>
      tr.textContent?.includes('강예린'),
    );
    expect(row?.textContent).toContain('기록 없음');
    expect(row?.textContent).toContain('공결');
    expect(row?.textContent).toContain('관리자 수정');
  });

  it('수업이 없거나 휴강이면 표 대신 안내를 보여 준다', () => {
    changeDate(SAMPLE_NO_CLASS_DATE);
    expect(container.textContent).toContain('이 날짜에는 수업이 없습니다.');
    expect(container.querySelector('table')).toBeNull();

    changeDate(SAMPLE_CANCELED_DATE);
    expect(container.textContent).toContain('휴강한 수업입니다.');
    expect(container.querySelector('table')).toBeNull();
  });
});
