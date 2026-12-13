import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ApiError } from '@/shared/lib/api-client';
import { en } from '@/shared/i18n/messages/privacy/en';

const { api } = vi.hoisted(() => ({
  api: {
    getStatus: vi.fn(),
    request: vi.fn(),
    createLink: vi.fn(),
    downloadUrl: vi.fn((t: string) => `https://api.test/dl?token=${t}`),
  },
}));
vi.mock('../api/privacyDataApi', () => ({ dataExportApi: api }));

import { DataExportPanel } from './DataExportPanel';

const copy = en.dataExport;
const base = { nextAllowedAt: null, linkTtlHours: 48 };
const view = (status: string) => ({
  id: 'exp1',
  status,
  requestedAt: '2026-11-29T00:00:00.000Z',
  completedAt: null,
  expiresAt: '2026-12-01T00:00:00.000Z',
  sizeBytes: 100,
});

beforeEach(() => vi.clearAllMocks());

describe('DataExportPanel', () => {
  it('requests an export and shows it is being prepared', async () => {
    api.getStatus.mockResolvedValue({ ...base, latest: null });
    api.request.mockResolvedValue({
      ...base,
      nextAllowedAt: '2026-11-30T00:00:00.000Z',
      latest: view('pending'),
    });
    render(<DataExportPanel token="tok" copy={copy} locale="en" />);
    fireEvent.click(await screen.findByTestId('privacy-export-request'));
    expect(await screen.findByText(copy.preparing)).toBeInTheDocument();
    expect(api.request).toHaveBeenCalledWith('tok');
    expect(screen.getByTestId('privacy-export-refresh')).toBeInTheDocument();
  });

  it('downloads a ready export through a fresh link', async () => {
    api.getStatus.mockResolvedValue({ ...base, latest: view('ready') });
    api.createLink.mockResolvedValue({
      ...view('ready'),
      downloadToken: 'abc',
    });
    const navigate = vi.fn();
    render(
      <DataExportPanel
        token="tok"
        copy={copy}
        locale="en"
        navigate={navigate}
      />,
    );
    fireEvent.click(await screen.findByTestId('privacy-export-download'));
    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith('https://api.test/dl?token=abc'),
    );
    expect(api.createLink).toHaveBeenCalledWith('exp1', 'tok');
  });

  it('shows the cooldown instead of the request button', async () => {
    api.getStatus.mockResolvedValue({
      ...base,
      nextAllowedAt: '2026-11-30T00:00:00.000Z',
      latest: view('expired'),
    });
    render(<DataExportPanel token="tok" copy={copy} locale="en" />);
    expect(await screen.findByText(copy.expired)).toBeInTheDocument();
    expect(screen.queryByTestId('privacy-export-request')).toBeNull();
  });

  it('explains rate limiting and load errors', async () => {
    api.getStatus.mockResolvedValueOnce({ ...base, latest: null });
    api.request.mockRejectedValue(new ApiError('Too many', 429, {}));
    const { unmount } = render(
      <DataExportPanel token="tok" copy={copy} locale="en" />,
    );
    fireEvent.click(await screen.findByTestId('privacy-export-request'));
    expect(await screen.findByTestId('privacy-export-error')).toHaveTextContent(
      copy.rateLimited,
    );
    unmount();

    api.getStatus.mockRejectedValueOnce(new Error('down'));
    render(<DataExportPanel token="tok2" copy={copy} locale="en" />);
    expect(await screen.findByText(copy.loadError)).toBeInTheDocument();
  });
});
