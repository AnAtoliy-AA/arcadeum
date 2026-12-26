import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/** Same stops as the `play` variant of the web `@arcadeum/ui` Button. */
export const PLAY_GRADIENT = ['#ffe866', '#ff9500'] as const;
export const PLAY_TEXT_COLOR = '#1a1a1a';
export const PLAY_SHADOW_COLOR = 'rgba(255,165,0,0.7)';

interface Props extends Omit<TouchableOpacityProps, 'style' | 'children'> {
  title: string;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Gold primary "play" action (Play now, Create room, Join, Start). One per
 * view. Dark text on the gold gradient gives high contrast in both themes.
 */
export const PlayButton: React.FC<Props> = ({
  title,
  loading,
  icon,
  disabled,
  style,
  ...touchable
}) => {
  const inactive = Boolean(disabled || loading);
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: Boolean(loading) }}
      {...touchable}
      disabled={inactive}
      style={[styles.shadow, inactive ? styles.inactive : null, style]}
    >
      <LinearGradient
        colors={PLAY_GRADIENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {loading ? (
          <ActivityIndicator size="small" color={PLAY_TEXT_COLOR} />
        ) : (
          <View style={styles.row}>
            {icon}
            <Text style={styles.text}>{title}</Text>
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  shadow: {
    borderRadius: 12,
    shadowColor: '#ff9500',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 4,
  },
  inactive: { opacity: 0.5 },
  gradient: {
    minHeight: 44,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.35)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { color: PLAY_TEXT_COLOR, fontWeight: '800', fontSize: 15 },
});
