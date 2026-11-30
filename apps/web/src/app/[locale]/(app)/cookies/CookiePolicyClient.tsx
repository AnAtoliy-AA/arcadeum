'use client';
import type { CookiePolicyI18n } from '@/shared/i18n/messages/pages/cookie-consent/en';
import type { DeepPartial } from '@/shared/i18n/base-types';

import dynamic from 'next/dynamic';
import { PageLoading } from '@arcadeum/ui/components/LoadingState/PageLoading';

const CookiePolicyPageDynamic = dynamic(
  () => import('./CookiePolicyPageContent'),
  {
    ssr: false,
    loading: () => <PageLoading layout="standard" />,
  },
);

const CookiePolicyClient = ({ t }: { t?: DeepPartial<CookiePolicyI18n> }) => {
  return <CookiePolicyPageDynamic t={t} />;
};

export default CookiePolicyClient;
