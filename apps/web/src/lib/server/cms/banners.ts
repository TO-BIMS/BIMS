import 'server-only';

import { Banner as BannerModel, connectDB, type BannerDoc } from '@repo/db';

import type { Banner } from '@/lib/schema/cms';
import { publicUrl } from '@/lib/storage';

/** 활성 배너, order 순 (09번) */
export const listBanners = async (): Promise<Banner[]> => {
  await connectDB();
  const banners = await BannerModel.find({ isActive: true })
    .sort({ order: 1, _id: 1 })
    .lean<(BannerDoc & { _id: unknown })[]>();
  return banners.map((banner) => ({
    id: String(banner._id),
    imageUrl: publicUrl(banner.imageKey),
    mobileImageUrl: publicUrl(banner.mobileImageKey ?? banner.imageKey),
    alt: banner.alt,
    subtitle: banner.subtitle,
    title: banner.title,
    description: banner.description,
    linkUrl: banner.linkUrl ?? null,
  }));
};
