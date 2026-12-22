import { cn } from '@repo/ui';

type ProfileImageProps = {
  nickname: string;
  image: string | null;
  /** 원 크기와 글자 크기 (예: 'size-30 text-13') */
  className: string;
};

/** 회원 프로필 원. 이미지가 없으면 닉네임 첫 글자. 옆에 닉네임이 있어 읽기 도구에서는 건너뛴다 */
export const ProfileImage = ({ nickname, image, className }: ProfileImageProps) =>
  image ? (
    // next/image는 R2 주소를 remotePatterns에 등록해야 해서(앱 설정) 일반 img로 그린다
    // eslint-disable-next-line @next/next/no-img-element
    <img src={image} alt="" className={cn('rounded-full object-cover', className)} />
  ) : (
    <span
      aria-hidden="true"
      className={cn(
        'flex items-center justify-center rounded-full bg-track-fe font-bold text-text-primary',
        className,
      )}
    >
      {nickname.slice(0, 1)}
    </span>
  );
