'use client';

import { cn } from '@repo/ui';
import { useState } from 'react';

import { Screenshot, type Shot } from '@/components/ui';

type Screen = { shot: Shot; mobileShot: Shot };

const TABS: { label: string; admin: Screen; homepage: Screen }[] = [
  {
    label: '기수 등록',
    admin: {
      shot: { screen: 'admin-cohort', crop: [0, 0, 1200, 900] },
      mobileShot: { screen: 'admin-cohort', crop: [262, 96, 600, 480] },
    },
    homepage: {
      shot: { screen: 'web-cohort', crop: [0, 0, 1200, 900] },
      mobileShot: { screen: 'web-cohort-mobile', crop: [28, 64, 560, 448] },
    },
  },
  {
    label: '신청 승인',
    admin: {
      shot: { screen: 'admin-application', crop: [0, 0, 1200, 900] },
      mobileShot: { screen: 'admin-application', crop: [272, 96, 904, 723] },
    },
    homepage: {
      shot: { screen: 'web-invite', crop: [0, 0, 1200, 900] },
      mobileShot: { screen: 'web-invite-mobile', crop: [0, 0, 390, 312] },
    },
  },
];

const WINDOWS = [
  { key: 'admin', label: '관리자가 하는 일' },
  { key: 'homepage', label: '방문자와 지원자가 보는 화면' },
] as const;

/** 버튼으로 창 2개 안의 화면을 바꾼다. 저절로 넘어가지 않는다 */
export const ScreenSwitch = () => {
  const [activeLabel, setActiveLabel] = useState('기수 등록');

  return (
    <div className="flex flex-col items-center gap-28 md:gap-48">
      <div
        role="group"
        aria-label="보여 줄 화면"
        className="flex w-full gap-4 rounded-full bg-bg-surface p-6 md:w-auto"
      >
        {TABS.map((tab) => (
          <button
            key={tab.label}
            type="button"
            aria-pressed={activeLabel === tab.label}
            onClick={() => setActiveLabel(tab.label)}
            className="h-48 flex-1 rounded-full px-8 text-14 leading-[22px] font-bold text-text-secondary hover:text-text-primary aria-pressed:bg-action-primary aria-pressed:text-text-inverse md:h-50 md:px-34 md:text-16 md:leading-[24px]"
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="grid w-full gap-20 md:grid-cols-2 md:gap-0">
        {WINDOWS.map((window, index) => (
          <div key={window.key} className="flex flex-col gap-10 md:gap-18">
            <h4 className="px-6 text-14 leading-[24px] font-bold text-text-primary md:text-17 md:leading-[26px]">
              {window.label}
            </h4>
            <div
              className={cn(
                'overflow-hidden rounded-[20px] border-1 border-border-brand-subtle bg-bg-surface shadow-[0_4px_16px_rgb(0_0_41/0.08)] md:rounded-[28px]',
                index === 0
                  ? 'md:rounded-r-none md:border-r-3 md:border-r-border-brand'
                  : 'md:rounded-l-none md:border-l-3 md:border-l-border-brand',
              )}
            >
              {TABS.map((tab) => (
                <div key={tab.label} hidden={activeLabel !== tab.label}>
                  <Screenshot {...tab[window.key]} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
