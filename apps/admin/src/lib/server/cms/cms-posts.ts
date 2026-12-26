import 'server-only';

import { ApiError, apiErrors, buildPageMeta } from '@repo/api';
import { CmsPost, Cohort, connectDB, getCohortBadges, type CmsPostDoc } from '@repo/db';
import { isNewCmsPost } from '@repo/db/constants';
import { escapeRegex } from '@repo/utils';
import type { z } from 'zod';

import type {
  AdminCmsPostDetail,
  AdminCmsPostListItem,
  adminCmsPostListQuerySchema,
  CreateCmsPostRequest,
  UpdateCmsPostRequest,
} from '@/lib/schema/cms';
import { findAdminNames } from '@/lib/server/admin-users';
import { publicUrl, removeObjects, toDisplayHtml } from '@/lib/storage';

import { saveCmsImages } from './save-cms-images';

type PostRecord = CmsPostDoc & { _id: CmsPostDoc['authorId'] };
type ListQuery = z.infer<typeof adminCmsPostListQuerySchema>;

const invalidTransition = () =>
  new ApiError(409, 'INVALID_TRANSITION', '이 상태에서는 할 수 없는 작업입니다.');

/** 글이 쓰는 이미지 키(본문 + 썸네일) */
const imageKeysOf = (post: { imageKeys: string[]; thumbnailKey?: string | null }) =>
  post.thumbnailKey ? [...post.imageKeys, post.thumbnailKey] : post.imageKeys;

/** 글 문서 → 목록 응답 모양. 기수 뱃지와 작성자 이름을 한 번에 조회한다 */
const toListItems = async (posts: PostRecord[]): Promise<AdminCmsPostListItem[]> => {
  const [badges, adminNames] = await Promise.all([
    getCohortBadges(posts.map((post) => post.cohortId)),
    findAdminNames(posts.map((post) => post.authorId)),
  ]);
  return posts.map((post) => ({
    id: String(post._id),
    type: post.type,
    title: post.title,
    status: post.status,
    thumbnailUrl: post.thumbnailKey ? publicUrl(post.thumbnailKey) : null,
    publishedAt: post.publishedAt?.toISOString() ?? null,
    updatedAt: post.updatedAt.toISOString(),
    // 관리자는 지워도 이름이 남으므로 항상 찾는다 (02번 "관리자 계정 삭제")
    author: { id: String(post.authorId), name: adminNames.get(String(post.authorId))! },
    cohortBadge: badges.get(String(post.cohortId)) ?? null,
  }));
};

const findPost = async (id: string) => {
  await connectDB();
  const post = await CmsPost.findById(id).lean<PostRecord>();
  if (!post) throw apiErrors.notFound();
  return post;
};

/** 수정일 내림차순 */
export const listAdminCmsPosts = async ({ page, limit, type, status, q }: ListQuery) => {
  await connectDB();
  const filter = {
    ...(type ? { type } : {}),
    ...(status ? { status } : {}),
    ...(q ? { title: { $regex: escapeRegex(q), $options: 'i' } } : {}),
  };
  const [posts, total] = await Promise.all([
    CmsPost.find(filter, { contentHtml: 0 })
      .sort({ updatedAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean<PostRecord[]>(),
    CmsPost.countDocuments(filter),
  ]);
  return { data: await toListItems(posts), page: buildPageMeta({ page, limit, total }) };
};

export const getAdminCmsPost = async (id: string): Promise<AdminCmsPostDetail> => {
  const post = await findPost(id);
  const [item] = await toListItems([post]);
  return {
    ...item!,
    contentHtml: toDisplayHtml(post.contentHtml),
    imageKeys: post.imageKeys,
    thumbnailKey: post.thumbnailKey ?? null,
    cohortId: post.cohortId ? String(post.cohortId) : null,
    hiddenAt: post.hiddenAt?.toISOString() ?? null,
    isNew: isNewCmsPost(post),
  };
};

const checkCohort = async (cohortId: string | null) => {
  if (cohortId && !(await Cohort.exists({ _id: cohortId }))) {
    throw apiErrors.validation({ cohortId: '존재하지 않는 기수입니다.' });
  }
};

export const createCmsPost = async (authorId: string, body: CreateCmsPostRequest) => {
  await connectDB();
  await checkCohort(body.cohortId);
  const images = await saveCmsImages(body);
  const published = body.action === 'PUBLISH';
  const post = await CmsPost.create({
    type: body.type,
    title: body.title,
    cohortId: body.cohortId,
    ...images,
    status: published ? 'PUBLISHED' : 'DRAFT',
    publishedAt: published ? new Date() : undefined,
    authorId,
  });
  return getAdminCmsPost(String(post._id));
};

/** 전체 교체. 상태는 그대로 */
export const updateCmsPost = async (id: string, body: UpdateCmsPostRequest) => {
  const post = await findPost(id);
  await checkCohort(body.cohortId);
  const oldKeys = imageKeysOf(post);
  const images = await saveCmsImages(body, oldKeys);
  await CmsPost.updateOne(
    { _id: id },
    { $set: { type: body.type, title: body.title, cohortId: body.cohortId, ...images } },
  );
  // 수정으로 빠진 이미지는 R2에서 지운다 (12번 "경로")
  const newKeys = imageKeysOf(images);
  await removeObjects(oldKeys.filter((key) => !newKeys.includes(key)));
  return getAdminCmsPost(id);
};

/** 임시저장·비공개 → 게시. publishedAt은 처음 한 번만 정한다 */
export const publishCmsPost = async (id: string) => {
  const post = await findPost(id);
  const result = await CmsPost.updateOne(
    { _id: id, status: { $in: ['DRAFT', 'HIDDEN'] } },
    {
      $set: { status: 'PUBLISHED', publishedAt: post.publishedAt ?? new Date() },
      $unset: { hiddenAt: 1 },
    },
  );
  if (result.modifiedCount === 0) throw invalidTransition();
  return getAdminCmsPost(id);
};

/** 게시 → 비공개 */
export const hideCmsPost = async (id: string) => {
  await findPost(id);
  const result = await CmsPost.updateOne(
    { _id: id, status: 'PUBLISHED' },
    { $set: { status: 'HIDDEN', hiddenAt: new Date() } },
  );
  if (result.modifiedCount === 0) throw invalidTransition();
  return getAdminCmsPost(id);
};

/** 문서를 지우고 본문·썸네일 이미지도 R2에서 지운다. 감사 로그에 쓰도록 유형을 돌려준다 */
export const deleteCmsPost = async (id: string) => {
  await connectDB();
  const post = await CmsPost.findOneAndDelete({ _id: id }).lean<PostRecord>();
  if (!post) throw apiErrors.notFound();
  await removeObjects(imageKeysOf(post));
  return post.type;
};
