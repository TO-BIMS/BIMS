'use client';

import { Button, ModalTemplate, Notice, useModal } from '@repo/ui';

import { ModalCancelButton } from '@/components/ui';
import { useDeleteBanner } from '@/hooks/banners';

export const BannerDeleteButton = ({ bannerId }: { bannerId: string }) => {
  const { mutate, isPending, error, reset } = useDeleteBanner();

  const { open, modal } = useModal((close) => (
    <ModalTemplate
      isPending={isPending}
      title="배너를 삭제하시겠습니까?"
      description="삭제한 배너는 되돌릴 수 없습니다."
      actions={
        <>
          <Button
            variant="danger"
            onClick={() => mutate(bannerId, { onSuccess: close })}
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
      <Button variant="dangerOutline" size="table" onClick={handleOpen}>
        삭제
      </Button>
      {modal}
    </>
  );
};
