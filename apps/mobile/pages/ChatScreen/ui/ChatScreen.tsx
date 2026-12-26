import React from 'react';
import { GiftedChat, type IMessage } from 'react-native-gifted-chat';
import { Alert, View, StyleSheet, ActivityIndicator } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { ThemedText } from '@/components/ThemedText';
import { ChatParams } from '../model/types';
import { useChat } from '../model/useChat';
import { useThemedStyles, Palette } from '@/hooks/useThemedStyles';
import { useSessionScreenGate } from '@/hooks/useSessionScreenGate';
import { useSessionTokens } from '@/stores/sessionTokens';
import { useTranslation } from '@/lib/i18n';
import { useBlockedUsers } from '@/features/moderation/hooks/useModeration';
import { ReportSheet } from '@/features/moderation/ui/ReportSheet';
import type { ReportTarget } from '@/features/moderation/types';

export default function ChatScreen() {
  const styles = useThemedStyles(createStyles);
  const params = useLocalSearchParams<ChatParams>();
  const { tokens } = useSessionTokens();
  const insets = useSafeAreaInsets();
  const rawChatId = Array.isArray(params.chatId)
    ? params.chatId[0]
    : params.chatId;
  const rawReceiverIds = params.receiverIds;
  const conversationTitle = Array.isArray(params.title)
    ? params.title[0]
    : params.title;

  const currentUserId = tokens.userId ?? '';
  const currentDisplayName =
    tokens.displayName ?? tokens.username ?? tokens.email ?? null;
  const giftedUserId = currentUserId || 'local-user';
  const giftedUserName = currentDisplayName ?? giftedUserId;

  const { messages, onSend, isConnected } = useChat({
    chatId: rawChatId ?? '',
    currentUserId,
    currentUsername: currentDisplayName,
    receiverIds: rawReceiverIds,
  });
  const { shouldBlock } = useSessionScreenGate({
    whenUnauthenticated: '/auth',
    enableOn: ['web'],
    blockWhenUnauthenticated: true,
  });
  const { t } = useTranslation();
  const { blockedIds, block } = useBlockedUsers();
  const [reportTarget, setReportTarget] = React.useState<ReportTarget | null>(
    null,
  );

  const visibleMessages = React.useMemo(
    () =>
      messages.map((m) =>
        blockedIds.has(String(m.user._id))
          ? {
              ...m,
              text: t('moderation.chat.hiddenBlocked'),
              user: { ...m.user, name: t('moderation.chat.hiddenBlocked') },
            }
          : m,
      ),
    [messages, blockedIds, t],
  );

  const confirmBlock = (userId: string, name: string) => {
    Alert.alert(
      t('moderation.block.confirmTitle', { name }),
      t('moderation.block.confirmBody'),
      [
        { text: t('moderation.block.cancel'), style: 'cancel' },
        {
          text: t('moderation.block.confirm'),
          style: 'destructive',
          onPress: () =>
            block.mutate(userId, {
              onSuccess: () =>
                Alert.alert(t('moderation.block.done', { name })),
              onError: () => Alert.alert(t('moderation.block.error')),
            }),
        },
      ],
    );
  };

  // Long-press a message from someone else to report the message or block them.
  const onLongPressMessage = (_context: unknown, message: IMessage) => {
    const senderId = String(message.user._id);
    if (senderId === currentUserId || blockedIds.has(senderId)) return;
    const name = message.user.name ?? senderId;
    Alert.alert(t('moderation.messageMenu.title', { name }), undefined, [
      {
        text: t('moderation.report.action'),
        onPress: () =>
          setReportTarget({
            targetType: 'chat_message',
            targetId: String(message._id),
            subjectName: name,
            preview: message.text,
            blockUserId: senderId,
          }),
      },
      {
        text: t('moderation.block.action'),
        style: 'destructive',
        onPress: () => confirmBlock(senderId, name),
      },
      { text: t('moderation.block.cancel'), style: 'cancel' },
    ]);
  };

  if (shouldBlock) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <View
          style={[styles.loadingContainer, { paddingBottom: insets.bottom }]}
        >
          <ActivityIndicator size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (!rawChatId) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <View
          style={[styles.loadingContainer, { paddingBottom: insets.bottom }]}
        >
          <ThemedText style={styles.statusText}>
            {t('chat.notFound')}
          </ThemedText>
        </View>
      </SafeAreaView>
    );
  }

  if (!currentUserId) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <View
          style={[styles.loadingContainer, { paddingBottom: insets.bottom }]}
        >
          <ActivityIndicator size="large" />
        </View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <View style={[styles.container, { paddingBottom: insets.bottom }]}>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusCircle,
              {
                backgroundColor: isConnected
                  ? styles.statusCircleConnected.backgroundColor
                  : styles.statusCircleDisconnected.backgroundColor,
              },
            ]}
          />
          <ThemedText style={styles.statusText}>
            {isConnected
              ? t('chat.status.connected')
              : t('chat.status.connecting')}
          </ThemedText>
        </View>
        {conversationTitle && (
          <ThemedText style={styles.chatTitle} numberOfLines={2}>
            {conversationTitle}
          </ThemedText>
        )}
        <GiftedChat
          messages={visibleMessages}
          onLongPress={onLongPressMessage}
          onSend={onSend}
          user={{
            _id: giftedUserId,
            name: giftedUserName,
          }}
          showUserAvatar
          renderUsernameOnMessage
        />
      </View>
      <ReportSheet
        target={reportTarget}
        onClose={() => setReportTarget(null)}
      />
    </SafeAreaView>
  );
}

function createStyles(palette: Palette) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.background,
    },
    container: {
      flex: 1,
      backgroundColor: palette.background,
      paddingTop: 12,
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
      marginLeft: 12,
    },
    statusCircle: {
      width: 12,
      height: 12,
      borderRadius: 6,
      marginRight: 8,
    },
    statusCircleConnected: {
      backgroundColor: palette.statusConnected,
    },
    statusCircleDisconnected: {
      backgroundColor: palette.statusDisconnected,
    },
    statusText: {
      fontSize: 16,
      color: palette.text,
    },
    chatTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: palette.text,
      marginHorizontal: 16,
      marginBottom: 8,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: palette.background,
      paddingTop: 12,
    },
  });
}
