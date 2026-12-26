// 공개 버킷 키 모양: temp/(업로드 직후)·cms/(저장된 글)·seed/(시드) + 이름 + 허용 확장자 (12번 "경로")
const CMS_IMAGE_KEY = /^(temp|cms|seed)\/[\w-]+\.(jpe?g|png|webp)$/i;

export const isCmsImageSrc = (src: string) => {
  const publicBaseUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;
  if (!publicBaseUrl) return false;
  const prefix = `${publicBaseUrl}/`;
  return src.startsWith(prefix) && CMS_IMAGE_KEY.test(src.slice(prefix.length));
};
