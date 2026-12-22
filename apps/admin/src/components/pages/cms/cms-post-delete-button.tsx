'use client';

import { Button, ModalTemplate, Notice, useModal } from '@repo/ui';

import { useDeleteCmsPost } from '@/hooks/cms';

export const CmsPostDeleteButton = ({
  postId,
  onDeleted,
}: {
  postId: string;
  onDeleted?: () => void;
}) => {
  const { mutate, isPending, error, reset } = useDeleteCmsPost();

  const { open, modal } = useModal((close) => (
    <ModalTemplate
      title="글을 삭제하시겠습니까?"
      description="삭제한 글은 되돌릴 수 없습니다."
      actions={
        <>
          <Button variant="outline" onClick={close} disabled={isPending}>
            취소
          </Button>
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
      <Button variant="link" onClick={handleOpen}>
        삭제
      </Button>
      {modal}
    </>
  );
};
