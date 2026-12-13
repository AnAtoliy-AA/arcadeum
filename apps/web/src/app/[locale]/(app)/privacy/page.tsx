export const revalidate = 300;
export const dynamic = 'force-static';

import {
  LegalDocumentPage,
  legalDocumentMetadata,
} from '@/widgets/legal-document/LegalDocumentPage';
import { PrivacyCookiesSection } from './PrivacyCookiesSection';
import { PrivacyChoices } from './PrivacyChoices';

type Props = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: Props) {
  return legalDocumentMetadata(params, 'privacy');
}

export default function PrivacyPage({ params }: Props) {
  return (
    <LegalDocumentPage
      params={params}
      id="privacy"
      slots={(messages) => {
        const cookies = messages.legal?.privacy?.sections?.cookies;
        const choices = messages.legal?.privacyChoices;
        return [
          {
            afterId: 'rights',
            id: 'cookies',
            title: cookies?.title ?? '8. Cookies',
            node: <PrivacyCookiesSection s={cookies} />,
          },
          {
            afterId: 'california',
            id: 'privacy-choices',
            title: choices?.title ?? 'Your privacy choices',
            node: <PrivacyChoices t={choices} />,
          },
        ];
      }}
    />
  );
}
