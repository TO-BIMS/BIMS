import { ImageTooLargeError } from './image-too-large-error';

// 긴 변 길이(px)와 JPEG 화질을 큰 값부터 차례로 시도한다
const MAX_EDGES = [1280, 1024, 800, 640, 480, 360, 280];
const QUALITIES = [0.82, 0.7, 0.58, 0.46, 0.36];

/**
 * 이미지 파일을 JPEG data URL로 바꾼다. 결과 길이가 maxChars 이하가 될 때까지 크기와 화질을 낮춘다.
 * SPEC: 10 MockAPI 단계 전용(GIF 애니메이션은 첫 장면만 남는다). R2 업로드가 생기면 지운다.
 */
export const compressImage = async (file: File, maxChars: number): Promise<string> => {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas를 사용할 수 없습니다.');

    for (const maxEdge of MAX_EDGES) {
      const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      // 투명 PNG가 JPEG로 바뀔 때 검게 나오지 않도록 흰 바탕을 깐다
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const quality of QUALITIES) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length <= maxChars) return dataUrl;
      }
    }
    throw new ImageTooLargeError();
  } finally {
    bitmap.close();
  }
};
