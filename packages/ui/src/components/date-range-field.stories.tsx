import type { Meta, StoryObj } from '@storybook/react-vite';

import { DateRangeField } from './date-range-field';
import { FieldStoryForm } from './field-story-form';

const meta = {
  title: 'Form/DateRangeField',
  component: DateRangeField,
} satisfies Meta<typeof DateRangeField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: { start: '2027-01-05', end: '2027-06-30' } }}>
      {(control) => (
        <DateRangeField
          control={control}
          startName="value.start"
          endName="value.end"
          label="기수 기간"
          required
        />
      )}
    </FieldStoryForm>
  ),
};

export const Disabled: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: { start: '2027-01-05', end: '2027-06-30' } }}>
      {(control) => (
        <DateRangeField
          control={control}
          startName="value.start"
          endName="value.end"
          label="기수 기간"
          disabled
        />
      )}
    </FieldStoryForm>
  ),
};
