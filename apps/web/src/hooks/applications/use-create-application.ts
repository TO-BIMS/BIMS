import { useMutation } from '@tanstack/react-query';

import { createApplication } from '@/api/applications';
import { ApiError } from '@/api/core';
import { requestApplicationUpload, uploadToPresignedUrl } from '@/api/uploads';
import { ANALYTICS_EVENTS, trackEvent } from '@/lib/analytics';
import type { ApplicationFormValues } from '@/lib/schema/applications';
import { getPortfolioMime } from '@/lib/utils/applications';

const UPLOAD_FAILED_MESSAGE = '파일을 올리지 못했습니다. 다시 시도해 주세요.';

/** 포트폴리오를 비공개 버킷 temp/에 올리고 key를 돌려준다 (12번 "업로드 흐름") */
const uploadPortfolio = async (file: File) => {
  const mime = getPortfolioMime(file.name) ?? file.type;
  const { uploadUrl, key } = await requestApplicationUpload({
    purpose: 'PORTFOLIO',
    fileName: file.name,
    mime,
    size: file.size,
  });
  try {
    // R2 서명에 mime이 들어 있어 발급 요청과 같은 Content-Type으로 올려야 한다
    await uploadToPresignedUrl(uploadUrl, new File([file], file.name, { type: mime }));
  } catch {
    throw new ApiError(0, {
      code: 'NETWORK_ERROR',
      message: UPLOAD_FAILED_MESSAGE,
      fields: { portfolioKey: UPLOAD_FAILED_MESSAGE },
    });
  }
  return key;
};

/** 수강신청: 포트폴리오 업로드(있을 때) → 신청 저장 (05번) */
export const useCreateApplication = (cohortId: string) =>
  useMutation({
    mutationFn: async (values: ApplicationFormValues) => {
      const portfolioKey = values.portfolio ? await uploadPortfolio(values.portfolio) : undefined;
      return createApplication({
        cohortId,
        name: values.name,
        email: values.email,
        portfolioKey,
        essay: values.essay,
        agreeApplication: values.agreeApplication,
        realEmailConfirmed: values.realEmailConfirmed,
        website: values.website,
      });
    },
    onSuccess: () => trackEvent(ANALYTICS_EVENTS.ENROLL_SUBMIT),
  });
