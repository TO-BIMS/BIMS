const MODAL_ROOT_ID = 'modal-root';

/**
 * 모달을 띄울 body 바로 아래 자리. 없으면 body 끝에 만든다.
 * 화면 안쪽 요소의 overflow·z-index에 갇히지 않게 포탈(createPortal)의 목적지로 쓴다.
 * 브라우저에서만 부른다(document가 필요).
 */
export const getModalRoot = () => {
  const existing = document.getElementById(MODAL_ROOT_ID);
  if (existing) return existing;

  const root = document.createElement('div');
  root.id = MODAL_ROOT_ID;
  document.body.append(root);
  return root;
};
