'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { CmsPostType } from '@repo/db/constants';
import {
  Button,
  buttonVariants,
  FieldError,
  Icon,
  ImageField,
  Notice,
  RichTextEditor,
  SelectField,
  TextField,
  type CmsPostArticleProps,
} from '@repo/ui';
import { collectImageKeys } from '@repo/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { useCreateCmsPost, useHideCmsPost, usePublishCmsPost, useUpdateCmsPost } from '@/hooks/cms';
import { useCohorts } from '@/hooks/cohorts';
import { useUploadAdminImage } from '@/hooks/uploads';
import {
  ADMIN_IMAGE_EXTERNAL_MESSAGE,
  ADMIN_IMAGE_TYPES,
  ADMIN_IMAGE_UPLOAD_MESSAGE,
  CMS_IMAGE_MAX,
  CMS_POST_TYPE_LABELS,
  CMS_PREVIEW_STORAGE_KEY,
} from '@/lib/constants';
import {
  cmsPostFormSchema,
  type AdminCmsPostDetail,
  type CmsPostFormValues,
} from '@/lib/schema/cms';
import { isCmsImageSrc, validateAdminImage } from '@/lib/utils/image';

import { CmsPostDeleteButton } from './cms-post-delete-button';
import { CmsPostStatusLine } from './cms-post-status-line';

const CMS_EDITOR_FEATURES = {
  bold: true,
  italic: true,
  fontFamily: true,
  fontSize: true,
  color: true,
  backgroundColor: true,
  heading: true,
  blockquote: true,
  align: true,
  list: true,
  link: true,
  image: true,
};

const toFormValues = (type: CmsPostType, post?: AdminCmsPostDetail): CmsPostFormValues => ({
  type,
  title: post?.title ?? '',
  contentHtml: post?.contentHtml ?? '',
  cohortId: post?.cohortId ?? null,
  thumbnailFile: null,
});

export const CmsPostEditor = ({ type, post }: { type: CmsPostType; post?: AdminCmsPostDetail }) => {
  const { data: cohorts = [] } = useCohorts();
  const router = useRouter();
  const {
    control,
    getValues,
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting },
  } = useForm<CmsPostFormValues>({
    resolver: zodResolver(cmsPostFormSchema),
    mode: 'onBlur',
    // 예전 글로 먼저 그린 뒤 새 내용이 오면, 직접 고치지 않은 칸만 새 내용으로 바꾼다
    resetOptions: { keepDirtyValues: true },
    values: toFormValues(type, post),
  });
  const createPost = useCreateCmsPost();
  // 새 글은 id가 없지만 훅은 늘 같은 순서로 불러야 해서 빈 값을 넘긴다(새 글에서는 부르지 않음)
  const updatePost = useUpdateCmsPost(post?.id ?? '');
  const publishPost = usePublishCmsPost(post?.id ?? '');
  const hidePost = useHideCmsPost(post?.id ?? '');
  const uploadThumbnail = useUploadAdminImage('CMS_THUMBNAIL');
  const uploadBodyImage = useUploadAdminImage('CMS_BODY');
  // 이번에 올린 본문 이미지 키 (저장할 때 본문에 남은 것만 imageKeys로 보낸다)
  const uploadedKeys = useRef<string[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);
  const [editorKey, setEditorKey] = useState(0);
  const isSaving =
    uploadThumbnail.isPending ||
    createPost.isPending ||
    updatePost.isPending ||
    publishPost.isPending ||
    hidePost.isPending;
  // 등록에 성공하면 수정 화면으로 옮겨 가는 동안에도 막아 두 번 등록되지 않게 한다
  const isSubmitDisabled =
    isSubmitting || isSaving || uploadBodyImage.isPending || createPost.isSuccess;
  const saveError = createPost.error ?? updatePost.error ?? publishPost.error ?? hidePost.error;
  const submitLabel = post ? '저장' : '등록';
  const listHref = `/cms/posts?type=${type}`;

  const handlePickImage = async (file: File) => {
    setImageError(null);
    const invalidMessage = await validateAdminImage(file);
    if (invalidMessage) {
      setImageError(invalidMessage);
      return null;
    }

    try {
      const { key, publicUrl } = await uploadBodyImage.mutateAsync(file);
      uploadedKeys.current.push(key);
      return publicUrl;
    } catch {
      setImageError(ADMIN_IMAGE_UPLOAD_MESSAGE);
      return null;
    }
  };

  // 새 썸네일을 골랐으면 올리고 키를 돌려준다. 안 골랐으면 저장된 키, 실패하면 undefined
  const getThumbnailKey = async (file: File | null) => {
    if (!file) return post?.thumbnailKey ?? null;

    const invalidMessage = await validateAdminImage(file);
    if (invalidMessage) {
      setError('thumbnailFile', { message: invalidMessage });
      return undefined;
    }

    try {
      const { key } = await uploadThumbnail.mutateAsync(file);
      return key;
    } catch {
      setError('thumbnailFile', { message: ADMIN_IMAGE_UPLOAD_MESSAGE });
      return undefined;
    }
  };

  const openPreview = () => {
    const values = getValues();
    // 저장된 기수가 아니라 지금 고른 기수. 뉴스는 cohortId가 null이라 찾지 못한다
    const cohort = cohorts.find(({ id }) => id === values.cohortId);
    const preview: CmsPostArticleProps = {
      type,
      title: values.title,
      contentHtml: values.contentHtml,
      thumbnailUrl: values.thumbnailFile
        ? URL.createObjectURL(values.thumbnailFile)
        : (post?.thumbnailUrl ?? null),
      // SPEC: 09 게시한 적 없는 글은 지금 게시했을 때의 날짜(오늘)로 보여 준다
      publishedAt: post?.publishedAt ?? new Date().toISOString(),
      cohortBadge: cohort ? `${cohort.courseCode} ${cohort.number}` : null,
      // SPEC: 09 저장된 글은 서버가 정한 값을 쓰고, 저장 전 새 글은 뉴스만 NEW를 붙인다
      isNew: post ? post.isNew : type === 'NEWS',
    };
    sessionStorage.setItem(CMS_PREVIEW_STORAGE_KEY, JSON.stringify(preview));
    window.open('/cms/preview');
  };

  const save = async (values: CmsPostFormValues, publish: boolean) => {
    const thumbnailKey = await getThumbnailKey(values.thumbnailFile);
    if (thumbnailKey === undefined) return;

    const request = {
      type: values.type,
      title: values.title,
      contentHtml: values.contentHtml,
      cohortId: values.cohortId,
      imageKeys: collectImageKeys(values.contentHtml, [
        ...(post?.imageKeys ?? []),
        ...uploadedKeys.current,
      ]),
      thumbnailKey,
    };

    if (!post) {
      createPost.mutate(
        { ...request, action: publish ? 'PUBLISH' : 'DRAFT' },
        { onSuccess: (created) => router.replace(`/cms/posts/${created.id}`) },
      );
      return;
    }

    updatePost.mutate(request, {
      onSuccess: (saved) => {
        // 저장한 값도 서버 값으로 바꾼다. 남겨 두면 다음 저장 때 옮겨진 temp/ 주소와 썸네일을 다시 보낸다.
        // reset에도 resetOptions가 적용되므로 keepDirtyValues를 끈다
        reset(toFormValues(type, saved), { keepDirtyValues: false });
        uploadedKeys.current = [];
        // 실행 취소로 옮겨진 temp/ 주소가 되살아나지 않게 에디터를 새로 만들어 기록을 비운다
        setEditorKey((key) => key + 1);
        if (publish) publishPost.mutate();
      },
    });
  };

  return (
    <div className="flex flex-col gap-24">
      <div className="flex items-center justify-between">
        <div className="flex flex-col items-start gap-16">
          <Link
            href={listHref}
            className={buttonVariants({
              variant: 'link',
              className: 'text-15',
            })}
          >
            <Icon type="chevron-left" className="size-16" />
            뉴스 · 인터뷰
          </Link>
          <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
            {CMS_POST_TYPE_LABELS[type]} 편집
          </h1>
        </div>
        <div className="flex gap-8">
          {post && (
            <CmsPostDeleteButton
              postId={post.id}
              size="lg"
              onDeleted={() => router.replace(listHref)}
            />
          )}
          {!post && (
            <Button
              variant="outline"
              disabled={isSubmitDisabled}
              onClick={handleSubmit((values) => save(values, false))}
            >
              임시저장
            </Button>
          )}
          <Button variant="secondary" onClick={openPreview}>
            미리보기
          </Button>
          {post?.status === 'PUBLISHED' && (
            <Button variant="outline" disabled={isSubmitDisabled} onClick={() => hidePost.mutate()}>
              비공개 처리
            </Button>
          )}
          {post && post.status !== 'PUBLISHED' && (
            <Button
              variant="outline"
              disabled={isSubmitDisabled}
              onClick={handleSubmit((values) => save(values, true))}
            >
              {post.status === 'HIDDEN' ? '다시 게시' : '게시'}
            </Button>
          )}
        </div>
      </div>
      {post && <CmsPostStatusLine post={post} />}
      {saveError && <Notice tone="error" title={saveError.message} />}

      {/* 저장이 끝나면 폼을 서버 값으로 바꾸므로, 그동안 입력한 내용이 사라지지 않게 막는다 */}
      <section
        inert={isSaving}
        className="flex flex-col gap-24 rounded-lg border-1 border-border-default bg-bg-surface p-24"
      >
        <TextField control={control} name="title" label="제목" required maxLength={100} />
        {type === 'INTERVIEW' && (
          <SelectField
            control={control}
            name="cohortId"
            label="기수"
            required
            placeholder="기수 선택"
            options={cohorts.map((cohort) => ({ value: cohort.id, label: cohort.name }))}
          />
        )}
        <ImageField
          control={control}
          name="thumbnailFile"
          label="썸네일 (선택)"
          accept={ADMIN_IMAGE_TYPES.join(',')}
          previewUrl={post?.thumbnailUrl}
          previewClassName="h-112 w-200"
          description="jpg · png · webp, 긴 변 1920px · 짧은 변 1080px 이하, 10MB 이하"
        />
        <div className="flex flex-col gap-8">
          <span className="text-15 leading-[22px] font-bold text-text-primary">
            본문<span className="ml-4 text-13 font-normal text-text-link">(필수)</span>
          </span>
          <Controller
            control={control}
            name="contentHtml"
            render={({ field, fieldState }) => (
              <>
                <RichTextEditor
                  key={editorKey}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  features={CMS_EDITOR_FEATURES}
                  ariaLabel="본문"
                  onPickImage={handlePickImage}
                  maxImages={CMS_IMAGE_MAX}
                  imageAccept={ADMIN_IMAGE_TYPES.join(',')}
                  isImageSrcAllowed={isCmsImageSrc}
                  onImageRejected={() => setImageError(ADMIN_IMAGE_EXTERNAL_MESSAGE)}
                />
                <FieldError message={imageError ?? undefined} />
                <FieldError message={fieldState.error?.message} />
              </>
            )}
          />
        </div>
      </section>
      {/* 아래 버튼을 누른 사람도 오류를 볼 수 있게 위와 같은 안내를 한 번 더 둔다 */}
      {saveError && <Notice tone="error" title={saveError.message} />}
      {/* SPEC: 09 새 글은 "등록"(바로 게시), 수정은 "저장"(상태 유지), 오른쪽 아래에 확인·취소 순서 */}
      <div className="flex justify-end gap-8">
        <Button disabled={isSubmitDisabled} onClick={handleSubmit((values) => save(values, !post))}>
          {uploadBodyImage.isPending ? '이미지 올리는 중…' : submitLabel}
        </Button>
        <Link href={listHref} className={buttonVariants({ variant: 'outline' })}>
          취소
        </Link>
      </div>
    </div>
  );
};
