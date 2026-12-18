import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { DateInput } from './date-input';
import { Select } from './select';
import { Switch } from './switch';

// 폼 밖(목록 필터, 표 안 토글)에서 RHF 없이 쓰는 기본 입력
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

const Filters = ({ disabled = false }: { disabled?: boolean }) => {
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('2026-12-19');
  const [active, setActive] = useState(true);

  return (
    <div className="flex items-center gap-12">
      <div className="w-160">
        <Select
          aria-label="상태"
          size="sm"
          placeholder="전체"
          options={statusOptions}
          value={status}
          onChange={setStatus}
          disabled={disabled}
        />
      </div>
      <div className="w-180">
        <DateInput
          aria-label="날짜"
          size="sm"
          value={date}
          max="2026-12-19"
          onChange={setDate}
          disabled={disabled}
        />
      </div>
      <Switch aria-label="활성" checked={active} onChange={setActive} disabled={disabled} />
    </div>
  );
};

export const Default: Story = { render: () => <Filters /> };

export const Disabled: Story = { render: () => <Filters disabled /> };
