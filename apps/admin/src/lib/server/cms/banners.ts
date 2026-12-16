import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { Banner, connectDB, type BannerDoc } from '@repo/db';
import { BANNER_MAX } from '@repo/db/constants';

import type { AdminBanner, BannerRequest, UpdateBannerRequest } from '@/lib/schema/banners';
import { commitUpload, publicUrl, removeObjects } from '@/lib/storage';

type BannerRecord = BannerDoc & { _id: unknown };

const toAdminBanner = (banner: BannerRecord): AdminBanner => ({
  id: String(banner._id),
  imageKey: banner.imageKey,
  imageUrl: publicUrl(banner.imageKey),
  alt: banner.alt,
  subtitle: banner.subtitle,
  title: banner.title,
  description: banner.description,
  linkUrl: banner.linkUrl ?? null,
  order: banner.order,
  isActive: banner.isActive,
  createdAt: banner.createdAt.toISOString(),
});

export const listAdminBanners = async () => {
  await connectDB();
  const banners = await Banner.find().sort({ order: 1, _id: 1 }).lean<BannerRecord[]>();
  return banners.map(toAdminBanner);
};

/** 맨 뒤 순서로 추가한다 */
export const createBanner = async (body: BannerRequest) => {
  await connectDB();
  // shortcut: 7장일 때 동시에 추가하면 9장이 될 수 있다. 문제가 되면 잠금 문서를 둔다
  if ((await Banner.countDocuments()) >= BANNER_MAX) {
    throw new ApiError(409, 'BANNER_LIMIT', `배너는 최대 ${BANNER_MAX}장까지 등록할 수 있습니다`);
  }
  // temp/ 키가 아니면 commitUpload가 400 INVALID_UPLOAD
  const imageKey = await commitUpload(body.imageKey, 'BANNER');
  const last = await Banner.findOne().sort({ order: -1 }).lean<BannerRecord>();
  const banner = await Banner.create({ ...body, imageKey, order: last ? last.order + 1 : 0 });
  return toAdminBanner(banner);
};

export const updateBanner = async (id: string, body: UpdateBannerRequest) => {
  await connectDB();
  const banner = await Banner.findById(id).lean<BannerRecord>();
  if (!banner) throw apiErrors.notFound();
  // SPEC: 09 PM 결정(2026-12-16) 새 이미지(temp/)이거나 이 배너가 지금 쓰는 키만 받는다
  const imageKey =
    body.imageKey && body.imageKey !== banner.imageKey
      ? await commitUpload(body.imageKey, 'BANNER')
      : banner.imageKey;
  const updated = await Banner.findOneAndUpdate(
    { _id: id },
    { $set: { ...body, imageKey } },
    { returnDocument: 'after' },
  ).lean<BannerRecord>();
  if (!updated) throw apiErrors.notFound();
  if (imageKey !== banner.imageKey) await removeObjects([banner.imageKey]);
  return toAdminBanner(updated);
};

export const deleteBanner = async (id: string) => {
  await connectDB();
  const banner = await Banner.findOneAndDelete({ _id: id }).lean<BannerRecord>();
  if (!banner) throw apiErrors.notFound();
  await removeObjects([banner.imageKey]);
  return { ok: true as const };
};

/** 모든 배너 id를 화면 순서대로 받아 order를 0부터 다시 매긴다 */
export const saveBannerOrder = async (ids: string[]) => {
  const current = await listAdminBanners();
  if (ids.length !== current.length || current.some((banner) => !ids.includes(banner.id))) {
    throw new ApiError(
      400,
      'ORDER_MISMATCH',
      '배너 목록이 바뀌었습니다. 새로고침 후 다시 시도해 주세요.',
    );
  }
  const mongoose = await connectDB();
  await mongoose.connection.transaction(async (session) => {
    for (const [order, id] of ids.entries()) {
      await Banner.updateOne({ _id: id }, { $set: { order } }, { session });
    }
  });
  return listAdminBanners();
};
