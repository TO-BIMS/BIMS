export type LegalSection = {
  /** 동의 문서의 표에는 소제목이 없다 */
  heading?: string;
  paragraphs?: string[];
  items?: string[];
  ordered?: boolean;
  table?: { head: string[]; rows: string[][] };
};

/** 약관·동의 문서 (16번 "약관 문서"). 원문은 docs/planning/legal-texts.md */
export type LegalDocument = {
  title: string;
  version: string;
  /** YYYY-MM-DD */
  effectiveDate: string;
  summary: string[];
  sections: LegalSection[];
};
