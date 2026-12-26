'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, TextField } from '@repo/ui';
import { useForm, useWatch } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { useUpdateMe } from '@/hooks/me';
import { updateMeRequestSchema, type UpdateMeRequest } from '@/lib/schema/me';

/** WEB-13 닉네임 수정 */
export const NicknameForm = ({ nickname }: { nickname: string }) => {
  const updateMe = useUpdateMe();
  const { control, getValues, handleSubmit, reset, setError } = useForm<UpdateMeRequest>({
    resolver: zodResolver(updateMeRequestSchema),
    mode: 'onBlur',
    // 새 회원 정보가 오면 따라 바꾸고, 고치던 닉네임은 남긴다
    values: { nickname },
    resetOptions: { keepDirtyValues: true },
  });
  // 서버가 앞뒤 공백을 지우고 저장하므로 공백만 다르면 바뀐 것이 아니다
  const isUnchanged = useWatch({ control, name: 'nickname' })?.trim() === nickname;

  const onSubmit = (values: UpdateMeRequest) =>
    updateMe.mutate(values, {
      onSuccess: (me) => {
        // 저장하는 동안 다시 입력했으면 지우지 않는다
        if (getValues('nickname')?.trim() !== values.nickname) return;
        // reset에도 resetOptions가 적용되므로 keepDirtyValues를 끈다
        reset({ nickname: me.nickname }, { keepDirtyValues: false });
      },
      onError: (error) => {
        const fields = error instanceof ApiError ? error.fields : undefined;
        setError('nickname', { message: fields?.nickname ?? error.message });
      },
    });

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      {/* 안내·오류 문구는 줄 전체를 쓰고 입력칸만 버튼(120)과 간격(14)만큼 줄인다. top-31 = 라벨 줄 23 + 간격 8 */}
      <div className="relative [&_input]:w-[calc(100%-134px)]">
        <TextField
          control={control}
          name="nickname"
          label="닉네임"
          required
          size="sm"
          autoComplete="nickname"
          description="커뮤니티 글 · 댓글에 표시됩니다. 2~12자, 한글·영문·숫자만 쓸 수 있습니다"
        />
        <Button
          type="submit"
          disabled={isUnchanged || updateMe.isPending}
          className="absolute top-31 right-0 w-120 px-0"
        >
          {updateMe.isPending ? '저장 중…' : '닉네임 저장'}
        </Button>
      </div>
      <p role="status" className="text-13 leading-[18px] text-status-success-text">
        {updateMe.isSuccess && isUnchanged ? '닉네임을 저장했습니다.' : ''}
      </p>
    </form>
  );
};
