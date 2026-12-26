'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  BANNER_ALT_MAX_LENGTH,
  BANNER_DESCRIPTION_MAX_LENGTH,
  BANNER_SUBTITLE_MAX_LENGTH,
  BANNER_TITLE_MAX_LENGTH,
} from '@repo/db/constants';
import { Button, buttonVariants, Icon, Notice, SegmentedField, TextField } from '@repo/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { useCreateBanner, useUpdateBanner } from '@/hooks/banners';
import { useUploadAdminImage } from '@/hooks/uploads';
import { ADMIN_IMAGE_UPLOAD_MESSAGE } from '@/lib/constants';
import {
  bannerFormSchema,
  MOBILE_IMAGE_REQUIRED,
  type AdminBanner,
  type BannerFormValues,
} from '@/lib/schema/banners';
import { validateAdminImage } from '@/lib/utils/image';

import { BannerImageField } from './banner-image-field';

const TEXT_COLOR_OPTIONS = [
  { value: 'DARK', label: '어두운 글자' },
  { value: 'LIGHT', label: '밝은 글자' },
];
const ACTIVE_OPTIONS = [
  { value: 'active', label: '활성' },
  { value: 'inactive', label: '비활성' },
];
const CARD_CLASS =
  'flex flex-col gap-20 rounded-lg border-1 border-border-default bg-bg-surface p-24';
const CARD_TITLE_CLASS = 'text-18 leading-[26px] font-bold text-text-primary';

/** 배너 등록·수정 폼. banner가 없으면 등록, 있으면 수정 */
export const BannerForm = ({ banner }: { banner?: AdminBanner }) => {
  const router = useRouter();
  const createBanner = useCreateBanner();
  const updateBanner = useUpdateBanner();
  const uploadImage = useUploadAdminImage('BANNER');
  const saveError = createBanner.error ?? updateBanner.error;
  const {
    control,
    getValues,
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = useForm<BannerFormValues>({
    resolver: zodResolver(bannerFormSchema),
    mode: 'onBlur',
    // 예전 목록으로 먼저 그린 뒤 새 내용이 오면, 직접 고치지 않은 칸만 새 내용으로 바꾼다
    resetOptions: { keepDirtyValues: true },
    values: {
      imageFile: null,
      mobileImageFile: null,
      textColor: banner?.textColor ?? 'DARK',
      alt: banner?.alt ?? '',
      subtitle: banner?.subtitle ?? '',
      title: banner?.title ?? '',
      description: banner?.description ?? '',
      linkUrl: banner?.linkUrl ?? '',
      activeStatus: banner?.isActive === false ? 'inactive' : 'active',
    },
  });
  // 이미지 검사와 업로드는 isSubmitting에 들어 있다. 등록에 성공한 뒤 화면이 바뀔 때까지도 막는다
  const isSaving =
    isSubmitting || createBanner.isPending || createBanner.isSuccess || updateBanner.isPending;

  // 저장된 이미지가 있으면 새로 고르지 않아도 되므로 스키마가 아니라 여기서 본다
  const checkImages = () => {
    const { imageFile, mobileImageFile } = getValues();
    const hasImage = Boolean(imageFile ?? banner?.imageKey);
    const hasMobileImage = Boolean(mobileImageFile ?? banner?.mobileImageKey);
    // 저장 버튼은 맨 아래라 이미지 칸으로 옮겨 오류를 보인다. 둘 다 없으면 마지막에 부른 PC로 간다
    if (!hasMobileImage) {
      setError('mobileImageFile', { message: MOBILE_IMAGE_REQUIRED }, { shouldFocus: true });
    }
    if (!hasImage) {
      setError('imageFile', { message: 'PC 배경 이미지를 올려 주세요.' }, { shouldFocus: true });
    }
    return hasImage && hasMobileImage;
  };

  // 새 이미지를 골랐으면 올리고 키를 돌려준다. 안 골랐으면 저장된 키, 실패하면 undefined
  const getImageKey = async (
    name: 'imageFile' | 'mobileImageFile',
    file: File | null,
    savedKey?: string | null,
  ) => {
    if (!file) return savedKey;

    const invalidMessage = await validateAdminImage(file);
    if (invalidMessage) {
      setError(name, { message: invalidMessage }, { shouldFocus: true });
      return undefined;
    }

    try {
      const { key } = await uploadImage.mutateAsync(file);
      return key;
    } catch {
      setError(name, { message: ADMIN_IMAGE_UPLOAD_MESSAGE }, { shouldFocus: true });
      return undefined;
    }
  };

  const save = async ({
    imageFile,
    mobileImageFile,
    activeStatus,
    ...values
  }: BannerFormValues) => {
    if (!checkImages()) return;

    const imageKey = await getImageKey('imageFile', imageFile, banner?.imageKey);
    const mobileImageKey = await getImageKey(
      'mobileImageFile',
      mobileImageFile,
      banner?.mobileImageKey,
    );
    if (!imageKey || !mobileImageKey) return;

    const request = {
      ...values,
      imageKey,
      mobileImageKey,
      linkUrl: values.linkUrl || null,
      isActive: activeStatus === 'active',
    };
    const onSuccess = () => router.push('/cms/banners');
    if (banner) {
      updateBanner.mutate({ bannerId: banner.id, request }, { onSuccess });
      return;
    }
    createBanner.mutate(request, { onSuccess });
  };

  return (
    <div className="flex flex-col gap-24">
      <div className="flex flex-col items-start gap-16">
        <Link
          href="/cms/banners"
          className={buttonVariants({ variant: 'link', className: 'text-15' })}
        >
          <Icon type="chevron-left" className="size-16" />
          Hero 배너
        </Link>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          {banner ? '배너 수정' : '배너 등록'}
        </h1>
      </div>

      <section className={CARD_CLASS}>
        <h2 className={CARD_TITLE_CLASS}>배경 이미지</h2>
        <p className="text-13 leading-[20px] text-text-secondary">
          이미지: jpg · png · webp, 긴 변 1920px · 짧은 변 1080px 이하, 10MB 이하
          <br />
          배너 문구를 입력하면 미리보기에 바로 함께 보여요. 미리보기는 실제 화면을 같은 비율로 줄인
          모습이에요.
        </p>
        {/* 두 미리보기는 크기를 고정하므로 창이 좁으면 이 줄만 옆으로 민다 */}
        <div className="relative flex items-start gap-24 overflow-x-auto">
          <BannerImageField
            control={control}
            name="imageFile"
            label="PC 배경 이미지"
            savedUrl={banner?.imageUrl}
            description="권장 1920×500. 왼쪽 절반은 비우고 그림은 오른쪽에 두세요."
          />
          <BannerImageField
            control={control}
            name="mobileImageFile"
            label="모바일 배경 이미지"
            savedUrl={banner?.mobileImageUrl}
            description="권장 800×500. 위쪽 절반은 비우고 그림은 아래쪽 가운데에 두세요."
          />
        </div>
        <TextField
          control={control}
          name="alt"
          label="대체 텍스트"
          required
          maxLength={BANNER_ALT_MAX_LENGTH}
          showCount
          placeholder="예: 강의실에서 노트북으로 코딩하는 수강생들"
          description="화면을 볼 수 없는 사용자에게 읽어 주는 이미지 설명이에요"
        />
        <SegmentedField
          control={control}
          name="textColor"
          label="글자 색"
          required
          options={TEXT_COLOR_OPTIONS}
          description="PC와 모바일에 똑같이 적용돼요"
        />
      </section>

      <section className={CARD_CLASS}>
        <h2 className={CARD_TITLE_CLASS}>배너 문구</h2>
        <TextField
          control={control}
          name="subtitle"
          label="소제목"
          required
          maxLength={BANNER_SUBTITLE_MAX_LENGTH}
          showCount
          placeholder="예: FE 17기 모집 중"
        />
        <TextField
          control={control}
          name="title"
          label="제목"
          required
          maxLength={BANNER_TITLE_MAX_LENGTH}
          showCount
          placeholder="예: T/O Camp 17기에서 프론트엔드 개발자로 성장하세요!"
        />
        <TextField
          control={control}
          name="description"
          label="설명"
          required
          maxLength={BANNER_DESCRIPTION_MAX_LENGTH}
          showCount
          placeholder="예: HTML 기초부터 팀 프로젝트까지 함께 배워요."
        />
      </section>

      <section className={CARD_CLASS}>
        <h2 className={CARD_TITLE_CLASS}>링크와 노출</h2>
        <TextField
          control={control}
          name="linkUrl"
          label="이동 링크 (선택)"
          placeholder="예: /courses/frontend"
        />
        <SegmentedField
          control={control}
          name="activeStatus"
          label="활성 여부"
          required
          options={ACTIVE_OPTIONS}
          description="활성 배너만 메인 홈에 보여요"
        />
      </section>

      {saveError && <Notice tone="error" title={saveError.message} />}
      <div className="flex justify-end gap-8">
        <Button onClick={handleSubmit(save, checkImages)} disabled={isSaving}>
          저장
        </Button>
        <Link href="/cms/banners" className={buttonVariants({ variant: 'outline' })}>
          취소
        </Link>
      </div>
    </div>
  );
};
