const MB = 1024 * 1024;

/** 1MB보다 작으면 KB(올림), 아니면 소수 한 자리 MB */
export const formatFileSize = (size: number) =>
  size < MB ? `${Math.ceil(size / 1024)}KB` : `${(size / MB).toFixed(1)}MB`;
