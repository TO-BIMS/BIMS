const PERIODS = [
  {
    date: '12-08 ~ 12-10',
    title: '기획과 개발 환경',
    text: '콘텐츠 기획서와 개발 컨벤션, 저장소와 자동 배포, 데이터 모델과 예시 데이터',
  },
  {
    date: '12-11 ~ 12-15',
    title: '명세와 공통 기반',
    text: '기능 명세 확정, API 공통 규칙과 권한, 파일 업로드, 이메일',
  },
  {
    date: '12-16 ~ 12-18',
    title: 'API 개발',
    text: '콘텐츠 관리, 문의, 수강생, QR 출결, 보고서, 대시보드',
  },
  {
    date: '12-19 ~ 12-23',
    title: '사용자 홈페이지와 관리자 첫 화면',
    text: '공용 컴포넌트, 메인, 과정 상세, 수강신청, 마이페이지, 관리자 대시보드, 출결 현황, 캘린더',
  },
  {
    date: '12-24 ~ 12-26',
    title: '관리자 시스템',
    text: '과정과 기수, 신청과 선발, 수강 확정, 수강생 관리',
  },
  {
    date: '12-27',
    title: 'QR 출결, QA, 운영 배포',
    text: 'QR 출결 화면, 보고서와 감사 로그, 전체 화면 점검과 수정, 운영 사이트 공개',
  },
  {
    date: '12-28 ~ 12-30',
    title: '소개 사이트와 마무리',
    text: 'T/O 소개 사이트, 최종 점검',
  },
];

/** 개발 일정 */
export const Schedule = () => (
  <ol className="divide-y-1 divide-border-brand-subtle">
    {PERIODS.map((period) => (
      <li
        key={period.date}
        className="grid gap-2 py-18 text-14 leading-[24px] md:gap-6 md:py-26 md:text-16 md:leading-[28px] min-[1280px]:grid-cols-[190px_370px_1fr] min-[1280px]:items-center min-[1280px]:gap-0"
      >
        <p className="font-bold text-brand-periwinkle-500 md:text-18">{period.date}</p>
        <h4 className="font-ibm-plex text-17 leading-[26px] font-bold text-text-primary md:text-22 md:leading-[34px]">
          {period.title}
        </h4>
        <p className="text-text-secondary">{period.text}</p>
      </li>
    ))}
  </ol>
);
