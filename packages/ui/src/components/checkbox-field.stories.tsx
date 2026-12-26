import type { Meta, StoryObj } from '@storybook/react-vite';

import { CheckboxField } from './checkbox-field';
import { FieldStoryForm } from './field-story-form';

const meta = {
  title: 'Form/CheckboxField',
  component: CheckboxField,
} satisfies Meta<typeof CheckboxField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => (
        <CheckboxField
          control={control}
          name="value"
          label="실제로 사용하는 이메일 주소를 입력했습니다."
          description="문의 답변 메일이 이 주소로 실제 발송됩니다."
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
        <CheckboxField
          control={control}
          name="value"
          label="실제로 사용하는 이메일 주소를 입력했습니다."
          description="문의 답변 메일이 이 주소로 실제 발송됩니다."
          required
        />
      )}
    </FieldStoryForm>
  ),
};
