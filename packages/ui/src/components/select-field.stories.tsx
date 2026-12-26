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

/** 라벨을 숨기고(스크린리더에는 읽힘), 고를 수 없는 선택지를 흐리게 보여 준다 (ADM-22 팀원) */
export const HiddenLabelWithDisabledOption: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => (
        <SelectField
          control={control}
          name="value"
          label="팀원 1 수강생"
          hideLabel
          placeholder="수강생 선택"
          options={[
            { value: '1', label: '강예린' },
            { value: '2', label: '심은우 (3팀)', disabled: true },
          ]}
        />
      )}
    </FieldStoryForm>
  ),
};
