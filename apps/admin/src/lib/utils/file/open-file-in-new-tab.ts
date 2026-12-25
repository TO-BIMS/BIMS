/** 다운로드 주소를 받아 새 탭에서 연다. 주소를 받지 못하면 탭을 닫고 문구를 넘긴다 */
export const openFileInNewTab = async (
  getFile: () => Promise<{ url: string }>,
  onError: (message: string) => void,
) => {
  // 주소를 받은 뒤에 열면 팝업 차단에 걸려서, 누른 순간 빈 탭을 먼저 연다
  const tab = window.open('', '_blank');
  if (!tab) {
    onError('새 탭을 열 수 없습니다. 브라우저의 팝업 차단을 확인해 주세요.');
    return;
  }
  tab.opener = null;
  try {
    const { url } = await getFile();
    tab.location.href = url;
  } catch (error) {
    tab.close();
    onError((error as Error).message);
  }
};
