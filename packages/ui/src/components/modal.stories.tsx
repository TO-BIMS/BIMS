import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Button } from './button';
import { Modal } from './modal';

const meta = {
  title: 'Components/Modal',
  component: Modal,
  args: {
    isOpen: false,
    onClose: () => {},
    title: '회원 탈퇴',
    description: "글·댓글은 '탈퇴한 사용자'로 남아요.",
    actions: null,
  },
} satisfies Meta<typeof Modal>;

export default meta;

type Story = StoryObj<typeof meta>;

const ModalStory = ({ title, description }: { title: string; description?: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>모달 열기</Button>
      <Modal
        isOpen={isOpen}
        onClose={close}
        title={title}
        description={description}
        actions={
          <>
            <Button variant="outline" onClick={close}>
              취소
            </Button>
            <Button onClick={close}>탈퇴하기</Button>
          </>
        }
      />
    </>
  );
};

export const Default: Story = {
  render: ({ title, description }) => <ModalStory title={title} description={description} />,
};
