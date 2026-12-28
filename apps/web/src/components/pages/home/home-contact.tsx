import { buttonVariants, Icon } from '@repo/ui';
import Link from 'next/link';

const contactBoxClass =
  'flex h-53 items-center gap-12 rounded-lg border-1 border-border-dark px-20 text-15 font-bold text-text-inverse';

/** WEB-01 CONTACT. 전화번호는 가상이라 글자만, 이메일은 mailto (2026-12-20 PM 결정) */
export const HomeContact = () => (
  <section className="bg-bg-sidebar">
    <div className="px-16 py-30 md:px-20 md:py-66">
      <div className="mx-auto flex max-w-568 flex-col gap-24 md:max-w-1200 md:flex-row md:flex-wrap md:items-center md:justify-between">
        <div>
          <p className="text-14 leading-[20px] font-bold text-action-secondary">CONTACT</p>
          <h2 className="mt-8 text-22 leading-[32px] font-bold text-text-inverse md:text-30 md:leading-[44px]">
            궁금한 점이 있으신가요?
          </h2>
          <p className="mt-8 text-15 leading-[22px] text-text-inverse-muted">
            공개 질문은 커뮤니티에, 비공개 1:1 문의는 문의 폼에 남겨 주세요.
          </p>
        </div>
        <div className="flex flex-col items-start gap-12 md:flex-row md:items-center">
          <p className={contactBoxClass}>
            <Icon type="phone" className="size-16 text-action-secondary" />
            02-0000-0000 (가상)
          </p>
          <a href="mailto:john_lee0607@naver.com" className={contactBoxClass}>
            <Icon type="mail" className="size-16 text-action-secondary" />
            john_lee0607@naver.com
          </a>
          <Link href="/contact" className={buttonVariants({ size: 'xl' })}>
            1:1 문의하기
          </Link>
        </div>
      </div>
    </div>
  </section>
);
