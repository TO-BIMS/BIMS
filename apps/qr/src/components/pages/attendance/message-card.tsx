import { buttonVariants, Icon } from '@repo/ui';

type MessageCardProps = {
  title: string;
  description?: string;
  /** 있으면 "홈으로" 버튼을 보인다 */
  homeUrl?: string;
};

/** QR을 보여 줄 수 없을 때의 안내 카드 (수강생 아님, 로그인할 곳이 없는 Preview) */
export const MessageCard = ({ title, description, homeUrl }: MessageCardProps) => (
  <section className="mx-auto flex w-full max-w-680 flex-col items-center rounded-lg border-1 border-border-default bg-bg-surface px-24 py-48 text-center">
    <span className="flex size-72 items-center justify-center rounded-full bg-bg-brand text-text-link">
      <Icon type="lock" className="size-30" />
    </span>
    <h1 className="mt-24 font-heading text-22 leading-[32px] font-bold break-keep text-text-primary md:text-24">
      {title}
    </h1>
    {description && (
      <p className="mt-8 max-w-300 text-15 leading-[24px] break-keep text-text-body">
        {description}
      </p>
    )}
    {homeUrl && (
      <a href={homeUrl} className={buttonVariants({ variant: 'outline', className: 'mt-24' })}>
        홈으로
      </a>
    )}
  </section>
);
