import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ContactSidePanel } from './ContactSidePanel';

const Wrapper = ({ children }: { children: React.ReactNode }) => children;

describe('ContactSidePanel', () => {
  it('renders working hours from props', () => {
    render(
      <Wrapper>
        <ContactSidePanel side={undefined} workingHours="Mon–Fri 10–18" />
      </Wrapper>,
    );
    expect(screen.getByText('Mon–Fri 10–18')).toBeInTheDocument();
  });

  it('exposes the GitHub issue link with safe rel attributes', () => {
    render(
      <Wrapper>
        <ContactSidePanel side={undefined} workingHours="–" />
      </Wrapper>,
    );
    const link = screen.getByRole('link', { name: /Open an issue/i });
    expect(link.getAttribute('href')).toMatch(/^https:\/\/github\.com\//);
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('renders press email from appConfig.supportEmail', () => {
    render(
      <Wrapper>
        <ContactSidePanel side={undefined} workingHours="–" />
      </Wrapper>,
    );
    const link = screen.getByRole('link', { name: /@/ });
    expect(link.getAttribute('href')).toMatch(/^mailto:/);
  });

  it('renders i18n-driven reply time', () => {
    render(
      <Wrapper>
        <ContactSidePanel
          side={{ responseTime: 'Reply time', responseTimeValue: '3 days' }}
          workingHours="–"
        />
      </Wrapper>,
    );
    expect(screen.getByText('Reply time')).toBeInTheDocument();
    expect(screen.getByText('3 days')).toBeInTheDocument();
  });

  it('does not render invented staff, uptime or SLA claims', () => {
    const { container } = render(
      <Wrapper>
        <ContactSidePanel side={undefined} workingHours="–" />
      </Wrapper>,
    );
    const text = container.textContent ?? '';
    expect(text).not.toMatch(/On call|uptime|Maria|operational/i);
  });
});
