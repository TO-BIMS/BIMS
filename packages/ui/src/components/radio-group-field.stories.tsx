import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldStoryForm } from './field-story-form';
import { RadioGroupField } from './radio-group-field';

const options = [
  { value: 'admin', label: 'admin' },
  { value: 'manager', label: 'manager' },
];
const meta = {
  title: 'Form/RadioGroupField',
  component: RadioGroupField,
} satisfies Meta<typeof RadioGroupField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: 'manager' }}>
      {(control) => (
        <RadioGroupField control={control} name="value" label="역할" options={options} required />
      )}
    </FieldStoryForm>
  ),
};

export const WithError: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: 'manager' }} error="입력한 내용을 다시 확인해 주세요.">
      {(control) => (
        <RadioGroupField control={control} name="value" label="역할" options={options} required />
      )}
    </FieldStoryForm>
  ),
};

export const Disabled: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: 'manager' }}>
      {(control) => (
        <RadioGroupField
          control={control}
          name="value"
          label="역할"
          options={options}
          required
          disabled
        />
      )}
    </FieldStoryForm>
  ),
};
