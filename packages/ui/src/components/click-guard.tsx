'use client';

import { useEffect } from 'react';

const CLICKABLE = 'button, a, label, input[type="checkbox"], input[type="radio"]';
const TYPABLE = 'select, textarea, input:not([type="checkbox"]):not([type="radio"])';

/**
 * 입력칸에서 바로 버튼을 누르면 칸을 벗어날 때의 검증(mode: 'onBlur')으로 오류 문구가 생기거나 사라져
 * 버튼이 밀리고, 뗀 자리가 버튼 밖이라 클릭이 무시된다. 그래서 초점을 누를 때가 아니라 클릭할 때 옮긴다.
 * 앱의 Providers에 한 번만 둔다.
 */
export const ClickGuard = () => {
  useEffect(() => {
    let pressed: HTMLElement | null = null;

    const handleMouseDown = (event: MouseEvent) => {
      pressed = null;
      // 에디터 도구 모음처럼 초점을 직접 다루는 버튼은 그대로 둔다
      if (event.button !== 0 || event.defaultPrevented) return;
      if (!document.activeElement || document.activeElement === document.body) return;
      const target = event.target as Element;
      // 라벨 안에 든 선택 상자·날짜 칸은 막으면 목록이 열리지 않는다
      if (target.matches(TYPABLE)) return;
      pressed = target.closest<HTMLElement>(CLICKABLE);
      if (pressed) event.preventDefault();
    };
    const handleClick = (event: MouseEvent) => {
      if (pressed?.contains(event.target as Node)) {
        const target = pressed instanceof HTMLLabelElement ? pressed.control : pressed;
        target?.focus({ preventScroll: true });
      }
      pressed = null;
    };

    document.addEventListener('mousedown', handleMouseDown);
    // 화면의 클릭 처리보다 먼저 옮겨야 그 처리가 옮긴 초점(모달, 오류 칸)을 빼앗지 않는다
    document.addEventListener('click', handleClick, true);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('click', handleClick, true);
    };
  }, []);

  return null;
};
