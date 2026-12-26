// @vitest-environment node
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';

import { axiosInstance } from '@/api/core';

import { exportReport, previewReport } from './reports';

const request = {
  type: 'ROSTER',
  cohortId: '64b0000000000000000000c1',
  from: '2026-12-26',
  to: '2026-12-26',
  format: 'XLSX',
} as const;

const respond = (status: number, data: Blob, headers: Record<string, string> = {}) => {
  axiosInstance.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
    const response = { status, statusText: '', data, config, headers: new AxiosHeaders(headers) };
    if (status >= 400) throw new AxiosError('실패', 'ERR', config, undefined, response);
    return response;
  };
};

describe('보고서 파일 요청 (14번)', () => {
  it('파일 이름은 Content-Disposition에서 읽는다', async () => {
    const name = '수강생 명단_FE 16기_2026-12-26_2026-12-26.xlsx';
    const file = new Blob(['x']);
    respond(200, file, {
      'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
    });
    expect(await exportReport(request)).toEqual({ file, fileName: name });
  });

  it('Blob으로 온 오류에서 서버 문구를 읽는다', async () => {
    const error = { code: 'NOT_FOUND', message: '기수를 찾을 수 없습니다.' };
    respond(404, new Blob([JSON.stringify({ error })]));
    await expect(previewReport(request)).rejects.toMatchObject({ status: 404, ...error });
  });

  it('JSON이 아닌 Blob 오류는 공통 문구를 보여 준다', async () => {
    respond(504, new Blob(['<html>']));
    await expect(exportReport(request)).rejects.toMatchObject({ status: 504, code: 'INTERNAL' });
  });
});
