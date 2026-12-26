'use client';

import { Button, Icon, TrackMark } from '@repo/ui';
import { useEffect, useRef } from 'react';

import { useQrScanner } from '@/hooks/attendance';
import type { QrMe } from '@/lib/schema/attendance';
import { formatKstTimeRange } from '@/lib/utils/date';

import { CameraUnavailable } from './camera-unavailable';

type ScanLayerProps = {
  cohort: QrMe['cohorts'][number];
  onRead: (payload: string) => void;
  onClose: () => void;
};

/** 전체 화면 카메라 레이어. 네이티브 dialog라 Esc 닫기와 초점 가두기는 브라우저가 한다 */
export const ScanLayer = ({ cohort, onRead, onClose }: ScanLayerProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { videoRef, isUnavailable, retry } = useQrScanner(onRead);
  const { cohortName, today } = cohort;

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="QR 스캔"
      onClose={onClose}
      className="h-dvh max-h-none w-full max-w-none overflow-hidden bg-bg-dark p-0 text-text-inverse"
    >
      <video ref={videoRef} muted playsInline className="absolute inset-0 size-full object-cover" />
      <div className="relative flex h-full flex-col">
        <div className="short-landscape:py-6 relative z-10 flex items-center justify-between px-16 py-20">
          <p className="text-17 leading-[24px] font-bold">QR 스캔</p>
          <Button variant="outline" onClick={() => dialogRef.current?.close()}>
            <Icon type="close" className="size-18" />
            닫기
          </Button>
        </div>
        {isUnavailable ? (
          <CameraUnavailable onRetry={retry} />
        ) : (
          <div className="short-landscape:break-keep short-landscape:grid short-landscape:grid-cols-[1fr_260px_1fr] short-landscape:items-center short-landscape:gap-16 short-landscape:px-16 flex flex-1 flex-col">
            <div className="short-landscape:contents flex flex-1 flex-col items-center justify-center gap-24">
              {/* 네모 밖은 어둡게 덮어 글자가 카메라 영상 위에서도 읽히게 한다 */}
              <div className="short-landscape:col-start-2 short-landscape:row-start-1 size-260 rounded-lg shadow-[0_0_0_200vmax_color-mix(in_srgb,var(--color-bg-dark)_80%,transparent)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/scan-frame.svg" alt="" className="size-full" />
              </div>
              <div className="short-landscape:row-start-1 short-landscape:px-0 relative px-16 text-center">
                <p className="text-18 leading-[26px] font-bold break-keep">
                  PC 화면의 QR을 네모 안에 맞춰 주세요
                </p>
                <p className="mt-8 text-14 leading-[20px] text-text-inverse-muted">
                  자동으로 인식합니다. 판정은 서버 시각 기준입니다.
                </p>
              </div>
            </div>
            <div className="short-landscape:m-0 short-landscape:w-auto short-landscape:flex-col short-landscape:items-start relative mx-16 mb-24 flex items-center gap-12 rounded-lg bg-bg-dark-card p-16 md:mx-auto md:w-400">
              <TrackMark code={cohortName.replace(/ .*/, '')} />
              <div className="min-w-0">
                <p className="text-14 leading-[20px] font-bold">
                  {cohortName}
                  {today && ` · 오늘 ${formatKstTimeRange(today.startAt, today.endAt)}`}
                </p>
                <p className="text-13 leading-[20px] text-text-inverse-muted">
                  첫 스캔은 입실, 두 번째 스캔은 퇴실
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
};
