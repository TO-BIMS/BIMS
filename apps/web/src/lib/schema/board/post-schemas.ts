import {
  idSchema,
  isoDateTimeSchema,
  optionalQueryText,
  pageQuerySchema,
  pageResponse,
  publicUrlSchema,
  storageKeySchema,
} from '@repo/db/schemas';
import { z } from 'zod';

import { BOARD_IMAGE_COUNT_MESSAGE, BOARD_IMAGE_MAX } from '@/lib/constants';

import { postFormSchema } from './post-form-schemas';

/** 10번 `PostListQuery` (GET /api/board/posts). q는 제목·작성자 닉네임 부분 일치 */
export const postListQuerySchema = pageQuerySchema.extend({ q: optionalQueryText });

export type PostListQuery = z.input<typeof postListQuerySchema>;

/** 10번 `BoardAuthor` */
export const boardAuthorSchema = z.object({
  /** 탈퇴면 null → 화면 "탈퇴한 사용자" */
  nickname: z.string().nullable(),
  /** 연동 수강생의 기수 이름(DROPPED 제외, 기수 시작일 오름차순). 아니면 []. 탈퇴면 [] */
  badges: z.array(z.string()),
  withdrawn: z.boolean(),
  // SPEC: 10 PM 결정(2026-12-22, #327) 작성자 프로필 이미지를 보낸다
  /** 없거나 탈퇴면 null. 밴 중이어도 그대로 보낸다 */
  image: publicUrlSchema.nullable(),
});

export type BoardAuthor = z.infer<typeof boardAuthorSchema>;

/** 10번 `PostListItem` (GET /api/board/posts → Page, limit 10, 최신순) */
export const postListItemSchema = z.object({
  id: idSchema,
  title: z.string(),
  author: boardAuthorSchema,
  /** 숨김·삭제 댓글 제외 */
  commentCount: z.int().min(0),
  createdAt: isoDateTimeSchema,
  /** createdAt과 다르면 화면에 "(수정됨)" */
  updatedAt: isoDateTimeSchema,
});

export type PostListItem = z.infer<typeof postListItemSchema>;

// SPEC: 10 PM 결정(2026-12-13) GET /api/board/posts 응답 Page<PostListItem>를 스키마 하나로 둔다(새 필드 없음)
export const postPageSchema = pageResponse(postListItemSchema);

export type PostPage = z.infer<typeof postPageSchema>;

/** 10번 `PostDetail` (GET /api/board/posts/[id]) */
export const postDetailSchema = postListItemSchema.extend({
  /** 표시용 HTML. 이미지 src는 PublicUrl(toDisplayHtml), 삭제된 이미지는 안내 자리로 바뀐 상태 */
  contentHtml: z.string(),
  /** 수정 화면에서 그대로 다시 보낸다 */
  imageKeys: z.array(storageKeySchema),
  /** 로그인 회원이 작성자면 true. 비로그인·탈퇴 작성자는 false */
  isMine: z.boolean(),
});

export type PostDetail = z.infer<typeof postDetailSchema>;

/** 10번 POST /api/board/posts(201)·PATCH /api/board/posts/[id] 응답 `{ id: Id }` */
export const postIdResponseSchema = z.object({ id: idSchema });

export type PostIdResponse = z.infer<typeof postIdResponseSchema>;

/**
 * 10번 `CreatePostRequest` (POST /api/board/posts). title·contentHtml 규칙은 postFormSchema와 같다.
 * 서버가 sanitize + toStorageHtml. imageKeys와 본문 <img>가 같은 목록인지는 route에서 확인한다.
 */
export const createPostRequestSchema = postFormSchema.extend({
  /** 0~5개. 새 이미지 'temp/...', 기존 이미지 'board/...' */
  imageKeys: z.array(storageKeySchema).max(BOARD_IMAGE_MAX, BOARD_IMAGE_COUNT_MESSAGE),
});

export type CreatePostRequest = z.infer<typeof createPostRequestSchema>;

/** 10번 `UpdatePostRequest` = CreatePostRequest (전체 교체. 빠진 board/ 키는 서버가 R2에서 삭제) */
export const updatePostRequestSchema = createPostRequestSchema;

export type UpdatePostRequest = z.infer<typeof updatePostRequestSchema>;
