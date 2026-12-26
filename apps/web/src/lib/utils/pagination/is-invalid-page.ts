import { resolvePage } from './resolve-page';

/** 주소의 page 값이 범위를 벗어났는지. 값이 없으면 1쪽이라 false */
export const isInvalidPage = (rawPage: string | null, totalPages: number) =>
  rawPage !== null && String(resolvePage(rawPage, totalPages)) !== rawPage;
