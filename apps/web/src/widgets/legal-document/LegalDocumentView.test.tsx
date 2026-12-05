import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { LegalDocumentView } from './LegalDocumentView';
import type { LegalDocContent } from '@/shared/legal/types';

const doc: LegalDocContent = {
  title: 'Terms',
  summary: 'About {{appName}}',
  sections: [
    {
      id: 'one',
      title: '1. One',
      blocks: [
        { p: 'Operated by {{legalName}} at {{address}}.' },
        { list: ['First', 'Second'] },
        { note: 'Important' },
        { link: 'privacy', label: 'Privacy' },
      ],
    },
    { id: 'two', title: '2. Two', blocks: [{ p: 'Text' }] },
  ],
};

describe('LegalDocumentView', () => {
  const renderView = () =>
    render(
      <LegalDocumentView
        locale="en"
        doc={doc}
        ui={{ notProvided: '[missing]' }}
        values={{ appName: 'Arcadeum', legalName: 'ACME' }}
        updated="December 1, 2026"
        version="2026-12-01"
        testId="doc"
      />,
    );

  it('renders title, version and last-updated date', () => {
    renderView();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Terms' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('legal-doc-updated')).toHaveTextContent(
      'Last updated: December 1, 2026',
    );
    expect(screen.getByTestId('legal-doc-version')).toHaveTextContent(
      'Version 2026-12-01',
    );
    expect(screen.getByText('About Arcadeum')).toBeInTheDocument();
  });

  it('marks missing company facts as placeholders', () => {
    renderView();
    expect(
      screen.getByText('Operated by ACME at [missing].'),
    ).toBeInTheDocument();
  });

  it('renders a table of contents linking to section anchors', () => {
    renderView();
    const toc = screen.getByRole('navigation');
    const link = screen.getAllByRole('link', { name: '2. Two' })[0];
    expect(toc).toContainElement(link);
    expect(link).toHaveAttribute('href', '#two');
    expect(document.getElementById('two')).not.toBeNull();
  });

  it('resolves internal links with the locale prefix', () => {
    renderView();
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'href',
      '/en/privacy',
    );
  });

  it('renders lists and notes', () => {
    renderView();
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Important')).toBeInTheDocument();
  });

  it('renders slots after their section and lists them in the TOC', () => {
    render(
      <LegalDocumentView
        locale="en"
        doc={doc}
        values={{}}
        updated="x"
        version="v"
        testId="doc"
        slots={[
          {
            afterId: 'one',
            id: 'extra',
            title: 'Extra section',
            node: <p>Slot content</p>,
          },
        ]}
      />,
    );
    const slot = document.getElementById('extra');
    expect(slot).toHaveTextContent('Slot content');
    expect(
      screen.getAllByRole('link', { name: 'Extra section' })[0],
    ).toHaveAttribute('href', '#extra');
    const one = document.getElementById('one')!;
    const two = document.getElementById('two')!;
    expect(
      one.compareDocumentPosition(slot!) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      slot!.compareDocumentPosition(two) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
