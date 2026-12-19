import {
  ADMIN_IMAGE_MAX_DIMENSIONS,
  MEMBER_IMAGE_EXTENSIONS_BY_MIME,
  MEMBER_IMAGE_MAX_BYTES,
  MEMBER_IMAGE_SIZE_MESSAGE,
  MEMBER_IMAGE_TYPE_MESSAGE,
  PORTFOLIO_MAX_BYTES,
} from '@repo/db/constants';
import type { UploadPurpose } from '@repo/db/schemas';

// 12번 "API 스키마"의 purpose별 표. 발급 검사(형식·크기)와 저장 단계 재확인이 이 표 하나를 쓴다.

const MB = 1024 * 1024;

export type StorageBucket = 'public' | 'private';

export type UploadRule = {
  bucket: StorageBucket;
  /** 허용 MIME → 허용 확장자(첫 값이 서버가 만드는 키의 확장자) */
  extensionsByMime: Readonly<Record<string, readonly string[]>>;
  maxBytes: number;
  /** 해상도 상한. 저장 단계에서 실제 이미지로 다시 확인한다 */
  maxDimensions?: { width: number; height: number };
  /** 저장할 때 옮길 정식 경로 (끝에 /) */
  destPrefix: string;
  messages: { mime: string; size: string };
};

const JPG_PNG_WEBP = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
} as const;

const MEMBER_IMAGE: Omit<UploadRule, 'destPrefix'> = {
  bucket: 'public',
  extensionsByMime: MEMBER_IMAGE_EXTENSIONS_BY_MIME,
  maxBytes: MEMBER_IMAGE_MAX_BYTES,
  messages: { mime: MEMBER_IMAGE_TYPE_MESSAGE, size: MEMBER_IMAGE_SIZE_MESSAGE },
};

// SPEC: 12 표가 "등"으로 남긴 관리자 이미지 문구는 회원 이미지 문구와 같은 형식으로 정했다.
const ADMIN_IMAGE: Omit<UploadRule, 'destPrefix'> = {
  bucket: 'public',
  extensionsByMime: JPG_PNG_WEBP,
  maxBytes: 10 * MB,
  maxDimensions: ADMIN_IMAGE_MAX_DIMENSIONS,
  messages: {
    mime: 'jpg, png, webp 이미지만 올릴 수 있습니다',
    size: '10MB 이하 이미지만 올릴 수 있습니다',
  },
};

export const UPLOAD_RULES: Readonly<Record<UploadPurpose, UploadRule>> = {
  PORTFOLIO: {
    // MUST: 포트폴리오는 업로드 단계부터 비공개 버킷에만 둔다
    bucket: 'private',
    extensionsByMime: {
      'application/pdf': ['pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
    },
    maxBytes: PORTFOLIO_MAX_BYTES,
    destPrefix: 'applications/',
    // SPEC: 12 포트폴리오 형식 문구는 표에 없어 같은 형식으로 정했다. 크기 문구는 표 그대로.
    messages: {
      mime: 'pdf, docx 파일만 올릴 수 있습니다',
      size: '10MB 이하 파일만 올릴 수 있습니다',
    },
  },
  BOARD: { ...MEMBER_IMAGE, destPrefix: 'board/' },
  PROFILE: { ...MEMBER_IMAGE, destPrefix: 'profile/' },
  BANNER: { ...ADMIN_IMAGE, destPrefix: 'cms/' },
  CMS_BODY: { ...ADMIN_IMAGE, destPrefix: 'cms/' },
  CMS_THUMBNAIL: { ...ADMIN_IMAGE, destPrefix: 'cms/' },
  INSTRUCTOR: { ...ADMIN_IMAGE, destPrefix: 'cms/instructors/' },
  COURSE_THUMBNAIL: { ...ADMIN_IMAGE, destPrefix: 'cms/courses/' },
};

/** 발급 API별로 받을 수 있는 purpose (12번 "발급 API") */
export const UPLOAD_ENDPOINT_PURPOSES = {
  application: ['PORTFOLIO'],
  member: ['BOARD', 'PROFILE'],
  admin: ['BANNER', 'INSTRUCTOR', 'CMS_BODY', 'CMS_THUMBNAIL', 'COURSE_THUMBNAIL'],
} as const satisfies Record<string, readonly UploadPurpose[]>;

export type UploadEndpoint = keyof typeof UPLOAD_ENDPOINT_PURPOSES;

export const PURPOSE_MISMATCH_MESSAGE = '이 화면에서 올릴 수 없는 파일 종류입니다.';
