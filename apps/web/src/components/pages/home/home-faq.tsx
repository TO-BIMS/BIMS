const FAQS = [
  {
    question: '비전공자도 지원할 수 있나요?',
    answer:
      '네. 과정마다 기초부터 시작해요. 과정별 준비 사항은 각 과정 페이지의 FAQ에서 확인해 주세요.',
  },
  {
    question: '지원 자격과 선발 기준이 궁금해요',
    answer: '따로 정한 지원 자격은 없어요. 신청서를 검토한 뒤 합격 여부를 이메일로 알려 드려요.',
  },
  {
    question: '회원가입 없이 신청할 수 있나요?',
    answer: '네. 로그인 없이 누구나 같은 신청 폼으로 신청할 수 있어요.',
  },
  {
    question: '합격 여부는 어떻게 알 수 있나요?',
    answer: '신청할 때 입력한 이메일로 합격·불합격 결과를 안내해 드려요.',
  },
  {
    question: '수강료와 지원금이 궁금해요',
    answer: 'T/O Camp는 팀 프로젝트로 만든 데모 부트캠프라 실제 수강료와 지원금은 없어요.',
  },
];

/** WEB-01 FAQ. 문구는 2026-12-20 PM 결정 */
export const HomeFaq = () => (
  <section className="rounded-lg border-1 border-border-default bg-bg-surface p-20 md:px-32 md:py-34">
    <p className="text-14 leading-[20px] font-bold text-text-link">FAQ</p>
    <h2 className="mt-4 text-22 leading-[32px] font-bold text-text-primary">수강조건 안내</h2>
    <div className="mt-16">
      {FAQS.map((faq) => (
        // 닫힐 때도 움직이도록 내용 영역(::details-content)의 줄 높이를 0fr ↔ 1fr로 바꾼다
        <details
          key={faq.question}
          className="border-b-1 border-border-divider py-16 details-content:grid details-content:grid-rows-[0fr] details-content:transition-[grid-template-rows,content-visibility] details-content:transition-discrete details-content:duration-400 details-content:ease-[ease-in-out] open:details-content:grid-rows-[1fr] motion-reduce:details-content:transition-none"
        >
          <summary className="flex cursor-pointer items-center gap-16 text-16 leading-[24px] font-bold text-text-primary">
            <span className="text-17 text-action-primary">Q</span>
            {faq.question}
          </summary>
          <div className="overflow-hidden">
            <p className="mt-16 text-15 leading-[22px] text-text-body">{faq.answer}</p>
          </div>
        </details>
      ))}
    </div>
  </section>
);
