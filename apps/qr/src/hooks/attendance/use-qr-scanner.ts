import type QrScanner from 'qr-scanner';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

/** 카메라로 QR을 읽는다. onRead는 한 번만 부르고, 컴포넌트가 사라지면 카메라를 끈다 */
export const useQrScanner = (onRead: (payload: string) => void) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  // 두 번 읽히면 입실 직후 조퇴로 기록된다
  const hasReadRef = useRef(false);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const handleDecode = useEffectEvent((scanner: QrScanner, payload: string) => {
    if (hasReadRef.current) return;
    hasReadRef.current = true;
    scanner.stop();
    onRead(payload);
  });

  useEffect(() => {
    let isActive = true;
    let scanner: QrScanner | undefined;

    const start = async () => {
      try {
        const { default: Scanner } = await import('qr-scanner');
        if (!isActive || !videoRef.current) return;
        const created = new Scanner(videoRef.current, ({ data }) => handleDecode(created, data), {
          returnDetailedScanResult: true,
          // QR이 없는 화면마다 불려서 기본값(console 출력)을 끈다
          onDecodeError: () => {},
        });
        scanner = created;
        await created.start();
      } catch {
        if (isActive) setIsUnavailable(true);
      }
    };
    void start();

    return () => {
      isActive = false;
      scanner?.destroy();
    };
  }, [attempt]);

  const retry = () => {
    setIsUnavailable(false);
    setAttempt((count) => count + 1);
  };

  return { videoRef, isUnavailable, retry };
};
