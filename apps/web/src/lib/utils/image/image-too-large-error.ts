/** 크기·화질을 다 낮춰도 제한 안에 들어가지 않을 때 */
export class ImageTooLargeError extends Error {
  constructor() {
    super('이미지를 충분히 줄이지 못했습니다.');
    this.name = 'ImageTooLargeError';
  }
}
