'use client';

import { Button, ModalTemplate, Notice, useModal } from '@repo/ui';

import { ModalCancelButton } from '@/components/ui';
import { useDeletePost } from '@/hooks/board';

export const PostDeleteButton = ({ postId }: { postId: string }) => {
  const { mutate, isPending, error, reset } = useDeletePost(postId);

  const { open, modal } = useModal((close) => (
    <ModalTemplate
      title="게시글을 삭제하시겠습니까?"
      description="삭제한 게시글은 되돌릴 수 없습니다."
      actions={
        <>
          <Button
            variant="danger"
            onClick={() => mutate(undefined, { onSuccess: close })}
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
      <Button variant="dangerOutline" onClick={handleOpen}>
        삭제
      </Button>
      {modal}
    </>
  );
};
