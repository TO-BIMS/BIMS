# 14. 보고서 출력

> 출처: 콘텐츠 기획서 6.8 · 개발 가이드 부록 B(서버리스 제한 확인). 데이터: `attendances`, `students`, `report_exports`.

## 범위

- 1차: 4종 보고서를 PDF·Word·Excel로 내보내기, 내보내기 기록
- 2차: 특이사항·상담 메모 요약 보고서
- 정부 공식 서식은 미확인 → 자체 서식. 서식(레이아웃)만 바꿔 끼울 수 있게 **데이터 생성과 렌더링을 분리**한다.

## 구조

```
buildReportData(type, { cohortId, from, to }, now) → ReportData   // 순수 데이터, 테스트 대상
render(ReportData, format) → Buffer                                 // PDF | DOCX | XLSX
```

## 공통 레이아웃

머리글(보고서명, 기관명 "T/O Camp", 과정·기수, 보고 기간, 작성일, 작성자) → 결재란(작성/검토/승인 빈칸) → 1. 요약(핵심 지표 3~5개) → 2. 상세 표 → 3. 특이사항(내보내기 전 관리자가 입력하는 자유 텍스트) → 바닥글(페이지 번호, 생성 일시 KST, "BIMS에서 자동 생성").

## 보고서 4종

| type | 상세 | 기본 형식 |
| --- | --- | --- |
| `MONTHLY_ATTENDANCE` | 수강생 × 날짜 표. 기호: 출석 ○, 지각 △, 조퇴 ▽, 결석 ×, 공결 ◎, 미확인 ? + 개인별 합계 | PDF(A4 가로), XLSX |
| `ATTENDANCE_RATE` | 수강생별 수업일수, 출석·지각·조퇴·결석·공결 일수, 출석률, 기준 미달 표시 | PDF, XLSX |
| `DROPOUTS` | 정원, 등록 인원, 하차 인원, 하차율(개강 전 취소 제외), 사유별 집계, 하차자 목록(일자, 구분, 사유). 개강 전 취소는 별도 표 | PDF, DOCX |
| `ROSTER` | 이름, 이메일, 전화번호(마스킹 옵션 `010-****-1234`), 성별, 상태, 인증 여부 | XLSX |

- 대상 수강생: DROP 제외(하차 보고서는 DROP만).
- 수업일수: 기간 내 `CLASS` 일정 중 휴강 제외 수.
- 출석률 계산식: **TBD** (지각·조퇴를 출석으로 볼지, 몇 회를 결석 1회로 환산할지). 상수·설정으로 분리.

## API (admin)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| POST | `/api/reports` | admin+ | `{ type, cohortId, from, to, format, note?, maskPhone? }` → 파일 스트림(`Content-Disposition`), `report_exports` 기록 |
| GET | `/api/reports/exports` | admin+ | 내보내기 기록 |

## 주의

- PDF에 **한글 폰트를 임베드**해야 한다(기본 폰트는 한글이 깨짐).
- Vercel 함수 실행 시간·메모리 제한 안에서 생성되는지 실제 기수 크기(수십 명 × 한 달)로 확인. 느리면 XLSX 우선 제공 또는 기간 분할.
- 라이브러리 선정 TBD (예: XLSX `exceljs`, DOCX `docx`, PDF `@react-pdf/renderer` 등).

## 완료 기준

- [ ] 같은 입력으로 세 형식의 숫자가 일치한다(`buildReportData` 단일 출처).
- [ ] PDF 한글이 깨지지 않는다.
- [ ] 개강 전 취소가 하차율에 포함되지 않는다.
- [ ] 내보낼 때마다 `report_exports`에 기록된다.

## TBD

출석률 계산식과 기준값, 라이브러리, 보고서별 형식 최종 확정.
