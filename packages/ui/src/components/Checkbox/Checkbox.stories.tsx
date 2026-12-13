import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { Checkbox } from './Checkbox';

const meta: Meta<typeof Checkbox> = {
  title: 'Shared/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Checkbox>;

function Controlled(props: {
  description?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
}) {
  const [checked, setChecked] = useState(false);
  return (
    <Checkbox
      checked={checked}
      onCheckedChange={setChecked}
      label="I agree to immediate delivery"
      {...props}
    />
  );
}

export const Default: Story = { render: () => <Controlled /> };

export const WithDescription: Story = {
  render: () => (
    <Controlled
      description="You lose your 14-day right of withdrawal."
      required
    />
  ),
};

export const WithError: Story = {
  render: () => <Controlled error="Please tick this box to continue." />,
};

export const Disabled: Story = { render: () => <Controlled disabled /> };
