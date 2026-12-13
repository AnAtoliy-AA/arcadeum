'use client';

import { useCallback, useState } from 'react';
import { Button } from '@arcadeum/ui/components/Button/Button';
import { Notice } from '@arcadeum/ui/components/Notice/Notice';
import { LoadingState } from '@arcadeum/ui/components/LoadingState/LoadingState';
import { ErrorState } from '@arcadeum/ui/components/ErrorState/ErrorState';
import { formatMessage } from '@/shared/i18n';
import { ApiError } from '@/shared/lib/api-client';
import type { PrivacyMessages } from '@/shared/i18n/messages/privacy';
import { dataExportApi, type DataExportStatus } from '../api/privacyDataApi';
import { useAuthedResource } from '../model/useAuthedResource';
import { formatDate } from '../lib/copy';

export interface DataExportPanelProps {
  token: string;
  copy: PrivacyMessages['dataExport'];
  locale: string;
  /** Injected for tests; defaults to a real navigation. */
  navigate?: (url: string) => void;
}

/** Request a personal data export and download it via an expiring link. */
export function DataExportPanel({
  token,
  copy,
  locale,
  navigate = (url) => window.location.assign(url),
}: DataExportPanelProps) {
  const resource = useAuthedResource<DataExportStatus>(
    token,
    dataExportApi.getStatus,
  );
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const status = resource.data;
  const latest = status?.latest ?? null;

  const handleRequest = useCallback(async () => {
    setBusy(true);
    setActionError(null);
    try {
      resource.setData(await dataExportApi.request(token));
    } catch (err) {
      setActionError(
        err instanceof ApiError && err.status === 429
          ? copy.rateLimited
          : copy.error,
      );
    } finally {
      setBusy(false);
    }
  }, [copy, resource, token]);

  const handleDownload = useCallback(async () => {
    if (!latest) return;
    setBusy(true);
    setActionError(null);
    try {
      const link = await dataExportApi.createLink(latest.id, token);
      if (!link.downloadToken) throw new Error('missing token');
      navigate(dataExportApi.downloadUrl(link.downloadToken));
    } catch {
      setActionError(copy.error);
      resource.reload();
    } finally {
      setBusy(false);
    }
  }, [copy.error, latest, navigate, resource, token]);

  if (resource.loadState === 'error') {
    return (
      <ErrorState
        message={copy.loadError}
        onRetry={resource.reload}
        retryLabel={copy.retry}
      />
    );
  }
  if (resource.loadState !== 'ready' || !status) {
    return <LoadingState message={copy.loading} />;
  }

  const inProgress =
    latest?.status === 'pending' || latest?.status === 'processing';
  let statusLine: React.ReactNode = null;
  if (inProgress) {
    statusLine = (
      <Notice tone="info" role="status">
        {copy.preparing}
      </Notice>
    );
  } else if (latest?.status === 'ready') {
    statusLine = (
      <Notice tone="success" role="status">
        {formatMessage(copy.ready, {
          date: formatDate(latest.expiresAt, locale),
        })}
      </Notice>
    );
  } else if (latest?.status === 'failed') {
    statusLine = (
      <Notice tone="danger" role="status">
        {copy.failed}
      </Notice>
    );
  } else if (latest?.status === 'expired') {
    statusLine = (
      <Notice tone="info" role="status">
        {copy.expired}
      </Notice>
    );
  }

  return (
    <div className="flex flex-col gap-3" data-testid="privacy-export">
      <div aria-live="polite">{statusLine}</div>
      {actionError && (
        <Notice tone="danger" role="alert">
          <span data-testid="privacy-export-error">{actionError}</span>
        </Notice>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        {latest?.status === 'ready' && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => void handleDownload()}
            disabled={busy}
            data-testid="privacy-export-download"
          >
            {copy.download}
          </Button>
        )}
        {inProgress ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={resource.reload}
            data-testid="privacy-export-refresh"
          >
            {copy.refresh}
          </Button>
        ) : status.nextAllowedAt ? (
          <p className="text-[14px] text-[var(--color)] opacity-75">
            {formatMessage(copy.nextAllowed, {
              date: formatDate(status.nextAllowedAt, locale),
            })}
          </p>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void handleRequest()}
            disabled={busy}
            data-testid="privacy-export-request"
          >
            {copy.request}
          </Button>
        )}
      </div>
    </div>
  );
}
