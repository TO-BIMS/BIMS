// 공개 버킷 키 모양: temp/(업로드 직후)·board/(저장된 글)·seed/(시드) + 이름 + 허용 확장자 (12번 "경로")
const BOARD_IMAGE_KEY = /^(temp|board|seed)\/[\w-]+\.(jpe?g|png|webp|gif)$/i;

/**
 * 게시글 본문에 둘 수 있는 이미지 주소인지 본다. 에디터 붙여넣기 검사와 sanitize가 같이 쓴다.
 * 우리 R2 공개 주소(NEXT_PUBLIC_R2_PUBLIC_URL)의 게시판 이미지만 허용하고, 다른 사이트 주소는 막는다.
 */
export const isBoardImageSrc = (
  src: string,
  publicBaseUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL,
) => {
  if (!publicBaseUrl) return false;
  const prefix = `${publicBaseUrl}/`;
  const trimmed = src.trim();
  return trimmed.startsWith(prefix) && BOARD_IMAGE_KEY.test(trimmed.slice(prefix.length));
};
