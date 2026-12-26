'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  buttonVariants,
  Icon,
  ImageField,
  ModalTemplate,
  Notice,
  SegmentedField,
  SelectField,
  TextField,
  useModal,
} from '@repo/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { ApiError } from '@/api/core';
import { ModalCancelButton } from '@/components/ui';
import { useCreateCourse, useUpdateCourse } from '@/hooks/courses';
import { useUploadAdminImage } from '@/hooks/uploads';
import { ADMIN_IMAGE_TYPES, ADMIN_IMAGE_UPLOAD_MESSAGE } from '@/lib/constants';
import {
  courseFormSchema,
  type AdminCourse,
  type CourseFormValues,
  type UpdateCourseRequest,
} from '@/lib/schema/courses';
import { validateAdminImage } from '@/lib/utils/image';

import { CourseDeleteBox } from './course-delete-box';
import { CourseSlugField } from './course-slug-field';

const TEMPLATE_OPTIONS = [
  { value: 'fe', label: 'FE' },
  { value: 'be', label: 'BE' },
  { value: 'ai', label: 'AI' },
];

const VISIBILITY_OPTIONS = [
  { value: 'visible', label: '공개' },
  { value: 'hidden', label: '비공개' },
];

/** 중복 오류를 붙일 입력칸. 그 밖의 오류는 버튼 위 안내로 보여 준다 */
const getTakenField = (error: unknown) => {
  if (!(error instanceof ApiError)) return undefined;
  if (error.code === 'SLUG_TAKEN') return 'slug';
  if (error.code === 'CODE_TAKEN') return 'code';
  return undefined;
};

export const CourseForm = ({ course }: { course?: AdminCourse }) => {
  const router = useRouter();
  const createCourse = useCreateCourse();
  // 등록 화면은 id가 없지만 훅은 늘 같은 순서로 불러야 해서 빈 값을 넘긴다(등록에서는 부르지 않음)
  const updateCourse = useUpdateCourse(course?.id ?? '');
  const uploadThumbnail = useUploadAdminImage('COURSE_THUMBNAIL');
  const saveError = createCourse.error ?? updateCourse.error;
  const {
    control,
    getValues,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    mode: 'onBlur',
    defaultValues: {
      name: course?.name ?? '',
      code: course?.code ?? '',
      slug: course?.slug ?? '',
      summary: course?.summary ?? '',
      thumbnailFile: null,
      templateKey: course?.templateKey ?? 'fe',
      visibility: course?.isVisible ? 'visible' : 'hidden',
    },
  });
  // 이미지 검사와 업로드는 isSubmitting에 들어 있다
  // 등록에 성공한 뒤 화면이 바뀔 때까지도 막아 두 번 등록되지 않게 한다
  const isSaving =
    isSubmitting || createCourse.isPending || createCourse.isSuccess || updateCourse.isPending;

  // 수정은 저장된 썸네일이 있어 새로 고르지 않아도 되므로 스키마가 아니라 여기서 본다
  const checkThumbnail = () => {
    if (course || getValues('thumbnailFile')) return true;
    setError('thumbnailFile', { message: '썸네일 이미지를 올려 주세요.' });
    return false;
  };

  /** 올린 키. 실패하면 칸에 오류를 붙이고 undefined */
  const upload = async (file: File) => {
    const invalidMessage = await validateAdminImage(file);
    if (invalidMessage) {
      setError('thumbnailFile', { message: invalidMessage }, { shouldFocus: true });
      return undefined;
    }

    try {
      const { key } = await uploadThumbnail.mutateAsync(file);
      return key;
    } catch {
      setError('thumbnailFile', { message: ADMIN_IMAGE_UPLOAD_MESSAGE }, { shouldFocus: true });
      return undefined;
    }
  };

  const save = async ({ thumbnailFile, visibility, ...values }: CourseFormValues) => {
    const thumbnailKey = thumbnailFile ? await upload(thumbnailFile) : undefined;
    if (thumbnailFile && !thumbnailKey) return;

    const isVisible = visibility === 'visible';
    const callbacks = {
      onSuccess: () => {
        router.push('/courses');
        // 저장 전 값으로 그린 이 화면을 버린다. 없으면 뒤로 가기로 돌아왔을 때 옛 값이 보인다
        router.refresh();
      },
      onError: (error: Error) => {
        const field = getTakenField(error);
        if (field) setError(field, { message: error.message }, { shouldFocus: true });
      },
    };

    if (!course) {
      if (thumbnailKey) createCourse.mutate({ ...values, isVisible, thumbnailKey }, callbacks);
      return;
    }

    // 다른 관리자가 그사이 바꾼 값을 되돌리지 않게 여기서 바꾼 값만 보낸다
    const request: UpdateCourseRequest = {};
    if (values.name !== course.name) request.name = values.name;
    if (values.code !== course.code) request.code = values.code;
    if (values.slug !== course.slug) request.slug = values.slug;
    if (values.summary !== course.summary) request.summary = values.summary;
    if (values.templateKey !== course.templateKey) request.templateKey = values.templateKey;
    if (isVisible !== course.isVisible) request.isVisible = isVisible;
    if (thumbnailKey) request.thumbnailKey = thumbnailKey;
    if (Object.keys(request).length === 0) {
      router.push('/courses');
      return;
    }
    updateCourse.mutate(request, callbacks);
  };

  const slugModal = useModal((close) => {
    const confirm = () => {
      close();
      void handleSubmit(save)();
    };

    return (
      <ModalTemplate
        title="과정 주소 변경"
        description={`주소를 바꾸면 기존 주소(/courses/${course?.slug}/...)로 공유된 링크와 북마크는 더 이상 열리지 않습니다. 변경하시겠습니까?`}
        actions={
          <>
            <Button onClick={confirm}>변경</Button>
            <ModalCancelButton onClick={close} disabled={false} />
          </>
        }
      />
    );
  });

  const submit = async (values: CourseFormValues) => {
    if (!checkThumbnail()) return;
    if (course && values.slug !== course.slug) {
      slugModal.open();
      return;
    }
    await save(values);
  };

  return (
    <div className="flex flex-col gap-24">
      <div className="flex flex-col items-start gap-16">
        <Link href="/courses" className={buttonVariants({ variant: 'link', className: 'text-15' })}>
          <Icon type="chevron-left" className="size-16" />
          과정 목록
        </Link>
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">
          {course ? '과정 수정' : '과정 등록'}
        </h1>
      </div>

      <section className="flex flex-col gap-24 rounded-lg border-1 border-border-default bg-bg-surface p-28">
        <h2 className="text-17 leading-[26px] font-bold text-text-primary">과정 정보</h2>
        <div className="grid grid-cols-2 gap-40">
          <div className="flex flex-col gap-20">
            <TextField
              control={control}
              name="name"
              label="과정 이름"
              required
              maxLength={50}
              placeholder="예: 프론트엔드"
              autoComplete="off"
            />
            <TextField
              control={control}
              name="code"
              label="과정 코드"
              required
              maxLength={10}
              placeholder="예: FE"
              description={
                errors.code
                  ? undefined
                  : '영문 대문자 2~10자. 기수 뱃지와 메일에 "FE 16기"처럼 쓰여요'
              }
              autoComplete="off"
            />
            <CourseSlugField control={control} savedSlug={course?.slug} />
            <TextField
              control={control}
              name="summary"
              label="한 줄 요약 (선택)"
              maxLength={200}
              showCount
              placeholder="과정 카드와 상세에 보이는 짧은 설명"
            />
          </div>
          <div className="flex flex-col gap-20">
            <ImageField
              control={control}
              name="thumbnailFile"
              label="과정 썸네일"
              required
              accept={ADMIN_IMAGE_TYPES.join(',')}
              previewUrl={course?.thumbnailUrl}
              previewClassName="h-112 w-200"
              description="jpg · png · webp, 긴 변 1920px · 짧은 변 1080px 이하, 10MB 이하"
            />
            <SelectField
              control={control}
              name="templateKey"
              label="페이지 템플릿"
              required
              options={TEMPLATE_OPTIONS}
              description={course ? '변경 가능 · 주소는 그대로예요' : 'FE / BE / AI 중 선택'}
            />
            <SegmentedField
              control={control}
              name="visibility"
              label="공개 상태"
              required
              options={VISIBILITY_OPTIONS}
            />
          </div>
        </div>
        {course && <CourseDeleteBox course={course} disabled={isSaving} />}
      </section>

      {saveError && !getTakenField(saveError) && <Notice tone="error" title={saveError.message} />}
      <div className="flex justify-end gap-8">
        <Button onClick={handleSubmit(submit, checkThumbnail)} disabled={isSaving}>
          {course ? '저장' : '등록'}
        </Button>
        <Link href="/courses" className={buttonVariants({ variant: 'outline' })}>
          취소
        </Link>
      </div>
      {slugModal.modal}
    </div>
  );
};
