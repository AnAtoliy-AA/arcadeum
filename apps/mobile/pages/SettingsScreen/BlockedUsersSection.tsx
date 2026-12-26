import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { useThemedStyles, type Palette } from '@/hooks/useThemedStyles';
import { useTranslation } from '@/lib/i18n';
import { useBlockedUsers } from '@/features/moderation/hooks/useModeration';

/** Lists the people the signed-in user blocked, with an Unblock action. */
export function BlockedUsersSection() {
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const { blocked, isLoading, isError, refetch, unblock } = useBlockedUsers();

  return (
    <View style={styles.section} testID="settings-blocked-section">
      <ThemedText style={styles.sectionTitle}>
        {t('moderation.blockedUsers.title')}
      </ThemedText>
      <ThemedText style={styles.sectionDescription}>
        {t('moderation.blockedUsers.description')}
      </ThemedText>
      {isLoading ? (
        <ActivityIndicator
          accessibilityLabel={t('moderation.blockedUsers.loading')}
        />
      ) : isError ? (
        <View style={styles.row}>
          <ThemedText style={styles.error}>
            {t('moderation.blockedUsers.error')}
          </ThemedText>
          <TouchableOpacity
            onPress={() => void refetch()}
            accessibilityRole="button"
            testID="settings-blocked-retry"
          >
            <ThemedText style={styles.action}>
              {t('moderation.blockedUsers.retry')}
            </ThemedText>
          </TouchableOpacity>
        </View>
      ) : blocked.length === 0 ? (
        <ThemedText style={styles.empty} testID="settings-blocked-empty">
          {t('moderation.blockedUsers.empty')}
        </ThemedText>
      ) : (
        blocked.map((user) => (
          <View key={user.id} style={styles.row}>
            <ThemedText style={styles.name} numberOfLines={1}>
              {user.displayName ??
                user.username ??
                t('moderation.blockedUsers.unknownUser')}
            </ThemedText>
            <TouchableOpacity
              onPress={() => unblock.mutate(user.id)}
              disabled={unblock.isPending}
              accessibilityRole="button"
              testID={`settings-unblock-${user.id}`}
            >
              <ThemedText style={styles.action}>
                {t('moderation.blockedUsers.unblock')}
              </ThemedText>
            </TouchableOpacity>
          </View>
        ))
      )}
      {unblock.isError ? (
        <ThemedText style={styles.error}>
          {t('moderation.blockedUsers.unblockError')}
        </ThemedText>
      ) : null}
    </View>
  );
}

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    section: { gap: 12 },
    sectionTitle: { color: palette.text, fontSize: 20, fontWeight: '700' },
    sectionDescription: { color: palette.icon, fontSize: 14, lineHeight: 20 },
    row: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingHorizontal: 18,
      borderRadius: 14,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.icon,
      backgroundColor: palette.cardBackground,
    },
    name: { color: palette.text, fontSize: 15, flex: 1 },
    action: {
      color: palette.tint,
      fontSize: 15,
      fontWeight: '600',
      padding: 8,
    },
    empty: { color: palette.icon, fontSize: 14 },
    error: { color: palette.error, fontSize: 14, flexShrink: 1 },
  });
