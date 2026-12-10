const BOARD_IMAGE_SRC = /^data:image\/(png|jpeg|webp|gif);base64,[\d+/=a-z]+$/i;

/**
 * 게시글 본문에 둘 수 있는 이미지 주소인지 본다. 에디터 붙여넣기 검사와 sanitize가 같이 쓴다.
 * SPEC: 12 원래는 R2 정식 키(board/<uuid>.webp)만 허용한다. MockAPI 단계에는 R2가 없어
 * 이미지 버튼으로 올려 압축한 data URL만 허용하고, 다른 사이트 주소는 모두 막는다.
 * R2로 바꾸면 이 규칙을 R2 공개 주소 검사로 바꾼다.
 */
export const isBoardImageSrc = (src: string) => BOARD_IMAGE_SRC.test(src.trim());
