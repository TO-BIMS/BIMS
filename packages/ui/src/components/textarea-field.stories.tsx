import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldStoryForm } from './field-story-form';
import { TextareaField } from './textarea-field';

const meta = {
  title: 'Form/TextareaField',
  component: TextareaField,
} satisfies Meta<typeof TextareaField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => (
        <TextareaField
          control={control}
          name="value"
          label="문의 내용"
          maxLength={1000}
          placeholder="문의 내용을 입력하세요"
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
        <TextareaField
          control={control}
          name="value"
          label="문의 내용"
          maxLength={1000}
          placeholder="문의 내용을 입력하세요"
          required
        />
      )}
    </FieldStoryForm>
  ),
};
