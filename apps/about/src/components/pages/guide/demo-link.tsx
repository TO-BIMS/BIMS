'use client';

import { ANALYTICS_EVENTS, trackEvent } from '@/lib/analytics';

type DemoLinkProps = { href: string; title: string; tracksApply?: boolean };

/** 데모 앱을 새 탭으로 여는 링크. web 링크만 apply_click을 보낸다 */
export const DemoLink = ({ href, title, tracksApply }: DemoLinkProps) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    aria-label={`${title} 데모 열기 (새 탭)`}
    onClick={tracksApply ? () => trackEvent(ANALYTICS_EVENTS.APPLY_CLICK) : undefined}
    className="inline-flex h-40 shrink-0 items-center self-start rounded-full bg-action-dark px-16 text-14 leading-[18px] font-bold text-text-inverse hover:opacity-90 md:h-52 md:self-center md:px-24 md:text-16"
  >
    데모 열기 ↗
  </a>
);
