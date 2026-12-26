import { Icon, type IconProps } from '@repo/ui';

import { HomeSectionTitle } from './home-section-title';

// 숫자는 데모용 가상 값이라 라벨에 "(가상)"을 붙인다 (2026-12-20 PM 결정)
const STATS = [
  { label: '누적 수강생(가상)', value: '15,000', unit: '+' },
  { label: '수료율(가상)', value: '86', unit: '%' },
  { label: '취업률(가상)', value: '78', unit: '%' },
];

const FEATURES: { icon: IconProps['type']; title: string; text: string }[] = [
  { icon: 'zap', title: '바로 신청', text: '홈과 상세 어디서든 신청 폼으로 바로 이동합니다.' },
  { icon: 'qr-code', title: 'QR 출결', text: '휴대폰으로 화면의 QR을 찍어 입실·퇴실합니다.' },
  {
    icon: 'message-square',
    title: '수강생 커뮤니티',
    text: '기수 뱃지로 수강생과 이야기를 나눕니다.',
  },
  { icon: 'lock', title: '회원가입 없이 신청', text: '로그인 없이 누구나 같은 신청 폼을 씁니다.' },
  { icon: 'mail', title: '이메일 합격 안내', text: '신청할 때 적은 이메일로 결과를 알려드립니다.' },
  { icon: 'star', title: '선배 기수 후기', text: '수강생 인터뷰로 과정을 미리 살펴봅니다.' },
];

const JOURNEY = [
  { title: '과정 확인', text: '홈에서 모집 중인 과정 비교' },
  { title: '수강 신청', text: '신청 폼 하나로 바로 접수' },
  { title: '합격 안내', text: '입력한 이메일로 결과 확인' },
  { title: '수업 · 출결', text: 'QR로 입실·퇴실 체크' },
  { title: '수료', text: '기수 커뮤니티와 후기 공유' },
];

/** WEB-01 ABOUT. 문구는 시안 그대로 */
export const HomeAbout = () => (
  <section className="rounded-lg border-1 border-border-default bg-bg-surface p-20 md:p-40">
    <HomeSectionTitle eyebrow="ABOUT" title="신청부터 수료까지, 한 곳에서" />
    <p className="mt-8 text-19 leading-[30px] text-text-body">
      T/O Camp는 과정 확인, 수강신청, 합격 안내, 출결까지 한 사이트 안에서 이어지는 부트캠프입니다.
    </p>

    <dl className="mt-40 grid grid-cols-1 gap-24 rounded-lg border-1 border-border-brand-subtle bg-bg-brand-subtle px-20 py-40 md:grid-cols-3">
      {STATS.map((stat) => (
        <div key={stat.label} className="flex flex-col items-center">
          <dt className="text-20 leading-[30px] font-bold text-text-body">{stat.label}</dt>
          <dd className="font-bold text-action-primary">
            <span className="text-35 leading-[52px] md:text-64 md:leading-[96px]">
              {stat.value}
            </span>
            <span className="text-28 md:text-38">{stat.unit}</span>
          </dd>
        </div>
      ))}
    </dl>

    <h3 className="mt-40 text-15 leading-[22px] font-bold text-text-link">T/O Camp에서는</h3>
    <ul className="mt-16 grid grid-cols-1 gap-20 md:grid-cols-3">
      {FEATURES.map((feature) => (
        <li
          key={feature.title}
          className="rounded-lg border-1 border-border-brand-subtle bg-bg-brand-subtle px-20 py-22"
        >
          <p className="flex items-center gap-8 text-16 leading-[24px] font-bold text-text-primary">
            <Icon type={feature.icon} className="size-16 text-action-primary" />
            {feature.title}
          </p>
          <p className="mt-6 text-14 leading-[20px] text-text-secondary">{feature.text}</p>
        </li>
      ))}
    </ul>

    <h3 className="mt-40 text-15 leading-[22px] font-bold text-text-link">수강 여정</h3>
    <ol className="mt-16 grid grid-cols-1 gap-20 rounded-lg border-1 border-border-brand-subtle bg-bg-brand-subtle p-24 md:grid-cols-5 md:px-28">
      {JOURNEY.map((step, index) => (
        <li key={step.title} className="flex gap-10">
          <span className="flex size-24 shrink-0 items-center justify-center rounded-full bg-action-primary text-14 font-bold text-text-inverse">
            {index + 1}
          </span>
          <div>
            <p className="text-16 leading-[24px] font-bold text-text-primary">{step.title}</p>
            <p className="text-13 leading-[18px] text-text-secondary">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);
