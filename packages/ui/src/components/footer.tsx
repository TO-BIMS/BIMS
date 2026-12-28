export type FooterProps = {
  /**
   * web 주소. qr처럼 다른 앱에서 쓸 때 넘긴다(약관 페이지는 web에만 있음, 16번).
   * 없으면 같은 앱의 상대 경로로 링크한다.
   */
  webBaseUrl?: string;
};

/** web·qr 공통 푸터 (WEB-00, QR-01) */
export const Footer = ({ webBaseUrl = '' }: FooterProps) => (
  <footer className="border-t-1 border-border-default bg-bg-surface px-16 md:px-20">
    <div className="mx-auto flex w-full max-w-1200 flex-col gap-16 py-24 md:py-28">
      <div className="flex flex-col gap-16 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-6">
          <p className="text-16 leading-[24px] font-bold text-text-primary">T/O Camp</p>
          <p className="text-13 leading-[20px] text-text-secondary md:text-14">
            T/O Camp는 팀 프로젝트용 데모 부트캠프입니다. 실제 배포는 고객사와 협업한 맞춤
            디자인으로 제작합니다.
          </p>
        </div>
        <div className="flex shrink-0 gap-20 text-13 leading-[20px] md:text-14">
          <a href={`${webBaseUrl}/terms`} className="text-text-secondary hover:underline">
            이용약관
          </a>
          {/* 16번: "개인정보처리방침"은 굵게 */}
          <a href={`${webBaseUrl}/privacy`} className="font-bold text-text-primary hover:underline">
            개인정보처리방침
          </a>
        </div>
      </div>
      {/* SPEC: WEB-00 저작권 문구는 소개 사이트 푸터와 같게 (2026-12-28 PM 결정) */}
      <small className="text-12 leading-[18px] text-text-secondary">
        © 2027 T/O BIMS (bims.kr). All rights reserved.
      </small>
    </div>
  </footer>
);
