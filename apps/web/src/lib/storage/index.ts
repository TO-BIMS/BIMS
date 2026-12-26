// R2 파일 저장소 (docs/specs/12-files-r2.md). 구현은 @repo/storage(web·admin 공용, 서버 전용).
// "use client"에서 import 금지.
export {
  commitUpload,
  createDownloadUrl,
  createUpload,
  deleteObject,
  deleteObjects,
  getObjectInfo,
  removeObjects,
  publicUrl,
  toDisplayHtml,
  toStorageHtml,
  validateUploadRequest,
  type DeleteResult,
} from '@repo/storage';
