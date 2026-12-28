import { CardList } from './card-list';
import { ReasonCards } from './reason-cards';

const DOMAIN_GROUPS = [
  {
    name: '서비스',
    domains: [
      { title: 'bims.kr', text: '사용자 홈페이지' },
      { title: 'qr.bims.kr', text: 'QR 출결' },
      { title: 'admin.bims.kr', text: '관리자 시스템' },
      { title: 'about.bims.kr', text: '홍보 사이트 T/O' },
    ],
  },
  {
    name: '개발과 인프라',
    domains: [
      { title: 'dev.bims.kr', text: 'Staging' },
      { title: 'storybook.bims.kr', text: '공통 컴포넌트 카탈로그' },
      { title: 'cdn.bims.kr', text: '이미지 (개발용은 cdn-dev)' },
      { title: 'mail.bims.kr', text: '메일 발송' },
    ],
  },
];

const REASONS = [
  {
    title: '서브도메인으로 나눈 이유',
    points: [
      {
        title: '로그인은 필요한 곳만 공유',
        text: '사용자 홈페이지와 QR 출결은 회원 로그인을 함께 씁니다. 관리자 시스템은 로그인을 따로 두어 회원 로그인과 섞이지 않습니다.',
      },
      {
        title: '앱마다 따로 배포',
        text: '앱마다 주소와 배포가 나뉘어 있어, 바뀐 앱만 운영에 반영합니다.',
      },
    ],
  },
  {
    title: '이미지 주소를 따로 연결한 이유',
    points: [
      {
        title: '기본 주소의 한계',
        text: 'Cloudflare R2가 기본으로 주는 미리보기 주소(r2.dev)는 개발용입니다. 캐시를 쓸 수 없고 요청 수도 제한됩니다.',
      },
      {
        title: 'cdn.bims.kr로 캐시 적용',
        text: '도메인의 DNS를 Cloudflare로 옮기고 R2에 cdn.bims.kr을 연결했습니다. 한 번 불러온 이미지는 Cloudflare가 캐시에서 바로 보내 줍니다.',
      },
    ],
  },
];

/** 서브도메인 8개와 나눈 이유 */
export const Subdomains = () => (
  <div className="flex flex-col gap-24 md:gap-44">
    {DOMAIN_GROUPS.map((group) => (
      <div key={group.name} className="flex flex-col gap-14 md:gap-20">
        <p className="text-14 leading-[24px] font-bold text-text-primary md:text-16 md:leading-[28px]">
          {group.name}
        </p>
        <CardList columns={4} size="compact" items={group.domains} />
      </div>
    ))}
    <ReasonCards reasons={REASONS} />
  </div>
);
