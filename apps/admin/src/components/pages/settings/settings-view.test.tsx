import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

import { getSettings, saveSettings } from '@/api/settings';
import { auditLogKeys, cohortDetailKeys, dashboardKeys, settingsKeys } from '@/lib/query/query-key';

import { SettingsView } from './settings-view';

vi.mock('@/api/settings', () => ({ getSettings: vi.fn(), saveSettings: vi.fn() }));

const saved = { attendanceRateMin: 80, consecutiveAbsenceAlert: 3, lateCountAlert: 4 };
const SUCCESS = '운영 설정을 저장했습니다.';

let container: HTMLDivElement;
let root: Root;
let queryClient: QueryClient;

const input = (name: keyof typeof saved) =>
  container.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
const saveButton = () => container.querySelector<HTMLButtonElement>('button[type="submit"]')!;
const type = (name: keyof typeof saved, value: string) =>
  act(async () => {
    // React가 값의 변화를 알아차리도록 원래 setter로 넣는다
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
      input(name),
      value,
    );
    input(name).dispatchEvent(new Event('input', { bubbles: true }));
  });
const clickSave = () => act(async () => saveButton().click());
const alerts = () => [...container.querySelectorAll('[role="alert"]')].map((el) => el.textContent);

beforeEach(async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.resetAllMocks();
  vi.mocked(getSettings).mockResolvedValue(saved);
  vi.mocked(saveSettings).mockImplementation(async (request) => request);
  queryClient = new QueryClient();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(async () =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <SettingsView />
      </QueryClientProvider>,
    ),
  );
  await vi.waitFor(() => expect(container.querySelector('form')).not.toBeNull());
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('운영 설정 (20번, ADM-24)', () => {
  it('바뀐 값이 있을 때만 저장할 수 있다', async () => {
    expect(input('attendanceRateMin').value).toBe('80');
    expect(saveButton().disabled).toBe(true);
    await type('attendanceRateMin', '70');
    expect(saveButton().disabled).toBe(false);
    await type('attendanceRateMin', '80');
    expect(saveButton().disabled).toBe(true);
  });

  it.each([
    ['attendanceRateMin', '', '1~100'],
    ['attendanceRateMin', '0', '1~100'],
    ['consecutiveAbsenceAlert', '31', '1~30'],
    ['lateCountAlert', '1.5', '1~100'],
  ] as const)('%s에 "%s"을 넣으면 오류를 보여 주고 보내지 않는다', async (name, value, range) => {
    await type(name, value);
    await clickSave();
    expect(alerts()).toEqual([`${range} 사이의 정수를 입력해 주세요.`]);
    expect(saveSettings).not.toHaveBeenCalled();
  });

  it('저장하면 안내를 보여 주고 관련 화면을 새로 고친다. 값을 다시 바꾸면 안내가 사라진다', async () => {
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    await type('consecutiveAbsenceAlert', '2');
    await clickSave();
    await vi.waitFor(() =>
      expect(container.querySelector('[role="status"]')?.textContent).toBe(SUCCESS),
    );
    expect(vi.mocked(saveSettings).mock.calls[0]?.[0]).toEqual({
      ...saved,
      consecutiveAbsenceAlert: 2,
    });
    expect(invalidate.mock.calls.map(([filters]) => filters?.queryKey)).toEqual([
      dashboardKeys.all,
      cohortDetailKeys.all,
      auditLogKeys.all,
    ]);
    expect(input('consecutiveAbsenceAlert').value).toBe('2');
    expect(saveButton().disabled).toBe(true);

    await type('lateCountAlert', '5');
    expect(container.textContent).not.toContain(SUCCESS);
    expect(saveButton().disabled).toBe(false);
  });

  it('고치는 중에 새 값을 받으면 고치지 않은 칸만 바꾸고, 새 값과 함께 저장한다', async () => {
    await type('lateCountAlert', '5');
    await act(async () => {
      queryClient.setQueryData(settingsKeys.all, { ...saved, attendanceRateMin: 70 });
    });
    await vi.waitFor(() => expect(input('attendanceRateMin').value).toBe('70'));
    expect(input('lateCountAlert').value).toBe('5');
    expect(saveButton().disabled).toBe(false);
    await clickSave();
    await vi.waitFor(() => expect(saveSettings).toHaveBeenCalledOnce());
    expect(vi.mocked(saveSettings).mock.calls[0]?.[0]).toEqual({
      attendanceRateMin: 70,
      consecutiveAbsenceAlert: 3,
      lateCountAlert: 5,
    });
    await vi.waitFor(() => expect(saveButton().disabled).toBe(true));
  });

  it('저장하는 동안 버튼을 끄고 "저장 중…"을 보여 준다', async () => {
    vi.mocked(saveSettings).mockReturnValue(new Promise(() => {}));
    await type('lateCountAlert', '5');
    await clickSave();
    await vi.waitFor(() => expect(saveButton().textContent).toBe('저장 중…'));
    expect(saveButton().disabled).toBe(true);
  });

  it('저장에 실패하면 서버 문구를 보여 주고 입력한 값을 남긴다', async () => {
    vi.mocked(saveSettings).mockRejectedValue(new Error('권한이 없습니다.'));
    await type('lateCountAlert', '5');
    await clickSave();
    await vi.waitFor(() => expect(alerts()).toEqual(['권한이 없습니다.']));
    expect(input('lateCountAlert').value).toBe('5');
    expect(saveButton().disabled).toBe(false);
  });
});
