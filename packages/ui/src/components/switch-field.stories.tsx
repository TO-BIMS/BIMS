import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldStoryForm } from './field-story-form';
import { SwitchField } from './switch-field';

const meta = {
  title: 'Form/SwitchField',
  component: SwitchField,
} satisfies Meta<typeof SwitchField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: true }}>
      {(control) => (
        <SwitchField
          control={control}
          name="value"
          label="공개"
          description="끄면 사용자 화면에 보이지 않아요."
        />
      )}
    </FieldStoryForm>
  ),
};

export const WithError: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: true }} error="입력한 내용을 다시 확인해 주세요.">
      {(control) => (
        <SwitchField
          control={control}
          name="value"
          label="공개"
          description="끄면 사용자 화면에 보이지 않아요."
        />
      )}
    </FieldStoryForm>
  ),
};

export const Disabled: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: true }}>
      {(control) => (
        <SwitchField
          control={control}
          name="value"
          label="공개"
          description="끄면 사용자 화면에 보이지 않아요."
          disabled
        />
      )}
    </FieldStoryForm>
  ),
};
