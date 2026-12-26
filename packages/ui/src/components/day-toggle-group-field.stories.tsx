import type { Meta, StoryObj } from '@storybook/react-vite';

import { DayToggleGroupField } from './day-toggle-group-field';
import { FieldStoryForm } from './field-story-form';

const days = [
  { value: 'MON', label: '월' },
  { value: 'TUE', label: '화' },
  { value: 'WED', label: '수' },
  { value: 'THU', label: '목' },
  { value: 'FRI', label: '금' },
  { value: 'SAT', label: '토', disabled: true },
  { value: 'SUN', label: '일', disabled: true },
];

const meta = {
  title: 'Form/DayToggleGroupField',
  component: DayToggleGroupField,
} satisfies Meta<typeof DayToggleGroupField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: ['MON', 'WED'] }}>
      {(control) => (
        <DayToggleGroupField
          control={control}
          name="value"
          label="반복 요일"
          options={days}
          required
        />
      )}
    </FieldStoryForm>
  ),
};

export const WithError: Story = {
  render: () => (
    <FieldStoryForm error="입력한 내용을 다시 확인해 주세요.">
      {(control) => (
        <DayToggleGroupField
          control={control}
          name="value"
          label="반복 요일"
          options={days}
          required
        />
      )}
    </FieldStoryForm>
  ),
};
