'use client';
import { useState } from 'react';
import { useLanguage } from '@/shared/i18n';
import { PageLayout, Container, PageTitle, Typography } from '@arcadeum/ui';
import { Spinner } from '@/shared/ui/CSSSpinner';
import { useRequireSession } from '@/features/auth-gate';
import {
  usePublicTournaments,
  useRegisterTournament,
  useUnregisterTournament,
} from '@/features/tournaments/hooks';
import {
  TournamentCard,
  type TournamentCardLabels,
} from '@/features/tournaments/ui/TournamentCard';
import { RegisterConfirm } from '@/features/tournaments/ui/RegisterConfirm';
import { UnregisterConfirm } from '@/features/tournaments/ui/UnregisterConfirm';
import type {
  PublicTournamentItem,
  PublicTournamentsResponse,
} from '@/features/tournaments/api';

interface TournamentsListI18n {
  loading: string;
  empty: string;
  card: TournamentCardLabels;
}

interface TournamentsTopMessages {
  title?: string;
  subtitle?: string;
  comingSoon?: string;
  list?: TournamentsListI18n;
}

export default function TournamentsPageContent({
  initialTournaments,
}: {
  initialTournaments?: PublicTournamentsResponse | null;
}) {
  const { messages } = useLanguage();
  const t = messages.pages?.tournaments as TournamentsTopMessages | undefined;
  const listT = t?.list;

  // Paid entry debits coins: never register without a session.
  const {
    isSignedIn: isAuthenticated,
    requireSession,
    promptSignIn,
  } = useRequireSession();
  const { data, isLoading } = usePublicTournaments({
    initialData: initialTournaments,
  });
  const registerMut = useRegisterTournament();
  const unregisterMut = useUnregisterTournament();

  const [pendingRegister, setPendingRegister] =
    useState<PublicTournamentItem | null>(null);
  const [pendingUnregister, setPendingUnregister] =
    useState<PublicTournamentItem | null>(null);

  const items = data?.items ?? [];
  const showEmpty = !isLoading && items.length === 0;

  const handleRegisterClick = (id: string) => {
    const item = items.find((it) => it.id === id);
    if (!item) return;
    if (!requireSession()) return;
    if (item.entryFeeCoins > 0) {
      setPendingRegister(item);
    } else {
      registerMut.mutate({ id });
    }
  };

  const handleUnregisterClick = (id: string) => {
    const item = items.find((it) => it.id === id);
    if (!item) return;
    setPendingUnregister(item);
  };

  const confirmRegister = async (id: string) => {
    await registerMut.mutateAsync({ id });
  };

  const confirmUnregister = async (id: string) => {
    await unregisterMut.mutateAsync({ id });
  };

  return (
    <PageLayout>
      <Container size="lg">
        <div className="flex flex-col items-stretch gap-4">
          <div className="flex flex-col items-stretch gap-1">
            <PageTitle size="xl" gradient>
              {t?.title}
            </PageTitle>
            {t?.subtitle && (
              <Typography variant="caption" alpha="high">
                {t.subtitle}
              </Typography>
            )}
          </div>

          {isLoading && (
            <div className="flex flex-col items-center p-5">
              <Spinner />
            </div>
          )}

          {showEmpty && (
            <div className="flex flex-col items-center p-5">
              <Typography variant="body" alpha="high">
                {listT?.empty ?? t?.comingSoon ?? 'No tournaments yet.'}
              </Typography>
            </div>
          )}

          {listT && items.length > 0 && (
            <div className="flex flex-col items-stretch gap-3">
              {items.map((item) => (
                <TournamentCard
                  key={item.id}
                  item={item}
                  isAuthenticated={isAuthenticated}
                  isPending={registerMut.isPending || unregisterMut.isPending}
                  onRegister={handleRegisterClick}
                  onUnregister={handleUnregisterClick}
                  onSignIn={() => promptSignIn()}
                  labels={listT.card}
                />
              ))}
            </div>
          )}

          {pendingRegister && listT && (
            <RegisterConfirm
              tournamentId={pendingRegister.id}
              entryFeeCoins={pendingRegister.entryFeeCoins}
              currentBalanceCoins={null}
              open={true}
              onClose={() => setPendingRegister(null)}
              onSuccess={() => setPendingRegister(null)}
              onRegister={confirmRegister}
              labels={{
                ...listT.card.confirmRegister,
                errors: listT.card.errors,
              }}
            />
          )}

          {pendingUnregister && listT && (
            <UnregisterConfirm
              tournamentId={pendingUnregister.id}
              entryFeeCoins={pendingUnregister.entryFeeCoins}
              status={pendingUnregister.status}
              open={true}
              onClose={() => setPendingUnregister(null)}
              onSuccess={() => setPendingUnregister(null)}
              onUnregister={confirmUnregister}
              labels={listT.card.confirmUnregister}
            />
          )}
        </div>
      </Container>
    </PageLayout>
  );
}
