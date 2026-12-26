import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

let query = '';
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(query),
}));
vi.mock('./actions', () => ({
  submitContactAction: vi.fn(),
}));

import { ContactForm } from './ContactForm';

describe('ContactForm prefill', () => {
  it('prefills subject and message from the query string', () => {
    query =
      'subject=Help%20with%20receipt%20R-1&message=Receipt%20number%3A%20R-1';
    render(<ContactForm />);
    expect(screen.getByTestId('contact-subject-input')).toHaveValue(
      'Help with receipt R-1',
    );
    expect(screen.getByTestId('contact-message-textarea')).toHaveValue(
      'Receipt number: R-1',
    );
  });

  it('stays empty without a query string', () => {
    query = '';
    render(<ContactForm />);
    expect(screen.getByTestId('contact-subject-input')).toHaveValue('');
  });
});
