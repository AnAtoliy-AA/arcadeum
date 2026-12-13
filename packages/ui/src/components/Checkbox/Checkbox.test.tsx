import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('renders an unchecked native checkbox labelled by its text', () => {
    render(
      <Checkbox checked={false} onCheckedChange={() => {}} label="I agree" />,
    );
    const box = screen.getByRole('checkbox', { name: 'I agree' });
    expect(box).not.toBeChecked();
  });

  it('reports the next state when the label is clicked', () => {
    const onChange = vi.fn();
    render(
      <Checkbox checked={false} onCheckedChange={onChange} label="Agree" />,
    );
    fireEvent.click(screen.getByText('Agree'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('links description and error via aria-describedby and marks invalid', () => {
    render(
      <Checkbox
        checked={false}
        onCheckedChange={() => {}}
        label="Agree"
        description="Read this first"
        error="Required"
      />,
    );
    const box = screen.getByRole('checkbox', { name: 'Agree' });
    expect(box).toHaveAttribute('aria-invalid', 'true');
    expect(box).toHaveAccessibleDescription('Read this first Required');
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });

  it('renders a disabled native input', () => {
    const onChange = vi.fn();
    render(
      <Checkbox
        checked={false}
        onCheckedChange={onChange}
        label="Agree"
        disabled
      />,
    );
    const box = screen.getByRole('checkbox', { name: 'Agree' });
    expect(box).toBeDisabled();
  });

  it('exposes required to assistive tech', () => {
    render(
      <Checkbox
        checked={false}
        onCheckedChange={() => {}}
        label="Agree"
        required
      />,
    );
    expect(screen.getByRole('checkbox', { name: 'Agree' })).toBeRequired();
  });
});
