# 11. 문의

> 출처: 콘텐츠 기획서 5.7, 6.9, 7.3. 데이터: 01번 `inquiries`.

## 범위

- 1차: 비회원 문의 접수, 관리자 목록·상세·필터·상태 변경, 관리자 답변 작성 + "답변 보내기"로 메일 발송(13번)
- 2차: 내부 메모
- 제외: 접수 확인 메일(화면 안내만)

## 문의 폼 (web)

| 필드 | 검증 |
| --- | --- |
| `name` | 필수, 2~20자(앞뒤 공백 제거) |
| `email` | 필수, 형식 (답변받을 이메일) |
| `type` | 필수: `APPLY`(수강 신청) / `CURRICULUM`(커리큘럼) / `COST`(비용·지원금) / `ETC`(기타) |
| `courseId` | 선택 (관련 과정) |
| `content` | 필수, 1~1,000자 (글자 수 표시) |
| `consent` | 필수 (`INQUIRY`) |
| `realEmailConfirmed` | 필수 체크(약관과 별도, 16번) |
| honeypot | 00번 |

안내 문구: 공개 질문은 커뮤니티, 비공개 1:1 문의는 이 폼.

## API

| 앱 | 메서드 | 경로 | 권한 | 설명 |
| --- | --- | --- | --- | --- |
| web | POST | `/api/inquiries` | 없음 | 횟수 제한·honeypot, 저장 후 201 |
| admin | GET | `/api/inquiries` | 전체 관리자 | `?type=&courseId=&status=&q=` |
| admin | GET | `/api/inquiries/[id]` | 전체 관리자 | |
| admin | PATCH | `/api/inquiries/[id]` | 전체 관리자 | `{ status: 'OPEN' | 'IN_PROGRESS' | 'ANSWERED' }`, `statusHistory` 추가 |
| admin | POST | `/api/inquiries/[id]/reply` | 전체 관리자 | `{ body }` → `notify.inquiryReply` 발송 성공 시 `reply { body, sentBy, sentAt }` 저장, 상태 ANSWERED |

## 완료 기준

- [ ] 비로그인 문의 접수 가능, 필수 동의 없으면 400.
- [ ] 관리자 목록에서 유형·과정·상태 필터가 동작한다.
- [ ] 대시보드 "미처리 문의"는 `status = OPEN` 개수.
- [ ] 문의 접수가 성공하면 `trackEvent('inquiry_submit')`를 보낸다(문의 유형만 값으로 허용, 개인정보 값 없음).

## TBD

없음(2026-12-11 확정). 횟수 제한은 00번(IP당 10분에 5회).
