import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldStoryForm } from './field-story-form';
import { SelectField } from './select-field';

const options = [
  { value: 'APPLY', label: '수강 신청' },
  { value: 'CURRICULUM', label: '커리큘럼' },
  { value: 'COST', label: '비용·지원금' },
  { value: 'ETC', label: '기타' },
];
const meta = {
  title: 'Form/SelectField',
  component: SelectField,
} satisfies Meta<typeof SelectField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => (
        <SelectField
          control={control}
          name="value"
          label="문의 유형"
          placeholder="선택하세요"
          options={options}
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
        <SelectField
          control={control}
          name="value"
          label="문의 유형"
          placeholder="선택하세요"
          options={options}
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
        <SelectField
          control={control}
          name="value"
          label="문의 유형"
          placeholder="선택하세요"
          options={options}
          required
          disabled
        />
      )}
    </FieldStoryForm>
  ),
};
