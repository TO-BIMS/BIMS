import { filterPostStyle } from './filter-post-style';

describe('filterPostStyle', () => {
  it('에디터 선택지에 있는 서식은 남긴다', () => {
    expect(filterPostStyle('color: #dc2626; font-size: 18px')).toBe(
      'color: #dc2626; font-size: 18px',
    );
    expect(filterPostStyle('text-align: center')).toBe('text-align: center');
    expect(filterPostStyle('background-color: #fef08a; font-family: serif')).toBe(
      'background-color: #fef08a; font-family: serif',
    );
  });

  it('브라우저가 바꾼 형식(rgb, 따옴표)도 같은 값으로 보고 선택지 값으로 맞춘다', () => {
    expect(filterPostStyle('color: rgb(220, 38, 38)')).toBe('color: #dc2626');
    expect(filterPostStyle('font-family: "monospace"')).toBe('font-family: monospace');
    expect(
      filterPostStyle(
        'font-family: "Malgun Gothic", "Apple SD Gothic Neo", sans-serif; font-size: 72px',
      ),
    ).toBe("font-family: 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif; font-size: 72px");
    expect(filterPostStyle('color: rgb(29, 78, 216)')).toBe('color: #1d4ed8');
  });

  it('허용하지 않은 속성·값은 지운다', () => {
    expect(filterPostStyle('position: fixed; top: 0')).toBe('');
    expect(filterPostStyle('color: #123456')).toBe('');
    expect(filterPostStyle('font-size: 200px')).toBe('');
    expect(filterPostStyle('background-color: url(javascript:alert(1))')).toBe('');
    expect(filterPostStyle('text-align: justify; color: #2563eb')).toBe('color: #2563eb');
  });
});
