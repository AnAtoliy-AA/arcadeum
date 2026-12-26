import React, { useCallback } from 'react';
import { Linking, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/ThemedText';
import { useThemedStyles, type Palette } from '@/hooks/useThemedStyles';
import { useTranslation } from '@/lib/i18n';
import { getSafetyLinks, type SafetyLinks } from '@/lib/privacyLinks';

type WebKey = keyof SafetyLinks;

/**
 * "Safety and legal" block in mobile Settings: report illegal content (DSA),
 * moderation decisions, Terms, Privacy, cookies, legal notice and the in-app
 * open-source licences screen. Store review expects these inside the app.
 */
export function SafetySection({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const router = useRouter();
  const links = getSafetyLinks();

  const open = useCallback(
    (key: WebKey) => {
      void Linking.openURL(links[key]);
    },
    [links],
  );

  const webItems: { key: WebKey; label: string }[] = [
    { key: 'reportContent', label: t('moderation.safety.reportContent') },
    ...(isAuthenticated
      ? [
          {
            key: 'moderationCenter' as const,
            label: t('moderation.safety.moderationCenter'),
          },
        ]
      : []),
    { key: 'dsa', label: t('moderation.safety.dsa') },
    { key: 'terms', label: t('moderation.safety.terms') },
    { key: 'privacy', label: t('moderation.safety.privacy') },
    { key: 'cookies', label: t('moderation.safety.cookies') },
    { key: 'legalNotice', label: t('moderation.safety.legalNotice') },
  ];

  return (
    <View style={styles.section} testID="settings-safety-section">
      <ThemedText style={styles.sectionTitle}>
        {t('moderation.safety.title')}
      </ThemedText>
      <ThemedText style={styles.sectionDescription}>
        {t('moderation.safety.description')}
      </ThemedText>
      <View style={styles.list}>
        {webItems.map((item) => (
          <TouchableOpacity
            key={item.key}
            testID={`settings-safety-${item.key}`}
            accessibilityRole="link"
            accessibilityLabel={item.label}
            accessibilityHint={t('settings.privacyOpensBrowser')}
            activeOpacity={0.85}
            onPress={() => open(item.key)}
            style={styles.item}
          >
            <ThemedText style={styles.itemText}>{item.label}</ThemedText>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          testID="settings-safety-licenses"
          accessibilityRole="button"
          accessibilityLabel={t('moderation.safety.licenses')}
          activeOpacity={0.85}
          onPress={() => router.push('/licenses')}
          style={styles.item}
        >
          <ThemedText style={styles.itemText}>
            {t('moderation.safety.licenses')}
          </ThemedText>
        </TouchableOpacity>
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
    itemText: { color: palette.text, fontSize: 15, fontWeight: '600' },
  });
