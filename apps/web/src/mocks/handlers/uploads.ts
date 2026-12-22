import { MEMBER_IMAGE_EXTENSIONS_BY_MIME } from '@repo/db/constants';
import { uploadRequestSchema, uploadResponseSchema } from '@repo/db/schemas';
import { http, HttpResponse } from 'msw';

import {
  MEMBER_IMAGE_MAX_BYTES,
  MEMBER_IMAGE_SIZE_MESSAGE,
  MEMBER_IMAGE_TYPE_MESSAGE,
  MEMBER_IMAGE_TYPES,
} from '@/lib/constants';
import { mockObjects } from '@/mocks/data/uploads';
import {
  checkActiveMember,
  errorResponse,
  MOCK_PRESIGNED_ORIGIN,
  toMockPublicUrl,
  validationError,
} from '@/mocks/utils';

// 12번: 확장자와 MIME을 함께 검사한다
const EXTENSIONS_BY_MIME: Record<string, readonly string[]> = MEMBER_IMAGE_EXTENSIONS_BY_MIME;
const ALLOWED_EXTENSIONS: string[] = Object.values(EXTENSIONS_BY_MIME).flat();

const getKeyFromUrl = (url: string) => decodeURIComponent(new URL(url).pathname.slice(1));

export const uploadHandlers = [
  // POST /api/uploads/member (12번): 활성 회원, 게시판·프로필 이미지
  http.post('/api/uploads/member', async ({ request }) => {
    const { response } = checkActiveMember();
    if (response) return response;
    const body = uploadRequestSchema.safeParse(await request.json());
    if (!body.success) return validationError(body.error);

    const { purpose, fileName, mime, size } = body.data;
    if (purpose !== 'BOARD' && purpose !== 'PROFILE') {
      // 12번: 엔드포인트와 맞지 않는 purpose
      return errorResponse(400, 'VALIDATION_ERROR', '입력값을 확인해 주세요.', {
        purpose: '이 화면에서 올릴 수 없는 파일 종류입니다.',
      });
    }
    const extension = fileName.split('.').pop()?.toLowerCase() ?? '';
    if (!MEMBER_IMAGE_TYPES.includes(mime) || !ALLOWED_EXTENSIONS.includes(extension)) {
      return errorResponse(400, 'VALIDATION_ERROR', '입력값을 확인해 주세요.', {
        mime: MEMBER_IMAGE_TYPE_MESSAGE,
      });
    }
    if (size > MEMBER_IMAGE_MAX_BYTES) {
      return errorResponse(400, 'VALIDATION_ERROR', '입력값을 확인해 주세요.', {
        size: MEMBER_IMAGE_SIZE_MESSAGE,
      });
    }

    const key = `temp/${crypto.randomUUID()}.${EXTENSIONS_BY_MIME[mime]?.[0]}`;
    return HttpResponse.json({
      data: uploadResponseSchema.parse({
        uploadUrl: `${MOCK_PRESIGNED_ORIGIN}/${key}`,
        key,
        publicUrl: toMockPublicUrl(key),
      }),
    });
  }),

  // presigned PUT 흉내: 올린 파일을 메모리 저장소에 넣는다
  http.put(`${MOCK_PRESIGNED_ORIGIN}/*`, async ({ request }) => {
    const type = request.headers.get('Content-Type') ?? 'application/octet-stream';
    mockObjects.set(getKeyFromUrl(request.url), new Blob([await request.arrayBuffer()], { type }));
    return new HttpResponse(null, { status: 200 });
  }),

  // 공개 주소 GET 흉내: 에디터 미리보기·본문 이미지
  http.get(`${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/*`, ({ request }) => {
    const object = mockObjects.get(getKeyFromUrl(request.url).split('/').slice(-2).join('/'));
    if (!object) return new HttpResponse(null, { status: 404 });
    return new HttpResponse(object, { headers: { 'Content-Type': object.type } });
  }),
];
