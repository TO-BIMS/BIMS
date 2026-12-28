import Image from 'next/image';

import { Card } from '@/components/ui';

import { CardList } from './card-list';

const VIEWPOINTS = [
  {
    title: '수강생 관점',
    texts: [
      '수강을 확정하면 뱃지가 자동으로 붙어, 수강생임을 따로 증명하지 않아도 됩니다.',
      '수료한 뒤에도 뱃지가 남고, 여러 과정에 참여했으면 모두 표시됩니다.',
    ],
  },
  {
    title: '관리자 관점',
    texts: [
      '뱃지를 직접 관리하지 않습니다. 수강 확정으로 붙고, 하차 처리하면 사라집니다.',
      '회원 목록과 게시판 관리의 댓글에서 어느 기수의 수강생인지 바로 확인합니다.',
    ],
  },
];

const DECISIONS = [
  {
    title: '관리자 페이지 접근 제한',
    text: '허용 IP 목록이나 영구 차단 대신, 3회 연속 실패하면 15분간 막습니다.',
  },
  {
    title: '수강생이 입력한 개인정보의 신뢰성',
    text: '전화번호와 성별은 수강생이 수강 확정 때 한 번만 입력하고, 이후에는 바꿀 수 없습니다.',
  },
  {
    title: '데모 부트캠프 이름',
    text: '제품 이름 BIMS와 데모 부트캠프 이름 T/O Camp를 분리했습니다.',
  },
  {
    title: 'QR 출결의 실무 재현 범위',
    text: '시간 제한 대신 QR을 상시 표시하고, 스캔 순서와 서버 시간으로 판정합니다.',
  },
  {
    title: '관리자 페이지 검색 노출',
    text: 'noindex와 robots.txt로 검색에 노출하지 않습니다.',
  },
  {
    title: '커뮤니티 게시글 메타 정보',
    text: '24시간마다 초기화되는 게시글은 고정 제목만 쓰고 검색에서 뺍니다.',
  },
];

const IMAGE_ALT = '커뮤니티 댓글 2개. 닉네임 옆에 FE 16 뱃지가 붙어 있습니다.';

/** 주요 의사결정. 계정 연결은 크게, 나머지 6개는 카드로 보여 준다 */
export const KeyDecisions = () => (
  <div className="flex flex-col gap-24 md:gap-44">
    <Card tone="soft" className="flex flex-col gap-20 py-28 md:gap-36 md:p-56">
      <div className="flex flex-col gap-10 md:gap-16">
        <h4 className="font-ibm-plex text-20 leading-[30px] font-bold md:text-34 md:leading-[48px]">
          커뮤니티 회원과 수강생을 잇는 계정 연결
        </h4>
        <p>
          커뮤니티는 누구나 회원으로 가입해 이용할 수 있습니다. 합격한 사람이 로그인해 수강을
          확정하면, 회원 계정이 수강생 정보와 연결되고 글과 댓글의 닉네임 옆에 과정과 기수의 뱃지가
          붙습니다.
        </p>
      </div>
      <div className="grid gap-20 min-[1280px]:grid-cols-[500fr_572fr] min-[1280px]:gap-56">
        <div className="flex flex-col gap-20 md:gap-28">
          {VIEWPOINTS.map((viewpoint) => (
            <div key={viewpoint.title} className="flex flex-col gap-6 md:gap-8">
              <h5 className="text-16 leading-[26px] font-bold md:text-18 md:leading-[28px]">
                {viewpoint.title}
              </h5>
              {viewpoint.texts.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          ))}
        </div>
        <Card className="self-start p-12 md:rounded-[20px] md:p-40">
          <Image
            src="/assets/project/comment-badge-pc.webp"
            alt={IMAGE_ALT}
            width={1986}
            height={636}
            sizes="(min-width: 1280px) 490px, 100vw"
            className="hidden h-auto w-full md:block"
          />
          <Image
            src="/assets/project/comment-badge-mo.webp"
            alt={IMAGE_ALT}
            width={924}
            height={910}
            sizes="(min-width: 568px) 502px, 100vw"
            className="h-auto w-full md:hidden"
          />
        </Card>
      </div>
      <p>
        다른 출결 앱을 쓰는 부트캠프에 도입할 때는, 뱃지를 원하는 수강생만 계정을 연결하도록 바꿀
        계획입니다.
      </p>
    </Card>
    <CardList columns={3} items={DECISIONS} />
  </div>
);
