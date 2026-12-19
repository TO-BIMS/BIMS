import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldStoryForm } from './field-story-form';
import { FileField } from './file-field';

const meta = {
  title: 'Form/FileField',
  component: FileField,
} satisfies Meta<typeof FileField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => (
        <FileField
          control={control}
          name="value"
          label="포트폴리오"
          accept=".pdf,.docx"
          description="pdf · docx, 10MB 이하"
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
        <FileField
          control={control}
          name="value"
          label="포트폴리오"
          accept=".pdf,.docx"
          description="pdf · docx, 10MB 이하"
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
        <FileField
          control={control}
          name="value"
          label="포트폴리오"
          accept=".pdf,.docx"
          description="pdf · docx, 10MB 이하"
          required
          disabled
        />
      )}
    </FieldStoryForm>
  ),
};
