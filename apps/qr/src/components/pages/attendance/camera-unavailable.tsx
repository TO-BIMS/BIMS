import { Button, Icon } from '@repo/ui';

/** 카메라 거부와 카메라 없음을 함께 안내한다(qr-scanner가 둘을 구분해 주지 않는다) */
export const CameraUnavailable = ({ onRetry }: { onRetry: () => void }) => (
  <div className="flex min-h-0 flex-1 overflow-y-auto px-28 py-24">
    <div className="m-auto flex w-full max-w-400 flex-col items-center text-center">
      <span className="flex size-76 items-center justify-center rounded-full bg-bg-dark-card">
        <Icon type="alert-circle" className="size-34" />
      </span>
      <div role="alert" className="mt-16">
        <p className="text-20 leading-[28px] font-bold">카메라를 사용할 수 없습니다</p>
        <p className="mt-12 text-15 leading-[24px] break-keep text-text-inverse-muted">
          브라우저 설정에서 이 사이트의 카메라 접근을 허용한 뒤 다시 시도해 주세요.
        </p>
      </div>
      <div className="mt-24 w-full rounded-md bg-bg-dark-card p-16 text-left text-13 leading-[22px]">
        <p className="font-bold">허용 방법</p>
        <p className="break-keep text-text-inverse-muted">
          주소창의 자물쇠 아이콘 → 사이트 설정 → 카메라 → 허용
        </p>
      </div>
      <Button size="xl" className="mt-20 w-full" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  </div>
);
