'use client';

import { Button, FieldError, FilePickerButton } from '@repo/ui';
import { useId, useState } from 'react';

import { ApiError } from '@/api/core';
import { ProfileImage } from '@/components/ui';
import { useUpdateProfileImage } from '@/hooks/me';
import { MEMBER_IMAGE_ACCEPT, MEMBER_IMAGE_MAX_MB } from '@/lib/constants';
import { validateMemberImage } from '@/lib/utils/image';

const UPLOAD_ERROR_MESSAGE = '이미지를 올리지 못했습니다. 다시 시도해 주세요.';

type ProfileImageEditorProps = { nickname: string; image: string | null };

/** WEB-13 프로필 이미지. 고르거나 삭제하면 바로 저장한다 */
export const ProfileImageEditor = ({ nickname, image }: ProfileImageEditorProps) => {
  const errorId = useId();
  const [invalidMessage, setInvalidMessage] = useState<string | null>(null);
  const updateImage = useUpdateProfileImage();
  const { isPending, variables: pendingFile } = updateImage;

  const handleSelect = (file: File) => {
    const message = validateMemberImage(file);
    setInvalidMessage(message);
    if (!message) updateImage.mutate(file);
  };

  const handleDelete = () => {
    setInvalidMessage(null);
    updateImage.mutate(null);
  };

  // ApiError가 아니면 R2에 올리다 실패한 것이다
  let errorMessage: string | undefined;
  if (invalidMessage) errorMessage = invalidMessage;
  else if (updateImage.error instanceof ApiError) errorMessage = updateImage.error.message;
  else if (updateImage.error) errorMessage = UPLOAD_ERROR_MESSAGE;

  return (
    <div className="flex shrink-0 flex-col items-center gap-14 break-keep md:w-220">
      <ProfileImage
        nickname={nickname}
        image={image}
        className="size-66 text-30 md:size-120 md:text-44"
      />
      <div className="flex flex-wrap justify-center gap-8">
        <FilePickerButton
          accept={MEMBER_IMAGE_ACCEPT}
          onSelect={handleSelect}
          disabled={isPending}
          aria-describedby={errorMessage && errorId}
        >
          {isPending && pendingFile ? '올리는 중…' : '이미지 변경'}
        </FilePickerButton>
        {image && (
          <Button variant="dangerOutline" disabled={isPending} onClick={handleDelete}>
            {isPending && !pendingFile ? '삭제 중…' : '이미지 삭제'}
          </Button>
        )}
      </div>
      <p className="text-12 leading-[16px] text-text-secondary">
        jpg · png · webp · gif · {MEMBER_IMAGE_MAX_MB}MB 이하
      </p>
      <FieldError id={errorId} message={errorMessage} />
    </div>
  );
};
