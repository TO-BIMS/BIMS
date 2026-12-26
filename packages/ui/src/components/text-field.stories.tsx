import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldStoryForm } from './field-story-form';
import { TextField } from './text-field';

const meta = {
  title: 'Form/TextField',
  component: TextField,
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => (
        <TextField
          control={control}
          name="value"
          label="답변받을 이메일"
          type="email"
          placeholder="example@example.com"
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
        <TextField
          control={control}
          name="value"
          label="답변받을 이메일"
          type="email"
          placeholder="example@example.com"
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
        <TextField
          control={control}
          name="value"
          label="답변받을 이메일"
          type="email"
          placeholder="example@example.com"
          required
          disabled
        />
      )}
    </FieldStoryForm>
  ),
};

/** 안내 문구가 항상 보이는 필드(관리자 비밀번호 규칙) */
export const WithDescription: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => (
        <TextField
          control={control}
          name="value"
          label="초기 비밀번호"
          type="password"
          description="10자 이상, 대문자·숫자·특수문자를 각각 1개 이상 포함해 주세요."
          required
        />
      )}
    </FieldStoryForm>
  ),
};

/** admin 목록 필터 크기(높이 42) */
export const Small: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => <TextField control={control} name="value" label="이름" size="sm" />}
    </FieldStoryForm>
  ),
};

export const WithCount: Story = {
  render: () => (
    <FieldStoryForm defaultValues={{ value: '프론트엔드 부트캠프' }}>
      {(control) => (
        <TextField
          control={control}
          name="value"
          label="과정명"
          maxLength={30}
          showCount
          required
        />
      )}
    </FieldStoryForm>
  ),
};

/** 라벨을 숨긴 필드. 스크린리더에는 읽힌다 (ADM-22 팀원 역할) */
export const HiddenLabel: Story = {
  render: () => (
    <FieldStoryForm>
      {(control) => (
        <TextField
          control={control}
          name="value"
          label="팀원 1 역할"
          hideLabel
          placeholder="역할 (예: 팀장)"
        />
      )}
    </FieldStoryForm>
  ),
};
