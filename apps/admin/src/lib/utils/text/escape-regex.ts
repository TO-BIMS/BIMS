/** 검색어를 정규식 글자 그대로 쓰도록 특수문자를 escape한다 (00번 "검색어 q") */
export const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
