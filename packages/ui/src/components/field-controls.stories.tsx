import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { DateInput } from './date-input';
import { SegmentedControl } from './segmented-control';
import { Select } from './select';

// 폼 밖(목록 필터)에서 RHF 없이 쓰는 기본 입력. 시안 필터는 높이 42(xs), 위 라벨 13 bold
const meta = {
  title: 'Form/FieldControls',
} satisfies Meta;

export default meta;

type Story = StoryObj;

const statusOptions = [
  { value: 'SUBMITTED', label: '접수' },
  { value: 'REVIEWING', label: '검토 중' },
  { value: 'ACCEPTED', label: '합격' },
];

const trackOptions = [
  { value: 'ALL', label: '전체' },
  { value: 'FE', label: 'FE' },
  { value: 'BE', label: 'BE' },
];

const Filters = ({ disabled = false }: { disabled?: boolean }) => {
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('2026-12-19');
  const [track, setTrack] = useState('ALL');

  return (
    <div className="flex items-end gap-12">
      <div className="w-160">
        <Select
          label="상태"
          size="xs"
          placeholder="전체"
          options={statusOptions}
          value={status}
          onChange={setStatus}
          disabled={disabled}
        />
      </div>
      <div className="w-180">
        <DateInput
          label="날짜"
          size="xs"
          value={date}
          max="2026-12-19"
          onChange={setDate}
          disabled={disabled}
        />
      </div>
      <SegmentedControl
        aria-label="트랙"
        options={trackOptions}
        value={track}
        onChange={setTrack}
        disabled={disabled}
      />
    </div>
  );
};

export const Default: Story = { render: () => <Filters /> };

export const Disabled: Story = { render: () => <Filters disabled /> };
