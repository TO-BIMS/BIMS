import type { Meta, StoryObj } from '@storybook/react-vite';

import { CheckboxGroupField } from './checkbox-group-field';
import { FieldStoryForm } from './field-story-form';

const options = ['월', '화', '수', '목', '금', '토', '일'].map((day) => ({
  value: day,
  label: day,
}));
const meta = {
  title: 'Form/CheckboxGroupField',
  component: CheckboxGroupField,
} satisfies Meta<typeof CheckboxGroupField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: ['월', '화', '수', '목', '금'] }}>
      {(control) => (
        <CheckboxGroupField
          control={control}
          name="value"
          label="수업 요일"
          options={options}
          required
        />
      )}
    </FieldStoryForm>
  ),
};

export const WithError: Story = {
  render: () => (
    <FieldStoryForm
      defaultValues={{ value: ['월', '화', '수', '목', '금'] }}
      error="입력한 내용을 다시 확인해 주세요."
    >
      {(control) => (
        <CheckboxGroupField
          control={control}
          name="value"
          label="수업 요일"
          options={options}
          required
        />
      )}
    </FieldStoryForm>
  ),
};

export const Disabled: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: ['월', '화', '수', '목', '금'] }}>
      {(control) => (
        <CheckboxGroupField
          control={control}
          name="value"
          label="수업 요일"
          options={options}
          required
          disabled
        />
      )}
    </FieldStoryForm>
  ),
};
