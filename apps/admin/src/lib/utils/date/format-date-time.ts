import { utcToKstDateTime } from '@repo/utils';

/** ISO 시각을 한국 시간 'YYYY.MM.DD HH:mm'으로 바꾼다 */
export const formatDateTime = (iso: string) =>
  utcToKstDateTime(iso).replaceAll('-', '.').replace('T', ' ');
