'use client';

import { Button, ModalTemplate, Notice, useModal } from '@repo/ui';
import { useRouter } from 'next/navigation';

import { ModalCancelButton } from '@/components/ui';
import { useDeletePost } from '@/hooks/board';

type PostDeleteButtonProps = { postId: string; listHref: string };

export const PostDeleteButton = ({ postId, listHref }: PostDeleteButtonProps) => {
  const router = useRouter();
  const { mutate, isPending, error, reset } = useDeletePost(postId);

  const { open, modal } = useModal((close) => (
    <ModalTemplate
      isPending={isPending}
      title="게시글을 삭제하시겠습니까?"
      description="삭제한 게시글은 되돌릴 수 없습니다."
      actions={
        <>
          <Button
            variant="danger"
            // 지운 글의 화면에 남지 않게 목록으로 보낸다
            onClick={() => mutate(undefined, { onSuccess: () => router.replace(listHref) })}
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
