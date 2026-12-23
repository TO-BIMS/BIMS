import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from '../badge';
import { Button } from '../button';
import { ModalTemplate, type ModalTemplateProps } from './modal-template';
import { useModal } from './use-modal';

const ModalStory = (props: ModalTemplateProps) => {
  const { open, modal } = useModal((close) => (
    <ModalTemplate
      {...props}
      actions={
        <>
          <Button onClick={close}>확인</Button>
          <Button variant="outline" onClick={close}>
            취소
          </Button>
        </>
      }
    />
  ));

  return (
    <>
      <Button onClick={open}>모달 열기</Button>
      {modal}
    </>
  );
};

const meta = {
  title: 'Components/Modal',
  component: ModalTemplate,
  args: { title: '회원 탈퇴', actions: null },
  render: (args) => <ModalStory {...args} />,
} satisfies Meta<typeof ModalTemplate>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { description: "글·댓글은 '탈퇴한 사용자'로 남아요." },
};

const titleWithBadge = (
  <>
    일정 등록
    <Badge tone="fe">FE 16기</Badge>
  </>
);

export const TitleWithBadge: Story = { args: { title: titleWithBadge } };

export const Wide: Story = { args: { title: titleWithBadge, className: 'w-624' } };
