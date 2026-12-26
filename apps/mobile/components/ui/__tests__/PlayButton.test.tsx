import React from 'react';
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render } from '@testing-library/react-native';

jest.mock('expo-linear-gradient', () => ({
  LinearGradient: ({ children }: { children: React.ReactNode }) => children,
}));

// eslint-disable-next-line import/first
import { PlayButton } from '../PlayButton';

describe('PlayButton', () => {
  it('fires onPress and is labelled by its title', () => {
    const onPress = jest.fn();
    const { getByLabelText } = render(
      <PlayButton title="Join" onPress={onPress} />,
    );
    fireEvent.press(getByLabelText('Join'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('ignores presses while loading or disabled', () => {
    const onPress = jest.fn();
    const { getByLabelText, rerender } = render(
      <PlayButton title="Join" onPress={onPress} loading />,
    );
    fireEvent.press(getByLabelText('Join'));
    rerender(<PlayButton title="Join" onPress={onPress} disabled />);
    fireEvent.press(getByLabelText('Join'));
    expect(onPress).not.toHaveBeenCalled();
  });
});
