import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/ThemedText';
import { useThemedStyles, type Palette } from '@/hooks/useThemedStyles';
import { useTranslation } from '@/lib/i18n';
import { LICENSES, type LicenseEntry } from '@/lib/licenses.generated';

/** In-app list of the open-source packages the app ships with. */
export default function LicensesScreen() {
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <FlatList<LicenseEntry>
        data={LICENSES as LicenseEntry[]}
        keyExtractor={(item) => item.name}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <ThemedText style={styles.title} accessibilityRole="header">
              {t('moderation.licenses.title')}
            </ThemedText>
            <ThemedText style={styles.description}>
              {t('moderation.licenses.description')}
            </ThemedText>
          </View>
        }
        ListEmptyComponent={
          <ThemedText style={styles.description}>
            {t('moderation.licenses.empty')}
          </ThemedText>
        }
        renderItem={({ item }) => (
          <View
            style={styles.row}
            accessible
            accessibilityLabel={`${item.name} ${item.version}, ${item.license}`}
          >
            <View style={styles.rowText}>
              <ThemedText style={styles.name}>{item.name}</ThemedText>
              <ThemedText style={styles.version}>{item.version}</ThemedText>
            </View>
            <ThemedText style={styles.license}>{item.license}</ThemedText>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: palette.background },
    content: { padding: 16, gap: 8 },
    header: { gap: 8, marginBottom: 8 },
    title: { color: palette.text, fontSize: 22, fontWeight: '700' },
    description: { color: palette.icon, fontSize: 14, lineHeight: 20 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      padding: 14,
      borderRadius: 14,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.icon,
      backgroundColor: palette.cardBackground,
    },
    rowText: { flex: 1 },
    name: { color: palette.text, fontSize: 15, fontWeight: '600' },
    version: { color: palette.icon, fontSize: 12 },
    license: { color: palette.tint, fontSize: 13, fontWeight: '600' },
  });
