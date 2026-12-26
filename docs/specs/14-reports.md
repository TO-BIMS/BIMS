# 14. 보고서 출력

> 출처: 콘텐츠 기획서 6.8 · 개발 가이드 부록 B(서버리스 제한 확인). 데이터: `attendances`, `students`, `report_exports`.

## 범위

- 1차: 4종 보고서를 **Excel·PDF**로 내보내기, 내보내기 기록
- 2차: Word 형식, 특이사항·상담 메모 요약 보고서
- 정부 공식 서식은 미확인 → 자체 서식. 서식(레이아웃)만 바꿔 끼울 수 있게 **데이터 생성과 렌더링을 분리**한다.

## 구조

```
buildReportData(type, { cohortId, from, to }, settings, now) → ReportData   // 순수 데이터, 테스트 대상
render(ReportData, format) → Buffer                                 // PDF | XLSX (DOCX는 2차). 미리보기도 같은 PDF 렌더링(ROSTER는 미리보기 전용 PDF 서식)
```

## 공통 레이아웃

머리글(보고서명, 기관명 "T/O Camp", 과정·기수, 보고 기간, 작성일, 작성자) → 결재란(작성/검토/승인 빈칸) → 1. 요약(핵심 지표 3~5개) → 2. 상세 표 → 3. 특이사항(내보내기 전 관리자가 입력하는 자유 텍스트) → 바닥글(페이지 번호, 생성 일시 KST, "BIMS에서 자동 생성").

## 보고서 4종

| type | 상세 | 기본 형식 |
| --- | --- | --- |
| `MONTHLY_ATTENDANCE` | 수강생 × 날짜 표. 기호: 출석 ○, 지각 △, 조퇴 ▽, 결석 ×, 공결 ◎, 미확인 ? + 개인별 합계 | PDF(A4 가로), XLSX |
| `ATTENDANCE_RATE` | 수강생별 수업일수, 출석·지각·조퇴·결석·공결·미확인 일수, 출석률, 기준 미달 표시 | PDF, XLSX |
| `DROPOUTS` | 정원, 등록 인원, 하차 인원, 하차율(개강 전 취소 제외), 사유별 집계, 하차자 목록(일자, 구분, 사유). 개강 전 취소는 별도 표 | PDF |
| `ROSTER` | 이름, 이메일, 전화번호(마스킹 옵션 `010-****-1234`), 성별, 상태 | XLSX |

- 대상 수강생: 월별 출결 현황과 개인별 출석률은 하차(`DROP_OUT`)한 수강생도 하차 시점까지 넣고 이름 옆에 "(하차)"를 적는다. 하차 뒤 날짜는 빈칸이고 미확인으로 세지 않는다. 대상 인원과 평균 출석률에 들어가고, 기준 미달은 "-"이며 기준 미달 인원에서 뺀다. 보고 기간 안에 센 수업이 없는 하차 수강생과 개강 전 취소는 뺀다(07번 "하차한 수강생의 출결", 2026-12-24 PM 결정). 하차 보고서는 DROP만, 수강생 명단은 DROP 제외. 휴학은 넣고 이름 옆에 "(휴학)"을 적는다(2026-12-17 PM 결정).
- **세는 수업 (MUST, 2026-12-17 PM 결정)**: `from`부터 `to`와 어제(KST) 중 빠른 날까지의 수업. 오늘과 미래 수업은 수업일수와 표에서 뺀다. 머리글의 보고 기간은 고른 값 그대로 적는다.
- **하차 보고서 (MUST, 2026-12-17 PM 결정)**
  - 하차 인원, 사유별 집계, 하차자 목록은 `droppedAt`(KST 날짜)이 보고 기간 안인 `DROP_OUT`만 센다.
  - 등록 인원 = 기수 전체의 재적 + 휴학 + 수료 + `DROP_OUT`(기간과 관계없음). 하차율 = 기간 안 하차 인원 ÷ 등록 인원 × 100, 소수점 첫째 자리. 등록 인원이 0이면 "-". 기간을 기수 전체로 잡으면 대시보드(15번) 하차율과 같은 식이다.
  - 개강 전 취소(`PRE_START`)는 위 숫자 어디에도 넣지 않고 별도 표에만 적는다. **이 표는 보고 기간과 관계없이 기수 전체**를 보여 주고 제목에 "(기수 전체)"를 적는다. 개강일 전에 생기는 일이라 기간으로 거르면 늘 비기 때문이다.
  - 복귀한 수강생(`status`가 `DROPPED`가 아님)은 하차로 세지 않는다.
- **월별 출결 표** (2026-12-17 PM 결정): 수업이 있는 날만 열로 만들고 휴강은 뺀다. 하루에 수업이 2개면 열도 2개다. **한 번에 한 달만 내보낸다**: `from`과 `to`가 같은 달이어야 하고, 아니면 400 "월별 출결 현황은 한 달씩 내보낼 수 있습니다." PDF·XLSX·미리보기 모두 같다(2026-12-26 PM 결정, 긴 기간 PDF가 서버에 부담). 렌더링 코드는 여러 달도 그릴 수 있게 둔다(PDF는 달마다 새 페이지, XLSX는 한 시트).
- 수강생 명단은 만드는 시점의 상태다. 보고 기간으로 거르지 않는다.
- 빈 값: 상세 표에 내용이 없으면 "해당 내역이 없습니다."를 넣은 파일을 만든다. 전화번호·성별이 없으면 "-".
- **요약 지표** (2026-12-17 PM 결정)

  | 보고서 | 지표 |
  | --- | --- |
  | 월별 출결 현황 | 대상 인원, 수업일수, 평균 출석률, 미확인 건수 |
  | 개인별 출석률 | 대상 인원, 수업일수, 평균 출석률, 기준 미달 인원 |
  | 하차·중도 이탈 현황 | 정원, 등록 인원, 하차 인원, 하차율 |
  | 수강생 명단 | 전체, 재적, 휴학, 수료 |
- 수업일수: 위 "세는 수업" 범위의 `CLASS` 일정 중 휴강 제외 수. **수업일수가 0이면** 출석률은 `null`(화면·파일에 "-")이고 기준 미달 판정에서 뺀다(0으로 나누지 않는다).
- **출석률 계산식 (MUST)**: `출석률 = (수업일수 − 결석 − ⌊(지각 + 조퇴) ÷ 3⌋) ÷ 수업일수 × 100`, 소수점 첫째 자리까지(둘째 자리에서 반올림). 지각·조퇴 3회를 결석 1회로 환산한다. 공결은 출석, **미확인은 결석**으로 계산한다. 순수 함수 `calcAttendanceRate(counts)`, 환산 기준 `LATE_EARLY_PER_ABSENCE = 3`.
- **기준 미달 = 위험 신호 기준 (MUST, 2026-12-15 PM 결정)**: 아래 셋 중 하나라도 해당하면 기준 미달이다. 기준 값은 super_admin이 운영 설정(20번)에서 바꾸며 괄호 안은 기본값이다. 대시보드(15번)·기수 상세(19번)와 같은 함수를 쓰고, 설정값은 인자로 받는다.
  - 출석률이 `attendanceRateMin`(80%) **미만** → `LOW_RATE`
  - 최근 연속 결석이 `consecutiveAbsenceAlert`(3일) **이상** → `CONSECUTIVE_ABSENCE`. 어제까지의 수업 일정을 최근 것부터 거꾸로 세고, 휴강은 건너뛰며, 미확인은 출석률과 같이 결석으로 센다
  - 누적 지각이 `lateCountAlert`(4회) **이상** → `LATE_COUNT`(조퇴는 세지 않는다)
  - **보고서는 보고 기간 안의 수업만으로 판정한다 (2026-12-17 PM 결정)**. 셋 다 같은 범위다. 판정 함수는 대시보드·기수 상세와 같은 `getRiskReasons(statuses, settings)`(`apps/admin/src/lib/utils/attendance/`, #196)이고 넘기는 수업만 다르다. 한 달 보고서는 대시보드와 결과가 다를 수 있어 표 아래에 "보고 기간 안의 수업으로 판정"이라고 적는다.
  - 이전의 "주의"(지각·조퇴가 3의 배수 직전) 단계는 없앴다.

## API (admin)

| 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- |
| POST | `/api/reports` | admin+ | `{ type, cohortId, from, to, format: 'PDF' \| 'XLSX', note?, maskPhone? }` (보고서별 허용 형식은 위 표, 그 밖은 400) → 파일 스트림(`Content-Disposition`), `report_exports` 기록 |
| POST | `/api/reports/preview` | admin+ | 서식 미리보기(ADM-20). `ReportPreviewRequest` → **PDF를 inline으로**(`Content-Disposition: inline`). `report_exports`에 기록하지 않는다(2026-12-14 PM 결정) |
| GET | `/api/reports/exports` | admin+ | 내보내기 기록 |

## API 스키마 (확정 2026-12-11)

00번 "스키마 표기법". `apps/admin/src/lib/schema/reports/`.

```ts
type ReportType = 'MONTHLY_ATTENDANCE' | 'ATTENDANCE_RATE' | 'DROPOUTS' | 'ROSTER'
type ReportExportFormat = 'PDF' | 'XLSX'   // 1차 API가 받는 형식. DB enum REPORT_FORMATS(DOCX 포함)의 타입과 이름이 겹치지 않게 따로 이름을 붙인다

type ReportRequest = {
  type: ReportType
  cohortId: Id
  from: IsoDate
  to: IsoDate               // from 이상, 최대 366일. MONTHLY_ATTENDANCE는 from과 같은 달
  format: ReportExportFormat      // 보고서별 허용 형식은 위 "보고서 4종" 표
  note?: string             // 특이사항, trim 0~1000자
  maskPhone?: boolean       // ROSTER만, 기본 true
}

type ReportPreviewRequest = {   // ReportRequest에서 format만 뺀 모양. 미리보기는 항상 PDF
  type: ReportType
  cohortId: Id
  from: IsoDate
  to: IsoDate
  note?: string
  maskPhone?: boolean
}

type ReportExport = {
  id: Id
  type: ReportType
  cohortId: Id
  cohortName: string
  format: ReportExportFormat
  periodFrom: IsoDate
  periodTo: IsoDate
  exportedBy: AdminRef
  exportedAt: IsoDateTime
}
type ReportExportListQuery = AdminPageQuery & { cohortId?: Id; type?: ReportType }
```

| 엔드포인트 | 요청 | 응답 | 에러 |
| --- | --- | --- | --- |
| `POST /api/reports` | `ReportRequest` (JSON) | **파일**(성공 시 JSON이 아니다). `Content-Type`: PDF `application/pdf`, XLSX `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`. `Content-Disposition: attachment; filename*=UTF-8''<보고서명>_<기수 이름>_<from>_<to>.<확장자>` (예: `개인별 출석률_FE 16기_2026-11-01_2026-11-30.pdf`) | JSON 에러 형식: 400, 400 `UNSUPPORTED_FORMAT` "이 보고서는 선택한 형식으로 내보낼 수 없습니다.", 404 |
| `POST /api/reports/preview` | `ReportPreviewRequest` (JSON) | **PDF 파일**(`application/pdf`, `Content-Disposition: inline`). 수강생 명단(`ROSTER`)은 내보내기 형식이 XLSX뿐이라 **미리보기 전용 PDF 서식**(A4 세로)으로 그린다 | JSON 에러 형식: 400, 404 |
| `GET /api/reports/exports` | `ReportExportListQuery` | `Page<ReportExport>` (최신순) | 400 |

- 미리보기 요청은 `reportPreviewRequestSchema`로 검증한다. 기간 검사(`from` 이상, 최대 366일, 월별 출결 현황은 같은 달)는 `reportRequestSchema`와 같다.
- 내보내기는 파일을 만든 뒤 `report_exports`를 저장하고 파일을 준다. **저장에 실패하면 파일을 주지 않고 500**이다(2026-12-17 PM 결정). 감사 로그 실패는 20번대로 무시한다.
- FE는 `responseType: 'blob'`으로 받고, 실패 응답(blob)은 JSON으로 읽어 `error.message`를 보여 준다.
- 보고서명: 월별 출결 현황, 개인별 출석률, 하차·중도 이탈 현황, 수강생 명단(화면과 같은 이름, 2026-12-16 PM 결정).

## 주의

- PDF에 **한글 폰트를 임베드**해야 한다(기본 폰트는 한글이 깨짐).
- Vercel 함수 실행 시간·메모리 제한 안에서 생성되는지 실제 기수 크기(수십 명 × 한 달)로 확인. 느리면 XLSX 우선 제공 또는 기간 분할.
- 라이브러리: XLSX `exceljs`, PDF `@react-pdf/renderer`(한글 폰트 임베드).
- 글꼴(2026-12-17 PM 결정): Noto Sans KR Regular 1개(OFL)를 라이선스 파일과 함께 `apps/admin/src/lib/server/reports/fonts/`에 둔다. Pretendard에는 공결 기호 ◎가 없다. 굵은 글씨 대신 크기로 강조한다. `next.config.ts`의 `outputFileTracingIncludes`로 Vercel 함수에 글꼴을 넣는다.
- `@react-pdf/renderer`는 ESM 전용이고 Next가 기본으로 번들에서 빼는 패키지다. Vercel에서 `ERR_REQUIRE_ESM`(#188과 같은 오류)이 나면 admin `next.config.ts`의 `transpilePackages`에 넣어 번들에 포함한다. 그래도 안 되면 라이브러리를 바꾸지 말고 멈춰서 PM에게 알린다.
- 병합 전에 admin Preview에서 미리보기 4종과 XLSX 3종을 실제로 만들어 본다(로그인은 PM이 직접 한다).

## FE 구현 기준 (MUST, 2026-12-14 PM 결정)

00번 "FE 구현 기준"을 따른다. FE 작업을 시작하기 전에 위 API 표의 엔드포인트마다 BE가 dev에 있는지(`apps/<앱>/src/app/api/<경로>/route.ts`에 그 메서드가 있는지) 확인한다. **BE가 있으면 그 Route Handler가 쓰는 요청·응답 스키마, 경로, 쿼리 이름, 상태 코드, 에러 코드에 맞춰 엄격히** 만들고 MSW를 새로 만들지 않는다. **BE가 없으면 MSW로** 만든다(핸들러는 이 명세 "API 스키마" 절과 같은 모양·에러 코드·문구로 응답).

- 앱: admin(`/api/reports`, `/api/reports/preview`, `/api/reports/exports`). 셋 다 dev에 있다(#196). MSW를 새로 만들지 않는다.
- 월별 출결 PDF는 한 달도 Preview에서 약 4초 걸린다. 만드는 동안 진행 중 표시를 하고 버튼을 막는다.
- 기간 칸(2026-12-26 PM 결정): 월별 출결 현황은 "2026년 12월"처럼 연도와 월을 합친 선택 상자 하나다. 고른 기수의 개강한 달부터 종강한 달까지 보여 주고, 기본값은 이번 달(종강했으면 마지막 달, 개강 전이면 첫 달)이다. 개인별 출석률과 하차·중도 이탈 현황은 시작일 ~ 종료일이고 기본값은 이번 달 1일 ~ 말일이다. 수강생 명단은 기간 칸을 숨기고 `from`과 `to`에 오늘(KST)을 보낸다.
- 미리보기(2026-12-26 PM 결정): PDF 도구 막대를 숨긴다. 안내는 PDF면 "실제 내보내기 파일과 같은 모양입니다.", Excel이면 "내용은 Excel 파일과 같고 모양은 다릅니다."다.
- `POST /api/reports`·`/api/reports/preview`는 성공하면 JSON이 아니라 파일이다. BE가 없어 MSW로 만들 때도 같은 `Content-Type`·`Content-Disposition`으로 작은 파일을 돌려준다. 실패는 JSON `{ error }`다.

## 완료 기준

- [ ] 같은 입력으로 두 형식의 숫자가 일치한다(`buildReportData` 단일 출처).
- [ ] 수업 20일, 결석 1·지각 4·조퇴 2 → 출석률 85.0%. 미확인 1건은 결석으로 계산된다.
- [ ] 기본 설정에서 출석률 79.9%, 연속 결석 3일, 누적 지각 4회는 각각 기준 미달이고, 연속 결석 2일·누적 지각 3회만으로는 아니다. 설정을 바꾸면 판정도 바뀐다.
- [ ] 기간 내 수업일수가 0이면 출석률이 "-"이고 기준 미달로 표시되지 않는다.
- [ ] PDF 한글이 깨지지 않는다.
- [ ] 개강 전 취소가 하차율에 포함되지 않는다. 보고 기간이 개강일부터여도 개강 전 취소 표에는 나온다.
- [ ] `to`가 오늘이나 미래여도 어제까지의 수업만 센다.
- [ ] 월별 출결 현황은 두 달에 걸친 기간이면 400이고, 다른 보고서는 366일까지 된다.
- [ ] 내보낼 때마다 `report_exports`에 기록된다.
- [ ] 미리보기(`POST /api/reports/preview`)는 PDF를 inline으로 돌려주고 `report_exports`에 기록하지 않는다. 미리보기와 내보내기 파일의 숫자가 같다.

## TBD

없음(2026-12-11 확정). 정부 공식 서식은 납품 시 고객사 서식으로 교체.
