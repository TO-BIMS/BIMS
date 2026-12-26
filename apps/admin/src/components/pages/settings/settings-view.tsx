'use client';

import { ErrorState } from '@/components/ui';
import { useSettings } from '@/hooks/settings';

import { SettingsForm } from './settings-form';

export const SettingsView = () => {
  const { data, isPending, isLoadingError, error, refetch } = useSettings();

  if (isPending) {
    return <p className="text-15 text-text-secondary">운영 설정을 불러오는 중입니다…</p>;
  }
  if (isLoadingError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  return <SettingsForm settings={data} />;
};
