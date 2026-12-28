import { PageContainer } from '@repo/ui';

import { PILL_CLASS } from '@/components/ui';
import { CONTACT_EMAIL } from '@/lib/constants';

// docs/planning/about-texts.md 2절 원문
const FAQS = [
  {
    question: 'T/O Camp는 실제 부트캠프인가요?',
    answer:
      '아니요. T/O Camp는 BIMS를 보여 주려고 만든 가상 부트캠프입니다. 수강신청, 합격, 출결은 모두 체험용이며 실제 교육·채용과 관계가 없습니다.',
  },
  {
    question: '데모에서 무엇을 해 볼 수 있나요?',
    answer:
      '사용자 홈페이지에서 수강신청을 하고, 관리자 시스템에서 승인한 뒤, 합격 메일의 초대 링크에서 수강을 확정하고, QR로 출석하는 흐름 전체를 해 볼 수 있습니다. 관리자 시스템에서는 배너·뉴스 관리(CMS), 수강생·출결 관리, 보고서 출력도 해 볼 수 있습니다.',
  },
  {
    question: '데모 계정은 어디에 있나요?',
    answer:
      '회원 계정과 관리자 계정의 로그인 정보는 이력서와 포트폴리오에 안내되어 있습니다. 여러 사람이 같이 쓰는 계정이라 비밀번호 변경과 탈퇴는 막혀 있습니다.',
  },
  {
    question: '제가 입력한 데이터는 어떻게 되나요?',
    answer:
      '모든 데이터는 24시간마다 처음 예시 데이터로 초기화되어 삭제됩니다. 실제 개인정보나 중요한 정보는 입력하지 마세요.',
  },
  {
    question: '메일이 실제로 오나요?',
    answer:
      '네. 수강신청 완료, 합격(초대 링크), 불합격, 합격 취소, 문의 답변 메일이 입력한 주소로 실제 발송됩니다. 하루 발송 한도가 있어서 한도를 넘으면 메일이 가지 않을 수 있습니다.',
  },
  {
    question: '실제로 도입할 수 있나요?',
    answer:
      'BIMS는 템플릿에 고객사 맞춤 디자인·기능을 더해 만드는 방식으로 기획했습니다. 지금은 팀 프로젝트 데모라 실제 판매나 도입 상담은 하지 않습니다.',
  },
];

export const FaqSection = () => (
  <PageContainer
    width={1600}
    bgClassName="bg-bg-surface px-20 pb-80 md:pt-150 md:pb-160"
    className="grid gap-28 break-keep md:gap-x-0 md:gap-y-40 min-[1280px]:grid-cols-[360px_minmax(0,1fr)] min-[1280px]:grid-rows-[auto_1fr] min-[1280px]:gap-y-20 min-[1600px]:grid-cols-[480px_minmax(0,1fr)]"
  >
    <h2 className="font-ibm-plex text-30 leading-[40px] font-bold text-text-primary md:text-60 md:leading-[78px]">
      FAQ와 문의
    </h2>
    <dl className="divide-y-1 divide-border-brand-subtle min-[1280px]:col-start-2 min-[1280px]:row-span-2 min-[1280px]:row-start-1">
      {FAQS.map((faq) => (
        <div key={faq.question} className="flex flex-col gap-8 py-28 first:pt-0 last:pb-0 md:py-36">
          <dt className="text-16 leading-[26px] font-bold text-text-primary md:text-20 md:leading-[30px]">
            Q. {faq.question}
          </dt>
          <dd className="text-14 leading-[24px] text-text-secondary md:text-16 md:leading-[28px]">
            A. {faq.answer}
          </dd>
        </div>
      ))}
    </dl>
    <a
      href={`mailto:${CONTACT_EMAIL}`}
      className={`${PILL_CLASS.light} justify-self-start min-[1280px]:self-start`}
    >
      문의: {CONTACT_EMAIL}
    </a>
  </PageContainer>
);
