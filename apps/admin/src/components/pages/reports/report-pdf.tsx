import { useEffect, useRef } from 'react';

/** 받은 PDF를 그대로 보여 준다. 여기서 저장하면 기록이 남지 않아 도구 막대는 숨긴다 (ADM-20) */
export const ReportPdf = ({ file, title }: { file: Blob; title: string }) => {
  const frameRef = useRef<HTMLIFrameElement>(null);

  // 임시 주소는 파일이 바뀌거나 화면을 떠날 때 해제한다
  useEffect(() => {
    const url = URL.createObjectURL(file);
    frameRef.current!.src = `${url}#toolbar=0`;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <iframe
      ref={frameRef}
      title={title}
      className="h-900 w-full rounded-lg border-1 border-border-default bg-bg-surface"
    />
  );
};
