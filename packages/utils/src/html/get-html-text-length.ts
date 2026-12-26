import { getHtmlText } from './get-html-text';

// SPEC: 10 PM 결정(2026-12-13) web·admin 공용. 화면·서버 어디서나 돌도록 DOM을 쓰지 않는다
/** 본문 길이 검사용: HTML 태그를 뺀 글자 수 (앞뒤 공백 제외) */
export const getHtmlTextLength = (html: string) => getHtmlText(html).length;
