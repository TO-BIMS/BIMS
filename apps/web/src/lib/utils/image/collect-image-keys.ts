/**
 * 본문 HTML에 실제로 남아 있는 이미지의 키만 고른다 (글 저장 요청의 imageKeys).
 * 본문 <img src>는 공개 주소(R2_PUBLIC_URL/키)라서, src가 '/키'로 끝나면 그 키가 본문에 있다.
 * 후보: 이번에 올린 키 + 수정 중인 글의 기존 imageKeys. 지운 이미지는 빠진다.
 */
export const collectImageKeys = (html: string, candidateKeys: string[]) => {
  const srcs = [...html.matchAll(/<img\b[^>]*\bsrc="([^"]*)"/gi)].map((match) => match[1] ?? '');
  const keys = candidateKeys.filter((key) => srcs.some((src) => src.endsWith(`/${key}`)));
  return [...new Set(keys)];
};
