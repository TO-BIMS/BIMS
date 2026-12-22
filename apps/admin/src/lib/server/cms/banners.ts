import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { Banner, connectDB, type BannerDoc } from '@repo/db';
import { BANNER_MAX } from '@repo/db/constants';

import {
  MOBILE_IMAGE_REQUIRED,
  type AdminBanner,
  type BannerRequest,
  type UpdateBannerRequest,
} from '@/lib/schema/banners';
import { checkUpload, commitUpload, publicUrl, removeObjects } from '@/lib/storage';

type BannerRecord = BannerDoc & { _id: unknown };

const IMAGE_FIELDS = ['imageKey', 'mobileImageKey'] as const;

const toAdminBanner = (banner: BannerRecord): AdminBanner => ({
  id: String(banner._id),
  imageKey: banner.imageKey,
  imageUrl: publicUrl(banner.imageKey),
  mobileImageKey: banner.mobileImageKey ?? null,
  mobileImageUrl: banner.mobileImageKey ? publicUrl(banner.mobileImageKey) : null,
  // lean()은 모델 기본값을 채우지 않아 값이 없는 옛 문서는 여기서 채운다
  textColor: banner.textColor ?? 'DARK',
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

/** 새로 올린 이미지만 정식 경로로 옮기고, 바뀐 필드의 키만 돌려준다 */
// SPEC: 09 PM 결정(2026-12-16) 새 이미지(temp/)이거나 이 배너가 지금 쓰는 키만 받는다
const commitImages = async (body: UpdateBannerRequest, current?: BannerRecord) => {
  const newImages: { field: (typeof IMAGE_FIELDS)[number]; key: string }[] = [];
  for (const field of IMAGE_FIELDS) {
    const key = body[field];
    if (key && key !== current?.[field]) newImages.push({ field, key });
  }
  // 하나가 잘못됐을 때 다른 하나만 옮겨지지 않게 먼저 모두 검사한다. temp/ 키가 아니면 400 INVALID_UPLOAD
  for (const { key } of newImages) await checkUpload(key, 'BANNER');
  const committed: Pick<UpdateBannerRequest, 'imageKey' | 'mobileImageKey'> = {};
  for (const { field, key } of newImages) committed[field] = await commitUpload(key, 'BANNER');
  return committed;
};

/** 맨 뒤 순서로 추가한다 */
export const createBanner = async (body: BannerRequest) => {
  await connectDB();
  // shortcut: 7장일 때 동시에 추가하면 9장이 될 수 있다. 문제가 되면 잠금 문서를 둔다
  if ((await Banner.countDocuments()) >= BANNER_MAX) {
    throw new ApiError(409, 'BANNER_LIMIT', `배너는 최대 ${BANNER_MAX}장까지 등록할 수 있습니다`);
  }
  const images = await commitImages(body);
  const last = await Banner.findOne().sort({ order: -1 }).lean<BannerRecord>();
  const banner = await Banner.create({ ...body, ...images, order: last ? last.order + 1 : 0 });
  return toAdminBanner(banner);
};

export const updateBanner = async (id: string, body: UpdateBannerRequest) => {
  await connectDB();
  const banner = await Banner.findById(id).lean<BannerRecord>();
  if (!banner) throw apiErrors.notFound();
  // SPEC: 09 PM 결정(2026-12-23) 수정할 때도 이미지 두 장이 모두 있어야 한다. 활성 여부만 바꾸는 요청은 받는다
  const onlyActive = Object.keys(body).every((field) => field === 'isActive');
  if (!onlyActive && !banner.mobileImageKey && !body.mobileImageKey) {
    throw apiErrors.validation({ mobileImageKey: MOBILE_IMAGE_REQUIRED });
  }
  const images = await commitImages(body, banner);
  const updated = await Banner.findOneAndUpdate(
    { _id: id },
    { $set: { ...body, ...images } },
    { returnDocument: 'after' },
  ).lean<BannerRecord>();
  if (!updated) throw apiErrors.notFound();
  const oldKeys = IMAGE_FIELDS.flatMap((field) => (images[field] && banner[field]) || []);
  if (oldKeys.length > 0) await removeObjects(oldKeys);
  return toAdminBanner(updated);
};

export const deleteBanner = async (id: string) => {
  await connectDB();
  const banner = await Banner.findOneAndDelete({ _id: id }).lean<BannerRecord>();
  if (!banner) throw apiErrors.notFound();
  await removeObjects(IMAGE_FIELDS.flatMap((field) => banner[field] ?? []));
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
