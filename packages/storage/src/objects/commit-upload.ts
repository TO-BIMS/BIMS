import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { ApiError } from '@repo/api';
import { IMAGE_TOO_LARGE_MESSAGE } from '@repo/db/constants';
import type { UploadPurpose } from '@repo/db/schemas';
import { isPortfolioContent, isWithinDimensions } from '@repo/utils';
import { imageSize } from 'image-size';

import { getBucketName, getR2Client } from '../client/get-r2-client';
import { TEMP_KEY_PATTERN, toPermanentKey } from '../rules/build-temp-key';
import { UPLOAD_RULES } from '../rules/upload-rules';

// 12번 "API 스키마" 에러 표
export const invalidUpload = () =>
  new ApiError(400, 'INVALID_UPLOAD', '파일 업로드가 만료되었습니다. 다시 올려 주세요.');
export const imageTooLarge = () => new ApiError(400, 'IMAGE_TOO_LARGE', IMAGE_TOO_LARGE_MESSAGE);

const isNotFound = (error: unknown) => {
  const { name, $metadata } = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  return name === 'NotFound' || name === 'NoSuchKey' || $metadata?.httpStatusCode === 404;
};

const readImageSize = (bytes: Uint8Array) => {
  try {
    const { width, height, orientation = 1 } = imageSize(bytes);
    // EXIF 회전값 5~8은 90도 돌려 보이므로, 브라우저가 보여 주는 방향으로 맞춘다
    return orientation >= 5 ? { width: height, height: width } : { width, height };
  } catch {
    return null;
  }
};

/** temp 객체의 크기·형식·해상도·포트폴리오 내용을 확인만 한다. dimensions는 해상도 상한이 있는 purpose만 채운다 */
export const checkUpload = async (key: string, purpose: UploadPurpose) => {
  if (!TEMP_KEY_PATTERN.test(key)) {
    throw invalidUpload();
  }
  const rule = UPLOAD_RULES[purpose];
  const client = getR2Client();
  const Bucket = getBucketName(rule.bucket);

  // MUST: R2 객체의 실제 크기·Content-Type을 다시 확인한다
  let head;
  try {
    head = await client.send(new HeadObjectCommand({ Bucket, Key: key }));
  } catch (error) {
    if (isNotFound(error)) {
      throw invalidUpload();
    }
    throw error;
  }
  const size = head.ContentLength ?? 0;
  const contentType = head.ContentType ?? '';
  // SPEC: 12 저장 단계 재확인(크기·형식)이 실패하면 쓸 코드가 없어 같은 표의 INVALID_UPLOAD로 정했다.
  if (size < 1 || size > rule.maxBytes || !rule.extensionsByMime[contentType]) {
    throw invalidUpload();
  }

  const readBytes = async () => {
    const object = await client.send(new GetObjectCommand({ Bucket, Key: key }));
    return object.Body?.transformToByteArray();
  };

  // SPEC: 12 PM 결정(2026-12-29) Content-Type은 올린 사람이 정한 값이라 포트폴리오는 내용도 확인한다
  if (purpose === 'PORTFOLIO') {
    const bytes = await readBytes();
    if (!bytes || !isPortfolioContent(bytes, contentType)) {
      throw invalidUpload();
    }
  }

  let dimensions: ReturnType<typeof readImageSize> = null;
  if (rule.maxDimensions) {
    const bytes = await readBytes();
    dimensions = bytes ? readImageSize(bytes) : null;
    if (!dimensions) {
      throw invalidUpload();
    }
    if (!isWithinDimensions(dimensions, rule.maxDimensions)) {
      throw imageTooLarge();
    }
  }
  return { contentType, dimensions };
};

/** checkUpload를 통과한 temp 객체를 같은 버킷의 정식 경로로 옮기고 정식 키를 돌려준다 */
export const moveUpload = async (
  key: string,
  purpose: UploadPurpose,
  contentType: string,
): Promise<string> => {
  const rule = UPLOAD_RULES[purpose];
  const client = getR2Client();
  const Bucket = getBucketName(rule.bucket);
  const permanentKey = toPermanentKey(key, rule.destPrefix);
  await client.send(
    new CopyObjectCommand({
      Bucket,
      Key: permanentKey,
      CopySource: `${Bucket}/${key}`,
      ContentType: contentType,
      MetadataDirective: 'REPLACE',
    }),
  );
  // temp 원본 삭제. 실패해도 수명 주기 규칙(1일)이 지우므로 저장은 계속한다.
  await client.send(new DeleteObjectCommand({ Bucket, Key: key })).catch(() => undefined);
  return permanentKey;
};

/**
 * 저장 단계 (12번 "업로드 흐름" 5단계): temp 객체를 확인하고 같은 버킷의 정식 경로로 옮긴다.
 * 정식 키를 돌려주며, DB에는 이 키만 저장한다. 메일·트랜잭션과 섞지 말고 저장 API 안에서 부른다.
 */
export const commitUpload = async (key: string, purpose: UploadPurpose): Promise<string> => {
  const { contentType } = await checkUpload(key, purpose);
  return moveUpload(key, purpose, contentType);
};
