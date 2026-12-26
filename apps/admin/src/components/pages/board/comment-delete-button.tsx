'use client';

import { Button, ModalTemplate, Notice, useModal } from '@repo/ui';
import { useRouter } from 'next/navigation';

import { ModalCancelButton } from '@/components/ui';
import { useDeleteComment } from '@/hooks/board';

type CommentDeleteButtonProps = { commentId: string; listHref: string };

export const CommentDeleteButton = ({ commentId, listHref }: CommentDeleteButtonProps) => {
  const router = useRouter();
  const { mutateAsync, isPending, error, reset } = useDeleteComment(commentId);

  const handleDelete = async () => {
    try {
      // 지우면 댓글 목록이 새로 와서 이 버튼이 사라진다. mutate의 onSuccess는 그때 실행되지 않아 mutateAsync를 쓴다
      await mutateAsync();
      router.replace(listHref);
    } catch {
      // 실패한 이유는 확인창의 Notice가 보여 준다
    }
  };

  const { open, modal } = useModal((close) => (
    <ModalTemplate
      isPending={isPending}
      title="댓글을 삭제하시겠습니까?"
      description="삭제한 댓글은 되돌릴 수 없습니다."
      actions={
        <>
          <Button variant="danger" onClick={handleDelete} disabled={isPending}>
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
