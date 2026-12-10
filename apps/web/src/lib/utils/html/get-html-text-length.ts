import { getHtmlText } from './get-html-text';

/** 본문 길이 검사용: HTML 태그를 뺀 글자 수 (앞뒤 공백 제외) */
export const getHtmlTextLength = (html: string) => getHtmlText(html).trim().length;
