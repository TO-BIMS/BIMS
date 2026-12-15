// 메인·뉴스·후기 화면 (docs/specs/09-cms.md). web만 쓰는 값이라 00번 배치 규칙에 따라 여기에 둔다.

/** 메인 뉴스·후기 최신 개수 */
export const HOME_LATEST_COUNT = 4;
/** 뉴스·후기 목록 페이지당 개수, limit 기본값이자 최댓값 (2026-12-15) */
export const CMS_PAGE_SIZE = 8;
/** 뉴스 "NEW" 뱃지: createdAt부터 이 일수가 지나기 전 (2026-12-15) */
export const NEWS_NEW_BADGE_DAYS = 30;
