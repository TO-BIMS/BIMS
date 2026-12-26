'use client';

import { Button, ModalTemplate, Notice, useModal } from '@repo/ui';

import { ModalCancelButton } from '@/components/ui';
import { useDeleteCmsPost } from '@/hooks/cms';

export const CmsPostDeleteButton = ({
  postId,
  size = 'table',
  onDeleted,
}: {
  postId: string;
  // 목록 표는 표 전용 크기, 편집 화면은 다른 버튼과 같은 크기
  size?: 'table' | 'lg';
  onDeleted?: () => void;
}) => {
  const { mutate, isPending, error, reset } = useDeleteCmsPost();

  const { open, modal } = useModal((close) => (
    <ModalTemplate
      isPending={isPending}
      title="글을 삭제하시겠습니까?"
      description="삭제한 글은 되돌릴 수 없습니다."
      actions={
        <>
          <Button
            variant="danger"
            onClick={() =>
              mutate(postId, {
                onSuccess: () => {
                  close();
                  onDeleted?.();
                },
              })
            }
            disabled={isPending}
          >
            삭제
          </Button>
          <ModalCancelButton onClick={close} disabled={isPending} />
        </>
      }
    >
      {error && <Notice tone="error" title={error.message} />}
    </ModalTemplate>
  ));

  const handleOpen = () => {
    // 전에 실패한 이유가 남아 있지 않게 한다
    reset();
    open();
  };

  return (
    <>
      <Button variant="dangerOutline" size={size} onClick={handleOpen}>
        삭제
      </Button>
      {modal}
    </>
  );
};
