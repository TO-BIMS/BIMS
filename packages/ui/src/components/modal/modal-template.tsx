'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';

import { cn } from '../../lib/cn';

export type ModalTemplateProps = {
  /** 제목. 옆에 뱃지를 함께 넣을 수 있다 */
  title: ReactNode;
  description?: string;
  /** 제목 아래 본문(입력칸 등). 없으면 제목·버튼만 보인다 */
  children?: ReactNode;
  /** 아래 오른쪽 버튼 줄 */
  actions: ReactNode;
  /** 너비를 바꿀 때 쓴다(예: 'w-624'). 기본 480이고 화면이 좁으면 줄어든다 */
  className?: string;
  /** 저장·삭제 요청 중이면 true. Esc와 바깥 클릭으로 닫히지 않게 한다 */
  isPending?: boolean;
};

/** 모달 카드 모양(제목·안내문·본문·버튼 줄). useModal의 내용으로 쓴다 */
export const ModalTemplate = ({
  title,
  description,
  children,
  actions,
  className,
  isPending = false,
}: ModalTemplateProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const hasDescription = Boolean(description);

  // 스크린리더가 창 이름을 읽도록, useModal이 그린 바깥 dialog에 제목·안내문을 연결한다
  useEffect(() => {
    const dialog = cardRef.current?.closest('dialog');
    if (!dialog) return;
    dialog.setAttribute('aria-labelledby', titleId);
    if (hasDescription) dialog.setAttribute('aria-describedby', descriptionId);
    return () => {
      dialog.removeAttribute('aria-labelledby');
      dialog.removeAttribute('aria-describedby');
    };
  }, [titleId, descriptionId, hasDescription]);

  // 크롬은 cancel 이벤트를 막아도 Esc를 두 번 누르면 닫으므로, 브라우저가 닫지 않게 하는 closedby를 쓴다.
  // 바깥 클릭과 closedby가 없는 브라우저의 Esc는 ModalDialog가 이 값을 보고 막는다
  useEffect(() => {
    const dialog = cardRef.current?.closest('dialog');
    if (!dialog || !isPending) return;
    dialog.setAttribute('closedby', 'none');
    return () => dialog.removeAttribute('closedby');
  }, [isPending]);

  return (
    <div
      ref={cardRef}
      className={cn(
        'flex max-h-[calc(100dvh-40px)] w-480 max-w-full flex-col gap-20 overflow-y-auto rounded-xl bg-bg-surface p-32 shadow-xl',
        className,
      )}
    >
      <div>
        <h2
          id={titleId}
          className="flex flex-wrap items-center gap-8 text-22 leading-[32px] font-bold text-text-primary"
        >
          {title}
        </h2>
        {description && (
          <p id={descriptionId} className="mt-16 text-15 leading-[22px] text-text-body">
            {description}
          </p>
        )}
      </div>
      {children}
      <div className="flex justify-end gap-8">{actions}</div>
    </div>
  );
};
