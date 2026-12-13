export const revalidate = 300;
export const dynamic = 'force-static';

import {
  LegalDocumentPage,
  legalDocumentMetadata,
} from '@/widgets/legal-document/LegalDocumentPage';

type Props = { params: Promise<{ locale: string }> };

export function generateMetadata({ params }: Props) {
  return legalDocumentMetadata(params, 'terms');
}

export default function TermsPage({ params }: Props) {
  return <LegalDocumentPage params={params} id="terms" />;
}
