import { requireAdmin } from '@/entities/session/api/requireAdmin';
import AccountDeletionsClient from './AccountDeletionsClient';

export default async function AdminAccountDeletionsPage() {
  await requireAdmin();
  return <AccountDeletionsClient />;
}
