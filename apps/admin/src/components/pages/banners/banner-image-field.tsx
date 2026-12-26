'use client';

import { cn, ImageField } from '@repo/ui';
import { useEffect, useState } from 'react';
import { useWatch, type Control } from 'react-hook-form';

import { ADMIN_IMAGE_TYPES } from '@/lib/constants';
import type { BannerFormValues } from '@/lib/schema/banners';

import { BannerPreview } from './banner-preview';

/** 문구가 겹쳐 보이는 미리보기 + 이미지 선택. ImageField의 미리보기는 이미지만 그려서 숨긴다 */
export const BannerImageField = ({
  control,
  name,
  label,
  savedUrl,
  description,
}: {
  control: Control<BannerFormValues>;
  name: 'imageFile' | 'mobileImageFile';
  label: string;
  savedUrl?: string | null;
  description: string;
}) => {
  const values = useWatch({ control });
  const file = values[name];
  const [fileUrl, setFileUrl] = useState<string | null>(null);

  // 고른 파일의 미리보기 주소는 파일이 바뀌거나 화면을 떠날 때 해제한다
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setFileUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setFileUrl(null);
    };
  }, [file]);

  // 시안 순서(이름 → 미리보기 → 버튼 → 안내)에 맞추려고 ImageField의 바깥 상자를 풀어(contents)
  // 이름만 미리보기 위로 올리고, 안내는 버튼 아래 줄로 내린다
  return (
    <div
      className={cn(
        'flex shrink-0 flex-col gap-8 [&_button~span]:basis-full [&_label]:-order-1 [&>div:last-child]:contents',
        name === 'imageFile' ? 'w-873' : 'w-171',
      )}
    >
      <BannerPreview
        device={name === 'imageFile' ? 'pc' : 'mobile'}
        imageUrl={fileUrl ?? savedUrl}
        textColor={values.textColor}
        subtitle={values.subtitle}
        title={values.title}
        description={values.description}
      />
      <ImageField
        control={control}
        name={name}
        label={label}
        required
        accept={ADMIN_IMAGE_TYPES.join(',')}
        previewUrl={savedUrl}
        previewClassName="hidden"
        description={description}
      />
    </div>
  );
};
