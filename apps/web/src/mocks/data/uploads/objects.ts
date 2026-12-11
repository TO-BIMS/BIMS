/** 가짜 R2 저장소: 키(temp/..., board/...) → 올린 파일. presigned PUT 핸들러가 넣고 공개 주소 GET 핸들러가 꺼낸다 */
export const mockObjects = new Map<string, Blob>();
