import { Icon } from '@repo/ui';

import { SectionTitle } from './section-title';

export type Faq = { question: string; answer: string };

// 세 템플릿 모두 과정별 FAQ 뒤에 붙인다 (course-template-texts.md 4장)
const COMMON_FAQS: Faq[] = [
  {
    question: '수업은 어떻게 진행되나요?',
    answer:
      '수업 시간에 맞춰 진행하며, 출결은 강의실의 QR 코드를 스캔해 기록합니다. 수업 요일과 시간은 위 교육 정보 요약에서 확인할 수 있습니다.',
  },
  {
    question: '선발은 어떻게 하나요?',
    answer:
      '신청서를 검토한 뒤 합격 여부를 이메일로 알려 드립니다. 합격 메일의 초대 링크로 계정을 연동하면 수강이 시작됩니다.',
  },
  {
    question: '모집 기간이 지나면 신청할 수 없나요?',
    answer:
      '네. 모집 기간에만 신청할 수 있습니다. 다음 기수 소식은 메인 화면과 뉴스에서 확인해 주세요.',
  },
  {
    question: '더 궁금한 점은 어디에 물어보나요?',
    answer: '메인 화면 아래의 문의하기에서 남겨 주세요.',
  },
];

export const TemplateFaq = ({ faqs }: { faqs: Faq[] }) => (
  <section>
    <SectionTitle eyebrow="FAQ" title="자주 묻는 질문" />
    <div className="mt-14 rounded-lg border-1 border-border-default bg-bg-surface px-18 py-8 md:px-28">
      {[...faqs, ...COMMON_FAQS].map((faq) => (
        <details
          key={faq.question}
          className="group border-border-default py-20 not-first:border-t-1"
        >
          <summary className="flex cursor-pointer items-center gap-12 text-16 leading-[24px] font-bold break-keep text-text-primary">
            <span aria-hidden className="text-17 text-text-link">
              Q
            </span>
            {faq.question}
            <Icon
              type="plus"
              className="ml-auto size-18 shrink-0 text-text-link transition-transform group-open:rotate-45"
            />
          </summary>
          <p className="mt-12 text-15 leading-[24px] break-keep text-text-body">{faq.answer}</p>
        </details>
      ))}
    </div>
  </section>
);
