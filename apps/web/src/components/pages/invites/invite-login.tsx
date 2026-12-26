import { buttonVariants } from '@repo/ui';
import Link from 'next/link';

import { InviteCohortBox } from './invite-cohort-box';

type InviteLoginProps = { code: string; cohortName: string; cohortBadge: string };

/** WEB-15 로그인 전. 로그인·회원가입을 마치면 이 초대 링크로 돌아온다 */
export const InviteLogin = ({ code, cohortName, cohortBadge }: InviteLoginProps) => {
  const returnTo = encodeURIComponent(`/invite/${code}`);

  return (
    <div className="mx-auto max-w-610 rounded-[20px] border-1 border-border-default bg-bg-surface p-24 md:px-44 md:py-48">
      <h1 className="text-center font-ibm-plex text-24 leading-[34px] font-bold text-text-primary md:text-28 md:leading-[40px]">
        수강 확정
      </h1>
      <p className="mt-6 mb-22 text-center text-15 leading-[22px] break-keep text-text-secondary">
        로그인하거나 회원가입한 뒤 수강을 확정해 주세요.
      </p>
      <InviteCohortBox cohortName={cohortName} cohortBadge={cohortBadge} />
      <div className="mt-22 flex flex-col gap-10">
        <Link href={`/login?returnTo=${returnTo}`} className={buttonVariants({ size: 'xl' })}>
          로그인
        </Link>
        <Link
          href={`/signup?returnTo=${returnTo}`}
          className={buttonVariants({ variant: 'secondary', size: 'xl' })}
        >
          회원가입
        </Link>
      </div>
    </div>
  );
};
