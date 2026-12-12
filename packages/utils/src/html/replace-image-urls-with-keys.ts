const IMG_SRC = /(<img\b[^>]*?\bsrc=")([^"]*)(")/gi;

/**
 * 본문 HTML의 이미지 주소 → 저장용 키 (12번 `toStorageHtml`의 순수 부분).
 * `<base>/<key>` 꼴의 src만 `<key>`로 바꾸고, keyMap에 있는 키(temp → 정식 경로)는 바꾼 키로 쓴다.
 * 다른 주소는 그대로 둔다(허용하지 않는 이미지는 sanitize 단계에서 이미 빠진다).
 */
export const replaceImageUrlsWithKeys = (
  html: string,
  publicBaseUrl: string,
  keyMap: Readonly<Record<string, string>> = {},
): string => {
  const prefix = `${publicBaseUrl}/`;
  return html.replace(IMG_SRC, (match, start: string, src: string, end: string) => {
    if (!publicBaseUrl || !src.startsWith(prefix)) {
      return match;
    }
    const key = src.slice(prefix.length);
    return `${start}${keyMap[key] ?? key}${end}`;
  });
};
