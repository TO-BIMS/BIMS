import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldStoryForm } from './field-story-form';
import { TimeField } from './time-field';

const meta = {
  title: 'Form/TimeField',
  component: TimeField,
} satisfies Meta<typeof TimeField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: '18:00' }}>
      {(control) => <TimeField control={control} name="value" label="수업 종료 시간" required />}
    </FieldStoryForm>
  ),
};

export const WithError: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: '18:00' }} error="입력한 내용을 다시 확인해 주세요.">
      {(control) => <TimeField control={control} name="value" label="수업 종료 시간" required />}
    </FieldStoryForm>
  ),
};

export const Disabled: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: '18:00' }}>
      {(control) => (
        <TimeField control={control} name="value" label="수업 종료 시간" required disabled />
      )}
    </FieldStoryForm>
  ),
};
