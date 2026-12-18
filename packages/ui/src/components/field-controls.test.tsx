import { act } from 'react';
import { createRoot } from 'react-dom/client';

import { changeValue } from '../tests/render-field';
import { DateInput } from './date-input';
import { Select } from './select';
import { Switch } from './switch';

// 폼 밖 필터용 기본 입력: RHF 없이 value·onChange로 쓴다
describe('Select·DateInput·Switch', () => {
  it('바뀐 값을 onChange로 알린다', () => {
    const onSelect = vi.fn();
    const onDate = vi.fn();
    const onSwitch = vi.fn();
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
          <Switch aria-label="활성" checked={false} onChange={onSwitch} />
        </>,
      ),
    );
    changeValue(container.querySelector('select')!, 'PENDING');
    changeValue(container.querySelector('input')!, '2026-12-19');
    act(() => container.querySelector('button')!.click());
    expect(onSelect).toHaveBeenCalledWith('PENDING');
    expect(onDate).toHaveBeenCalledWith('2026-12-19');
    expect(onSwitch).toHaveBeenCalledWith(true);
  });
});
