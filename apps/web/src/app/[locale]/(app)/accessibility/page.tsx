export const revalidate = 300;
export const dynamic = 'force-static';

import {
  LegalDocumentPage,
  legalDocumentMetadata,
} from '@/widgets/legal-document/LegalDocumentPage';

type Props = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: Props) {
  return legalDocumentMetadata(params, 'accessibility');
}

export default function AccessibilityPage({ params }: Props) {
  return <LegalDocumentPage params={params} id="accessibility" />;
}
