// @vitest-environment node
import { ApiError, apiErrors } from '@repo/api';
import { Banner, CmsPost, Cohort, getCohortBadges } from '@repo/db';
import { dataResponse, errorResponseSchema, pageResponse } from '@repo/db/schemas';
import { replaceImageKeysWithUrls, replaceImageUrlsWithKeys } from '@repo/utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { DELETE as deleteBanner, PATCH as patchBanner } from '@/app/api/banners/[id]/route';
import { PUT as putOrder } from '@/app/api/banners/order/route';
import { GET as listBanners, POST as postBanner } from '@/app/api/banners/route';
import { POST as hide } from '@/app/api/cms-posts/[id]/hide/route';
import { POST as publish } from '@/app/api/cms-posts/[id]/publish/route';
import {
  DELETE as deletePost,
  GET as getPost,
  PATCH as patchPost,
} from '@/app/api/cms-posts/[id]/route';
import { POST as createPost, GET as listPosts } from '@/app/api/cms-posts/route';
import { requireAdmin } from '@/lib/auth';
import { adminBannerSchema } from '@/lib/schema/banners';
import { adminCmsPostDetailSchema, adminCmsPostListItemSchema } from '@/lib/schema/cms';
import { recordAudit } from '@/lib/server/audit';
import { checkUpload, commitUpload, removeObjects } from '@/lib/storage';

const BASE = 'https://cdn-dev.bims.kr';
const transaction = vi.fn(async (run: (session: unknown) => Promise<void>) => run('tx'));

vi.mock('server-only', () => ({}));
vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn(), captureMessage: vi.fn() }));
vi.mock('@/lib/auth', () => ({ requireAdmin: vi.fn() }));
vi.mock('@/lib/server/audit', () => ({ recordAudit: vi.fn() }));
vi.mock('@/lib/storage', () => ({
  checkUpload: vi.fn(),
  commitUpload: vi.fn(),
  removeObjects: vi.fn(),
  publicUrl: (key: string) => `${BASE}/${key}`,
  toDisplayHtml: (html: string) => replaceImageKeysWithUrls(html, BASE),
  toStorageHtml: (html: string) => replaceImageUrlsWithKeys(html, BASE),
}));
vi.mock('@repo/db', () => ({
  connectDB: async () => ({ connection: { transaction } }),
  getMongoDb: () => ({
    collection: () => ({
      find: () => ({ toArray: async () => [{ _id: ADMIN, name: '관리자' }] }),
    }),
  }),
  getCohortBadges: vi.fn(),
  Cohort: { exists: vi.fn() },
  Banner: {
    find: vi.fn(),
    findById: vi.fn(),
    findOne: vi.fn(),
    findOneAndUpdate: vi.fn(),
    findOneAndDelete: vi.fn(),
    countDocuments: vi.fn(),
    create: vi.fn(),
    updateOne: vi.fn(),
  },
  CmsPost: {
    find: vi.fn(),
    findById: vi.fn(),
    findOneAndDelete: vi.fn(),
    countDocuments: vi.fn(),
    create: vi.fn(),
    updateOne: vi.fn(),
  },
}));

const ADMIN = 'eeeeeeeeeeeeeeeeeeeeeeee';
const ID = 'cccccccccccccccccccccccc';
const ID2 = 'dddddddddddddddddddddddd';
const COHORT_ID = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const at = new Date('2026-12-16T00:00:00.000Z');

const query = (result: unknown) => {
  const chain = {
    sort: () => chain,
    skip: () => chain,
    limit: () => chain,
    lean: async () => result,
  };
  return chain as never;
};
const req = (method: string, body?: unknown, search = '') =>
  new Request(`http://localhost/${search}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const ctx = { params: Promise.resolve({ id: ID }) };
const listCtx = { params: Promise.resolve({}) };
const errorOf = async (response: Response) =>
  errorResponseSchema.parse(await response.json()).error;
const auditEntry = () => vi.mocked(recordAudit).mock.calls[0]?.[1];

const banner = {
  _id: ID,
  imageKey: 'cms/old.webp',
  mobileImageKey: 'cms/old-mobile.webp',
  textColor: 'LIGHT',
  alt: '대체 텍스트',
  subtitle: '소제목',
  title: '제목',
  description: '설명',
  order: 0,
  isActive: true,
  createdAt: at,
};
const bannerBody = {
  imageKey: 'temp/new.webp',
  mobileImageKey: 'temp/new-mobile.webp',
  textColor: 'DARK',
  alt: '대체 텍스트',
  subtitle: '소제목',
  title: '제목',
  description: '설명',
  linkUrl: null,
  isActive: true,
};
const postDoc = {
  _id: ID,
  type: 'NEWS',
  title: '소식',
  contentHtml: '<p>본문<img src="cms/a.webp"></p>',
  imageKeys: ['cms/a.webp'],
  thumbnailKey: 'cms/thumb.webp',
  status: 'DRAFT',
  authorId: ADMIN,
  createdAt: at,
  updatedAt: at,
};
const postBody = {
  type: 'NEWS',
  title: '소식',
  contentHtml: '<p>본문</p>',
  imageKeys: [] as string[],
  thumbnailKey: null as string | null,
  cohortId: null as string | null,
};

beforeEach(() => {
  vi.resetAllMocks();
  transaction.mockImplementation(async (run) => run('tx'));
  vi.mocked(requireAdmin).mockResolvedValue({
    session: { user: { id: ADMIN, name: '관리자' } },
    role: 'admin',
  } as never);
  vi.mocked(getCohortBadges).mockResolvedValue(new Map([[COHORT_ID, 'FE 16']]));
  vi.mocked(Cohort.exists).mockResolvedValue({ _id: COHORT_ID } as never);
  // 실제 checkUpload·commitUpload처럼 temp/가 아니면 거절한다
  vi.mocked(checkUpload).mockImplementation(async (key) => {
    if (!key.startsWith('temp/')) throw new ApiError(400, 'INVALID_UPLOAD', '만료');
    return { contentType: 'image/webp', dimensions: null };
  });
  vi.mocked(commitUpload).mockImplementation(async (key) => {
    if (!key.startsWith('temp/')) throw new ApiError(400, 'INVALID_UPLOAD', '만료');
    return key.replace('temp/', 'cms/');
  });
  vi.mocked(Banner.find).mockReturnValue(query([banner, { ...banner, _id: ID2, order: 1 }]));
  vi.mocked(Banner.findById).mockReturnValue(query(banner));
  vi.mocked(Banner.findOne).mockReturnValue(query({ ...banner, order: 4 }));
  vi.mocked(Banner.findOneAndUpdate).mockReturnValue(query(banner));
  vi.mocked(Banner.findOneAndDelete).mockReturnValue(query(banner));
  vi.mocked(Banner.countDocuments).mockResolvedValue(7);
  vi.mocked(Banner.create).mockImplementation((async (doc: object) => ({
    ...doc,
    _id: ID,
    createdAt: at,
  })) as never);
  vi.mocked(CmsPost.find).mockReturnValue(query([postDoc]));
  vi.mocked(CmsPost.findById).mockReturnValue(query(postDoc));
  vi.mocked(CmsPost.findOneAndDelete).mockReturnValue(query(postDoc));
  vi.mocked(CmsPost.countDocuments).mockResolvedValue(1);
  vi.mocked(CmsPost.create).mockResolvedValue({ _id: ID } as never);
  vi.mocked(CmsPost.updateOne).mockResolvedValue({ modifiedCount: 1 } as never);
});

describe('권한', () => {
  it('모든 CMS API는 CMS 권한만. 실패하면 감사 로그가 없다', async () => {
    vi.mocked(requireAdmin).mockRejectedValue(apiErrors.forbidden());
    const responses = await Promise.all([
      listBanners(req('GET'), listCtx),
      postBanner(req('POST', bannerBody), listCtx),
      patchBanner(req('PATCH', { isActive: false }), ctx),
      deleteBanner(req('DELETE'), ctx),
      putOrder(req('PUT', { ids: [ID] }), listCtx),
      listPosts(req('GET'), listCtx),
      createPost(req('POST', { ...postBody, action: 'DRAFT' }), listCtx),
      getPost(req('GET'), ctx),
      patchPost(req('PATCH', postBody), ctx),
      deletePost(req('DELETE'), ctx),
      publish(req('POST'), ctx),
      hide(req('POST'), ctx),
    ]);
    expect(responses.map((response) => response.status)).toEqual(Array(12).fill(403));
    for (const [, access] of vi.mocked(requireAdmin).mock.calls) {
      expect(access).toBe('CMS');
    }
    expect(recordAudit).not.toHaveBeenCalled();
  });
});

describe('배너', () => {
  it('생성: 이미지를 cms/로 옮기고 맨 뒤 순서로 저장', async () => {
    const response = await postBanner(req('POST', bannerBody), listCtx);
    expect(response.status).toBe(201);
    const { data } = dataResponse(adminBannerSchema).parse(await response.json());
    expect(data).toMatchObject({
      imageKey: 'cms/new.webp',
      mobileImageKey: 'cms/new-mobile.webp',
      mobileImageUrl: `${BASE}/cms/new-mobile.webp`,
      textColor: 'DARK',
      order: 5,
    });
    expect(auditEntry()).toEqual({ action: 'CMS', targetId: ID, summary: '배너 1개 등록' });
  });

  it('생성: 이미지 두 장과 글자 색이 없으면 400 fields', async () => {
    const body = {
      ...bannerBody,
      imageKey: undefined,
      mobileImageKey: undefined,
      textColor: undefined,
    };
    const response = await postBanner(req('POST', body), listCtx);
    expect(response.status).toBe(400);
    const { fields } = await errorOf(response);
    expect(fields).toMatchObject({
      imageKey: 'PC 배경 이미지를 올려 주세요.',
      mobileImageKey: '모바일 배경 이미지를 올려 주세요.',
    });
    expect(fields).toHaveProperty('textColor');
    expect(Banner.create).not.toHaveBeenCalled();
  });

  it('목록: 모바일 이미지·글자 색이 없는 옛 문서는 null과 DARK', async () => {
    const oldBanner = { ...banner, mobileImageKey: undefined, textColor: undefined };
    vi.mocked(Banner.find).mockReturnValue(query([oldBanner, banner]));
    const response = await listBanners(req('GET'), listCtx);
    const { data } = dataResponse(z.array(adminBannerSchema)).parse(await response.json());
    expect(data[0]).toMatchObject({
      mobileImageKey: null,
      mobileImageUrl: null,
      textColor: 'DARK',
    });
    expect(data[1]).toMatchObject({
      mobileImageKey: 'cms/old-mobile.webp',
      mobileImageUrl: `${BASE}/cms/old-mobile.webp`,
      textColor: 'LIGHT',
    });
  });

  it('9번째는 409 BANNER_LIMIT, 이미지를 옮기지 않는다', async () => {
    vi.mocked(Banner.countDocuments).mockResolvedValue(8);
    const response = await postBanner(req('POST', bannerBody), listCtx);
    expect(response.status).toBe(409);
    expect(await errorOf(response)).toMatchObject({
      code: 'BANNER_LIMIT',
      message: '배너는 최대 8장까지 등록할 수 있습니다',
    });
    expect(commitUpload).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it.each([
    ['imageKey', 'cms/other.webp'],
    ['mobileImageKey', 'cms/other.webp'],
    // 같은 배너의 PC 키도 모바일에 쓰면 한쪽을 바꿀 때 파일이 지워지므로 거절한다
    ['mobileImageKey', 'cms/old.webp'],
  ])('%s에 다른 곳의 키(%s)를 쓰면 생성·수정 모두 400 INVALID_UPLOAD', async (field, key) => {
    const body = { ...bannerBody, [field]: key };
    for (const response of [
      await postBanner(req('POST', body), listCtx),
      await patchBanner(req('PATCH', body), ctx),
    ]) {
      expect(response.status).toBe(400);
      expect((await errorOf(response)).code).toBe('INVALID_UPLOAD');
    }
    // 나머지 한 장도 옮기지 않는다
    expect(commitUpload).not.toHaveBeenCalled();
    expect(Banner.create).not.toHaveBeenCalled();
    expect(Banner.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('수정: 이미지를 바꾸면 옛 이미지를 지우고, 지금 쓰는 키면 그대로 둔다', async () => {
    await patchBanner(req('PATCH', { imageKey: 'temp/new.webp' }), ctx);
    expect(removeObjects).toHaveBeenCalledExactlyOnceWith(['cms/old.webp']);
    expect(auditEntry()?.summary).toBe('배너 1개 수정');

    vi.mocked(removeObjects).mockClear();
    vi.mocked(commitUpload).mockClear();
    await patchBanner(req('PATCH', { imageKey: 'cms/old.webp', title: '새 제목' }), ctx);
    expect(commitUpload).not.toHaveBeenCalled();
    expect(removeObjects).not.toHaveBeenCalled();
  });

  it('수정: 모바일 이미지만 바꾸면 모바일 옛 파일만 지우고 PC 이미지는 그대로 둔다', async () => {
    await patchBanner(req('PATCH', { mobileImageKey: 'temp/new-mobile.webp' }), ctx);
    expect(vi.mocked(Banner.findOneAndUpdate).mock.calls[0]?.[1]).toEqual({
      $set: { mobileImageKey: 'cms/new-mobile.webp' },
    });
    expect(removeObjects).toHaveBeenCalledExactlyOnceWith(['cms/old-mobile.webp']);
  });

  it('수정: 모바일 이미지가 없는 옛 배너는 넣어야 저장된다. 활성만 바꾸는 것은 된다', async () => {
    vi.mocked(Banner.findById).mockReturnValue(query({ ...banner, mobileImageKey: undefined }));
    const response = await patchBanner(req('PATCH', { title: '새 제목' }), ctx);
    expect(response.status).toBe(400);
    expect((await errorOf(response)).fields).toEqual({
      mobileImageKey: '모바일 배경 이미지를 올려 주세요.',
    });
    expect(Banner.findOneAndUpdate).not.toHaveBeenCalled();
    expect((await patchBanner(req('PATCH', { isActive: false }), ctx)).status).toBe(200);
  });

  it('수정: 모바일 이미지가 없던 옛 배너에 넣으면 지울 파일이 없다', async () => {
    vi.mocked(Banner.findById).mockReturnValue(query({ ...banner, mobileImageKey: undefined }));
    const body = { mobileImageKey: 'temp/new-mobile.webp' };
    expect((await patchBanner(req('PATCH', body), ctx)).status).toBe(200);
    expect(removeObjects).not.toHaveBeenCalled();
  });

  it.each([
    [true, '배너 1개 활성화'],
    [false, '배너 1개 비활성화'],
  ])('활성만 %s로 바꾸면 "%s"', async (isActive, summary) => {
    vi.mocked(Banner.findOneAndUpdate).mockReturnValue(query({ ...banner, isActive }));
    await patchBanner(req('PATCH', { isActive }), ctx);
    expect(auditEntry()?.summary).toBe(summary);
  });

  it('삭제하면 PC·모바일 이미지를 모두 지운다. 없는 배너는 404', async () => {
    expect((await deleteBanner(req('DELETE'), ctx)).status).toBe(200);
    expect(removeObjects).toHaveBeenCalledWith(['cms/old.webp', 'cms/old-mobile.webp']);
    expect(auditEntry()?.summary).toBe('배너 1개 삭제');
    vi.mocked(Banner.findOneAndDelete).mockReturnValue(query(null));
    vi.mocked(Banner.findById).mockReturnValue(query(null));
    expect((await deleteBanner(req('DELETE'), ctx)).status).toBe(404);
    expect((await patchBanner(req('PATCH', { isActive: true }), ctx)).status).toBe(404);
    expect(recordAudit).toHaveBeenCalledTimes(1);
  });

  it('순서: 받은 순서대로 0부터 저장하고 대상 없이 기록한다', async () => {
    expect((await putOrder(req('PUT', { ids: [ID2, ID] }), listCtx)).status).toBe(200);
    expect(vi.mocked(Banner.updateOne).mock.calls).toEqual([
      [{ _id: ID2 }, { $set: { order: 0 } }, { session: 'tx' }],
      [{ _id: ID }, { $set: { order: 1 } }, { session: 'tx' }],
    ]);
    expect(auditEntry()).toEqual({ action: 'CMS', summary: '배너 순서 변경' });
  });

  it.each([[[ID]], [[ID, COHORT_ID]], [[ID, ID2, COHORT_ID]]])(
    '순서: 배너 목록과 다르면 400 ORDER_MISMATCH',
    async (ids) => {
      const response = await putOrder(req('PUT', { ids }), listCtx);
      expect(response.status).toBe(400);
      expect((await errorOf(response)).code).toBe('ORDER_MISMATCH');
      expect(Banner.updateOne).not.toHaveBeenCalled();
    },
  );
});

describe('뉴스·인터뷰', () => {
  const created = () => vi.mocked(CmsPost.create).mock.calls[0]?.[0] as Record<string, unknown>;
  const updated = () =>
    (vi.mocked(CmsPost.updateOne).mock.calls[0]?.[1] as { $set: Record<string, unknown> }).$set;

  it.each([
    ['NEWS', 'DRAFT', null, '뉴스 1건 임시저장'],
    ['NEWS', 'PUBLISH', null, '뉴스 1건 게시'],
    ['INTERVIEW', 'PUBLISH', COHORT_ID, '인터뷰 1건 게시'],
  ])('%s %s 생성', async (type, action, cohortId, summary) => {
    vi.mocked(CmsPost.findById).mockReturnValue(query({ ...postDoc, type, cohortId }));
    const response = await createPost(
      req('POST', { ...postBody, type, action, cohortId }),
      listCtx,
    );
    expect(response.status).toBe(201);
    const { data } = dataResponse(adminCmsPostDetailSchema).parse(await response.json());
    expect(data).toMatchObject({
      author: { id: ADMIN, name: '관리자' },
      cohortId,
      cohortBadge: cohortId ? 'FE 16' : null,
    });
    const published = action === 'PUBLISH';
    expect(created().status).toBe(published ? 'PUBLISHED' : 'DRAFT');
    expect(created().publishedAt).toEqual(published ? expect.any(Date) : undefined);
    expect(auditEntry()).toEqual({ action: 'CMS', targetId: ID, summary });
  });

  it.each([
    [{ type: 'INTERVIEW' }, '기수를 선택해 주세요.'],
    [{ cohortId: COHORT_ID }, '뉴스에는 기수를 지정할 수 없습니다.'],
    [{ type: 'INTERVIEW', cohortId: ID2 }, '존재하지 않는 기수입니다.'],
  ])('기수 규칙 %#: 생성·수정 모두 400', async (change, message) => {
    vi.mocked(Cohort.exists).mockResolvedValue(null);
    const body = { ...postBody, ...change };
    for (const response of [
      await createPost(req('POST', { ...body, action: 'DRAFT' }), listCtx),
      await patchPost(req('PATCH', body), ctx),
    ]) {
      expect(response.status).toBe(400);
      expect((await errorOf(response)).fields).toEqual({ cohortId: message });
    }
  });

  it('본문을 sanitize하고, 본문과 imageKeys 둘 다에 있는 이미지만 저장한다', async () => {
    await createPost(
      req('POST', {
        ...postBody,
        contentHtml: `<h2>제목</h2><p onclick="x()">글<script>alert(1)</script><img src="${BASE}/temp/a.webp" onerror="x()"><img src="${BASE}/temp/not-listed.webp"><img src="https://evil.example.com/x.png"></p>`,
        imageKeys: ['temp/a.webp', 'temp/not-in-body.webp'],
        thumbnailKey: 'temp/thumb.webp',
        action: 'DRAFT',
      }),
      listCtx,
    );
    expect(created()).toMatchObject({
      contentHtml: '<h2>제목</h2><p>글<img src="cms/a.webp"></p>',
      imageKeys: ['cms/a.webp'],
      thumbnailKey: 'cms/thumb.webp',
    });
    expect(vi.mocked(commitUpload).mock.calls).toEqual([
      ['temp/a.webp', 'CMS_BODY'],
      ['temp/thumb.webp', 'CMS_THUMBNAIL'],
    ]);
  });

  it('sanitize 뒤 글자가 없으면 400 "본문을 입력해 주세요."', async () => {
    const contentHtml = '<script>alert(1)</script>';
    const response = await createPost(
      req('POST', { ...postBody, contentHtml, action: 'DRAFT' }),
      listCtx,
    );
    expect(response.status).toBe(400);
    expect((await errorOf(response)).fields).toEqual({ contentHtml: '본문을 입력해 주세요.' });
  });

  it.each([
    { thumbnailKey: 'cms/other.webp' },
    {
      contentHtml: `<p>글<img src="${BASE}/temp/a.webp"><img src="${BASE}/cms/other.webp"></p>`,
      imageKeys: ['temp/a.webp', 'cms/other.webp'],
    },
  ])('다른 글의 이미지 키 %#: 아무것도 옮기지 않고 400 INVALID_UPLOAD', async (change) => {
    const response = await patchPost(req('PATCH', { ...postBody, ...change }), ctx);
    expect(response.status).toBe(400);
    expect((await errorOf(response)).code).toBe('INVALID_UPLOAD');
    expect(commitUpload).not.toHaveBeenCalled();
    expect(CmsPost.updateOne).not.toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('수정: 상태는 그대로, 빠진 이미지만 R2에서 지운다', async () => {
    const response = await patchPost(
      req('PATCH', { ...postBody, thumbnailKey: 'cms/thumb.webp' }),
      ctx,
    );
    expect(response.status).toBe(200);
    // 상태·publishedAt·hiddenAt은 건드리지 않는다
    expect(vi.mocked(CmsPost.updateOne).mock.calls[0]?.[1]).toEqual({ $set: expect.anything() });
    expect(updated()).toEqual({
      type: 'NEWS',
      title: '소식',
      cohortId: null,
      contentHtml: '<p>본문</p>',
      imageKeys: [],
      thumbnailKey: 'cms/thumb.webp',
    });
    expect(removeObjects).toHaveBeenCalledExactlyOnceWith(['cms/a.webp']);
    expect(auditEntry()?.summary).toBe('뉴스 1건 수정');
  });

  it('다시 게시해도 publishedAt을 유지하고, 처음이면 지금 시각을 넣는다', async () => {
    expect((await publish(req('POST'), ctx)).status).toBe(200);
    expect(updated().publishedAt).not.toEqual(at);
    vi.mocked(CmsPost.updateOne).mockClear();
    vi.mocked(CmsPost.findById).mockReturnValue(
      query({ ...postDoc, status: 'HIDDEN', publishedAt: at }),
    );
    await publish(req('POST'), ctx);
    expect(updated()).toEqual({ status: 'PUBLISHED', publishedAt: at });
    expect(auditEntry()?.summary).toBe('뉴스 1건 게시');
  });

  it('비공개로 바꾸면 hiddenAt에 지금 시각을 넣고, 다시 게시하면 지운다', async () => {
    await hide(req('POST'), ctx);
    expect(updated()).toEqual({ status: 'HIDDEN', hiddenAt: expect.any(Date) });
    await publish(req('POST'), ctx);
    expect(vi.mocked(CmsPost.updateOne).mock.calls[1]?.[1]).toMatchObject({
      $unset: { hiddenAt: 1 },
    });
  });

  it('상세의 hiddenAt은 ISO 문자열, 없으면 null', async () => {
    const hiddenAtOf = async () => {
      const response = await getPost(req('GET'), ctx);
      return dataResponse(adminCmsPostDetailSchema).parse(await response.json()).data.hiddenAt;
    };
    expect(await hiddenAtOf()).toBeNull();
    vi.mocked(CmsPost.findById).mockReturnValue(
      query({ ...postDoc, status: 'HIDDEN', hiddenAt: at }),
    );
    expect(await hiddenAtOf()).toBe(at.toISOString());
  });

  it.each([
    ['게시한 적 없는 뉴스', {}, true],
    ['오늘 게시한 뉴스', { publishedAt: new Date() }, true],
    ['30일 넘게 지난 뉴스', { publishedAt: new Date(Date.now() - 31 * 86_400_000) }, false],
    ['인터뷰', { type: 'INTERVIEW', cohortId: COHORT_ID }, false],
  ])('상세의 isNew: %s', async (_name, change, isNew) => {
    vi.mocked(CmsPost.findById).mockReturnValue(query({ ...postDoc, ...change }));
    const response = await getPost(req('GET'), ctx);
    const { data } = dataResponse(adminCmsPostDetailSchema).parse(await response.json());
    expect(data.isNew).toBe(isNew);
  });

  it('비공개는 PUBLISHED에서만, 게시는 DRAFT·HIDDEN에서만', async () => {
    expect((await hide(req('POST'), ctx)).status).toBe(200);
    expect(auditEntry()?.summary).toBe('뉴스 1건 비공개');
    await publish(req('POST'), ctx);
    expect(vi.mocked(CmsPost.updateOne).mock.calls.map(([filter]) => filter)).toEqual([
      { _id: ID, status: 'PUBLISHED' },
      { _id: ID, status: { $in: ['DRAFT', 'HIDDEN'] } },
    ]);
    vi.mocked(recordAudit).mockClear();
    vi.mocked(CmsPost.updateOne).mockResolvedValue({ modifiedCount: 0 } as never);
    for (const response of [await hide(req('POST'), ctx), await publish(req('POST'), ctx)]) {
      expect(response.status).toBe(409);
      expect((await errorOf(response)).code).toBe('INVALID_TRANSITION');
    }
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it('삭제하면 본문·썸네일 이미지도 지운다', async () => {
    expect((await deletePost(req('DELETE'), ctx)).status).toBe(200);
    expect(removeObjects).toHaveBeenCalledWith(['cms/a.webp', 'cms/thumb.webp']);
    expect(auditEntry()?.summary).toBe('뉴스 1건 삭제');
  });

  it('목록: 유형·상태·제목으로 찾는다. 정규식 문자는 글자로 본다', async () => {
    const response = await listPosts(
      req('GET', undefined, '?type=NEWS&status=DRAFT&q=C%2B%2B'),
      listCtx,
    );
    const { data } = pageResponse(adminCmsPostListItemSchema).parse(await response.json());
    expect(data[0]).toMatchObject({ publishedAt: null, thumbnailUrl: `${BASE}/cms/thumb.webp` });
    expect(vi.mocked(CmsPost.find).mock.calls[0]?.[0]).toEqual({
      type: 'NEWS',
      status: 'DRAFT',
      title: { $regex: 'C\\+\\+', $options: 'i' },
    });
  });

  it('없는 글은 404', async () => {
    vi.mocked(CmsPost.findById).mockReturnValue(query(null));
    vi.mocked(CmsPost.findOneAndDelete).mockReturnValue(query(null));
    for (const response of [
      await getPost(req('GET'), ctx),
      await patchPost(req('PATCH', postBody), ctx),
      await publish(req('POST'), ctx),
      await hide(req('POST'), ctx),
      await deletePost(req('DELETE'), ctx),
    ]) {
      expect(response.status).toBe(404);
    }
    expect(recordAudit).not.toHaveBeenCalled();
  });
});
