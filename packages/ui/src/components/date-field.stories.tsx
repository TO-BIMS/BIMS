import type { Meta, StoryObj } from '@storybook/react-vite';

import { DateField } from './date-field';
import { FieldStoryForm } from './field-story-form';

const meta = {
  title: 'Form/DateField',
  component: DateField,
} satisfies Meta<typeof DateField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => (
        <DateField
          control={control}
          name="value"
          label="이용 제한 만료일"
          min="2026-12-20"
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
        <DateField
          control={control}
          name="value"
          label="이용 제한 만료일"
          min="2026-12-20"
          required
        />
      )}
    </FieldStoryForm>
  ),
};

export const Disabled: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => (
        <DateField
          control={control}
          name="value"
          label="이용 제한 만료일"
          min="2026-12-20"
          required
          disabled
        />
      )}
    </FieldStoryForm>
  ),
};
