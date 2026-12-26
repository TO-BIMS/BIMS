import type { MetadataRoute } from 'next';

/** 관리자는 모든 크롤러의 수집을 막는다 (2026-12-27 PM 결정) */
const robots = (): MetadataRoute.Robots => ({ rules: { userAgent: '*', disallow: '/' } });

export default robots;
