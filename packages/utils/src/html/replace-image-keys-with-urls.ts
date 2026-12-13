const IMG_TAG = /<img\b[^>]*>/gi;
const SRC_ATTR = /(\bsrc=")([^"]*)(")/i;
/** 이미 전체 주소이거나 data·blob 주소면 키가 아니다 */
const NOT_A_KEY = /^([a-z][a-z0-9+.-]*:|\/\/|\/)/i;

// 12번 `toDisplayHtml`: 지워진 본문 이미지 안내 자리. 스타일은 화면에서 deleted-image 클래스로 준다.
export const DELETED_IMAGE_HTML = '<span class="deleted-image">삭제된 이미지입니다</span>';

/**
 * 저장된 본문 HTML의 이미지 키 → 표시용 공개 주소 (12번 `toDisplayHtml`의 순수 부분).
 * isDeleted(key)가 true인 이미지(작성자 탈퇴 등으로 R2에서 지운 이미지)는 안내 자리로 바꾼다.
 */
export const replaceImageKeysWithUrls = (
  html: string,
  publicBaseUrl: string,
  isDeleted: (key: string) => boolean = () => false,
): string =>
  html.replace(IMG_TAG, (tag) => {
    const match = SRC_ATTR.exec(tag);
    const key = match?.[2];
    if (!key || NOT_A_KEY.test(key)) {
      return tag;
    }
    if (isDeleted(key)) {
      return DELETED_IMAGE_HTML;
    }
    return tag.replace(SRC_ATTR, `$1${publicBaseUrl}/${key}$3`);
  });
