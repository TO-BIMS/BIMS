import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldStoryForm } from './field-story-form';
import { NumberField } from './number-field';

const meta = {
  title: 'Form/NumberField',
  component: NumberField,
} satisfies Meta<typeof NumberField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: 80 }}>
      {(control) => (
        <NumberField
          control={control}
          name="value"
          label="최소 출석률"
          min={1}
          max={100}
          suffix="% 미만이면 위험 신호"
          description="1~100 · 기본 80"
          required
        />
      )}
    </FieldStoryForm>
  ),
};

export const WithError: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: 80 }} error="입력한 내용을 다시 확인해 주세요.">
      {(control) => (
        <NumberField
          control={control}
          name="value"
          label="최소 출석률"
          min={1}
          max={100}
          suffix="% 미만이면 위험 신호"
          description="1~100 · 기본 80"
          required
        />
      )}
    </FieldStoryForm>
  ),
};

export const Disabled: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: 80 }}>
      {(control) => (
        <NumberField
          control={control}
          name="value"
          label="최소 출석률"
          min={1}
          max={100}
          suffix="% 미만이면 위험 신호"
          description="1~100 · 기본 80"
          required
          disabled
        />
      )}
    </FieldStoryForm>
  ),
};
