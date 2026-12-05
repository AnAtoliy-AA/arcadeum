import React, { useCallback } from 'react';
import { Linking, StyleSheet, TouchableOpacity, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { useThemedStyles, type Palette } from '@/hooks/useThemedStyles';
import { useTranslation } from '@/lib/i18n';
import { getPrivacyLinks } from '@/lib/privacyLinks';

type LinkKey = 'policy' | 'manage' | 'deleteAccount';

/**
 * "Your privacy" block in mobile Settings. Data rights (export, marketing
 * choices, account deletion) are served by the web app; these entries open
 * the exact pages, which satisfies the App Store / Google Play requirement
 * that deletion can be started from inside the app.
 */
export function PrivacySection({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const links = getPrivacyLinks();

  const open = useCallback(
    (key: LinkKey) => {
      void Linking.openURL(links[key]);
    },
    [links],
  );

  const items: { key: LinkKey; label: string; danger?: boolean }[] = [
    { key: 'policy', label: t('settings.privacyPolicyLink') },
    ...(isAuthenticated
      ? [
          { key: 'manage' as const, label: t('settings.privacyManageData') },
          {
            key: 'deleteAccount' as const,
            label: t('settings.privacyDeleteAccount'),
            danger: true,
          },
        ]
      : []),
  ];

  return (
    <View style={styles.section} testID="settings-privacy-section">
      <ThemedText style={styles.sectionTitle}>
        {t('settings.privacyTitle')}
      </ThemedText>
      <ThemedText style={styles.sectionDescription}>
        {t('settings.privacyDescription')}
      </ThemedText>
      <View style={styles.list}>
        {items.map((item) => (
          <TouchableOpacity
            key={item.key}
            testID={`settings-privacy-${item.key}`}
            accessibilityRole="link"
            accessibilityLabel={item.label}
            accessibilityHint={t('settings.privacyOpensBrowser')}
            activeOpacity={0.85}
            onPress={() => open(item.key)}
            style={[styles.item, item.danger ? styles.itemDanger : null]}
          >
            <ThemedText
              style={[styles.itemText, item.danger ? styles.dangerText : null]}
            >
              {item.label}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    section: { gap: 12 },
    sectionTitle: { color: palette.text, fontSize: 20, fontWeight: '700' },
    sectionDescription: { color: palette.icon, fontSize: 14, lineHeight: 20 },
    list: { gap: 10 },
    item: {
      minHeight: 48,
      justifyContent: 'center',
      paddingHorizontal: 18,
      paddingVertical: 12,
      borderRadius: 14,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.icon,
      backgroundColor: palette.cardBackground,
    },
    itemDanger: { borderColor: palette.error },
    itemText: { color: palette.text, fontSize: 15, fontWeight: '600' },
    dangerText: { color: palette.error },
  });
