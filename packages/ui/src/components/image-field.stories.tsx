import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldStoryForm } from './field-story-form';
import { ImageField } from './image-field';

const meta = {
  title: 'Form/ImageField',
  component: ImageField,
} satisfies Meta<typeof ImageField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => (
        <ImageField
          control={control}
          name="value"
          label="프로필 이미지"
          accept="image/jpeg,image/png,image/webp,image/gif"
          description="jpg · png · webp · gif · 5MB 이하"
        />
      )}
    </FieldStoryForm>
  ),
};

export const WithError: Story = {
  render: () => (
    <FieldStoryForm error="입력한 내용을 다시 확인해 주세요.">
      {(control) => (
        <ImageField
          control={control}
          name="value"
          label="프로필 이미지"
          accept="image/jpeg,image/png,image/webp,image/gif"
          description="jpg · png · webp · gif · 5MB 이하"
        />
      )}
    </FieldStoryForm>
  ),
};

export const Disabled: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => (
        <ImageField
          control={control}
          name="value"
          label="프로필 이미지"
          accept="image/jpeg,image/png,image/webp,image/gif"
          description="jpg · png · webp · gif · 5MB 이하"
          disabled
        />
      )}
    </FieldStoryForm>
  ),
};

export const WidePreview: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => (
        <ImageField
          control={control}
          name="value"
          label="배너 이미지"
          accept="image/jpeg,image/png,image/webp"
          previewClassName="aspect-video w-full"
          description="1920×600 권장 · 5MB 이하"
        />
      )}
    </FieldStoryForm>
  ),
};
