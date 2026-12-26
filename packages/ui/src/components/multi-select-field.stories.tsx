import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldStoryForm } from './field-story-form';
import { MultiSelectField } from './multi-select-field';

const staff = ['김하늘', '이도윤', '박서연', '최민준', '정유나'].map((name, index) => ({
  value: `s${index + 1}`,
  label: name,
}));

const meta = {
  title: 'Form/MultiSelectField',
  component: MultiSelectField,
} satisfies Meta<typeof MultiSelectField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: ['s1', 's2'] }}>
      {(control) => (
        <MultiSelectField
          control={control}
          name="value"
          label="담당 매니저"
          options={staff}
          placeholder="담당자를 선택하세요"
          description="최대 10명까지 선택할 수 있습니다."
          size="sm"
          required
        />
      )}
    </FieldStoryForm>
  ),
};

export const Empty: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: [] }}>
      {(control) => (
        <MultiSelectField
          control={control}
          name="value"
          label="담당 매니저"
          options={staff}
          placeholder="담당자를 선택하세요"
          description="최대 10명까지 선택할 수 있습니다."
          size="sm"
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
        <MultiSelectField
          control={control}
          name="value"
          label="담당 매니저"
          options={staff}
          placeholder="담당자를 선택하세요"
          description="최대 10명까지 선택할 수 있습니다."
          size="sm"
          required
        />
      )}
    </FieldStoryForm>
  ),
};
