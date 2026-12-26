import { axiosInstance } from '@/api/core';
import type { QrMe, ScanResponse } from '@/lib/schema/attendance';

/** GET /api/qr/me (08번) */
export const getQrMe = async (): Promise<QrMe> => {
  const response = await axiosInstance.get<{ data: QrMe }>('/qr/me');
  return response.data.data;
};

/** POST /api/qr/scan (08번). payload는 읽은 QR 문자열 그대로 */
export const scanQr = async (payload: string): Promise<ScanResponse> => {
  const response = await axiosInstance.post<{ data: ScanResponse }>('/qr/scan', { payload });
  return response.data.data;
};
