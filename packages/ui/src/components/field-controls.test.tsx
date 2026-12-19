import { act } from 'react';
import { createRoot } from 'react-dom/client';

import { changeValue } from '../tests/render-field';
import { DateInput } from './date-input';
import { SegmentedControl } from './segmented-control';
import { Select } from './select';

// 폼 밖 필터용 기본 입력: RHF 없이 value·onChange로 쓴다
describe('Select·DateInput·SegmentedControl', () => {
  it('바뀐 값을 onChange로 알린다', () => {
    const onSelect = vi.fn();
    const onDate = vi.fn();
    const onSegment = vi.fn();
    const container = document.createElement('div');
    act(() =>
      createRoot(container).render(
        <>
          <Select
            aria-label="상태"
            size="sm"
            value=""
            onChange={onSelect}
            placeholder="전체"
            options={[{ value: 'PENDING', label: '대기' }]}
          />
          <DateInput aria-label="날짜" value="" onChange={onDate} />
          <SegmentedControl
            aria-label="트랙"
            value="ALL"
            onChange={onSegment}
            options={[
              { value: 'ALL', label: '전체' },
              { value: 'FE', label: 'FE' },
            ]}
          />
        </>,
      ),
    );
    changeValue(container.querySelector('select')!, 'PENDING');
    changeValue(container.querySelector('input[type="date"]')!, '2026-12-19');
    act(() => container.querySelector<HTMLInputElement>('input[value="FE"]')!.click());
    expect(onSelect).toHaveBeenCalledWith('PENDING');
    expect(onDate).toHaveBeenCalledWith('2026-12-19');
    expect(onSegment).toHaveBeenCalledWith('FE');
  });
});
