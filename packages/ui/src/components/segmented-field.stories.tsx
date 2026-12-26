import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldStoryForm } from './field-story-form';
import { SegmentedField } from './segmented-field';

const statusOptions = [
  { value: 'RECRUITING', label: '모집 중' },
  { value: 'IN_PROGRESS', label: '진행 중' },
  { value: 'COMPLETED', label: '종료' },
];

const meta = {
  title: 'Form/SegmentedField',
  component: SegmentedField,
} satisfies Meta<typeof SegmentedField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: 'RECRUITING' }}>
      {(control) => (
        <SegmentedField
          control={control}
          name="value"
          label="기수 상태"
          options={statusOptions}
          required
        />
      )}
    </FieldStoryForm>
  ),
};

export const Small: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: 'RECRUITING' }}>
      {(control) => (
        <SegmentedField
          control={control}
          name="value"
          label="기수 상태"
          options={statusOptions}
          size="sm"
        />
      )}
    </FieldStoryForm>
  ),
};

export const Locked: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: 'IN_PROGRESS' }}>
      {(control) => (
        <SegmentedField
          control={control}
          name="value"
          label="기수 상태"
          options={statusOptions}
          disabled
        />
      )}
    </FieldStoryForm>
  ),
};
