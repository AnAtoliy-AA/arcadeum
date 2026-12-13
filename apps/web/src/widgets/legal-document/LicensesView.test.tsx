import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { LicensesView, summarizeLicenses } from './LicensesView';
import packages from '@/shared/legal/generated/third-party-licenses.json';

const sample = [
  { name: 'a', version: '1.0.0', license: 'MIT', homepage: 'https://a.dev' },
  { name: 'b', version: '2.0.0', license: 'Apache-2.0' },
  { name: 'c', version: '3.0.0', license: 'MIT' },
];

describe('summarizeLicenses', () => {
  it('counts packages per licence, most common first', () => {
    expect(summarizeLicenses(sample)).toEqual([
      { license: 'MIT', count: 2 },
      { license: 'Apache-2.0', count: 1 },
    ]);
  });
});

describe('LicensesView', () => {
  it('renders a row per package with safe external links', () => {
    render(<LicensesView packages={sample} locale="en" hasFullText />);
    expect(screen.getAllByRole('row')).toHaveLength(4);
    const link = screen.getByRole('link', { name: 'a' });
    expect(link).toHaveAttribute('href', 'https://a.dev');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByTestId('licenses-full-text-link')).toHaveAttribute(
      'href',
      '/third-party-notices.txt',
    );
  });

  it('hides the full-text link when notices were not generated', () => {
    render(<LicensesView packages={sample} locale="en" hasFullText={false} />);
    expect(screen.queryByTestId('licenses-full-text-link')).toBeNull();
  });

  it('shows an empty state without packages', () => {
    render(<LicensesView packages={[]} locale="en" hasFullText={false} />);
    expect(
      screen.getByText('The package list is not available in this build.'),
    ).toBeInTheDocument();
  });
});

describe('generated inventory', () => {
  it('has well-formed entries with only https homepages', () => {
    expect(packages.length).toBeGreaterThan(50);
    for (const p of packages as Array<Record<string, string>>) {
      expect(p.name).toBeTruthy();
      expect(p.version).toBeTruthy();
      expect(p.license).toBeTruthy();
      if (p.homepage) expect(p.homepage).toMatch(/^https:\/\//);
    }
  });

  it('includes no strong-copyleft licences in the web bundle inventory', () => {
    const copyleft = (packages as Array<{ name: string; license: string }>)
      .filter((p) => /(^|[^L])GPL|AGPL/.test(p.license))
      .filter((p) => !/OR/.test(p.license));
    expect(copyleft).toEqual([]);
  });
});
