import type { Meta, StoryObj } from '@storybook/react-vite';

import { DateTimeField } from './date-time-field';
import { FieldStoryForm } from './field-story-form';

const meta = {
  title: 'Form/DateTimeField',
  component: DateTimeField,
} satisfies Meta<typeof DateTimeField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: '2027-01-05T10:00:00.000Z' }}>
      {(control) => <DateTimeField control={control} name="value" label="모집 마감" required />}
    </FieldStoryForm>
  ),
};

export const WithError: Story = {
  render: () => (
    <FieldStoryForm error="입력한 내용을 다시 확인해 주세요.">
      {(control) => <DateTimeField control={control} name="value" label="모집 마감" required />}
    </FieldStoryForm>
  ),
};

export const Disabled: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: '2027-01-05T10:00:00.000Z' }}>
      {(control) => <DateTimeField control={control} name="value" label="모집 마감" disabled />}
    </FieldStoryForm>
  ),
};
