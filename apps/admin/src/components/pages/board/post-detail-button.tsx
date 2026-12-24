'use client';

import { Button, useModal } from '@repo/ui';

import type { AdminPostListItem } from '@/lib/schema/board';

import { PostDetailModal } from './post-detail-modal';

export const PostDetailButton = ({ post }: { post: AdminPostListItem }) => {
  const { open, modal } = useModal((close) => <PostDetailModal post={post} onClose={close} />);

  return (
    <>
      <Button variant="secondary" size="sm" className="whitespace-nowrap" onClick={open}>
        상세보기
      </Button>
      {modal}
    </>
  );
};
