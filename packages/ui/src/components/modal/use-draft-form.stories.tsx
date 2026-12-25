import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Button } from '../button';
import { TextareaField } from '../textarea-field';
import { ModalTemplate } from './modal-template';
import { useDraftForm, type FormDrafts, type FormDraftState } from './use-draft-form';
import { useModal } from './use-modal';

type ReportFormProps = { drafts: FormDraftState; onClose: () => void };

const ReportForm = ({ drafts, onClose }: ReportFormProps) => {
  const { control, draftNotice, discardDraft } = useDraftForm<{ reason: string }>({
    drafts,
    draftKey: 'post-1',
    defaultValues: { reason: '' },
  });
  const save = () => {
    discardDraft();
    onClose();
  };

  return (
    <ModalTemplate
      title="신고하기"
      actions={
        <>
          <Button onClick={save}>신고</Button>
          <Button variant="outline" onClick={onClose}>
            취소
          </Button>
        </>
      }
    >
      {draftNotice}
      <TextareaField control={control} name="reason" label="신고 사유" rows={4} maxLength={500} />
    </ModalTemplate>
  );
};

const DraftFormStory = () => {
  const drafts = useState<FormDrafts>({});
  const { open, modal } = useModal((close) => <ReportForm drafts={drafts} onClose={close} />);

  return (
    <>
      <Button onClick={open}>신고</Button>
      {modal}
    </>
  );
};

const meta = {
  title: 'Components/Modal/작성하던 내용 남기기',
  component: DraftFormStory,
} satisfies Meta<typeof DraftFormStory>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 사유를 쓰고 닫은 뒤 다시 열면 쓰던 내용과 안내가 보인다 */
export const Default: Story = {};
