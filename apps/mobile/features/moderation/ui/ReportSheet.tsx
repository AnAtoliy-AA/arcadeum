import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ThemedButton } from '@/components/ui/ThemedButton';
import { useThemedStyles, type Palette } from '@/hooks/useThemedStyles';
import { useTranslation } from '@/lib/i18n';
import { moderationApi } from '../api';
import { classifyReportError } from '../lib/reportErrors';
import { useBlockedUsers, useModerationAuth } from '../hooks/useModeration';
import {
  MAX_REPORT_DETAILS,
  REPORT_REASONS,
  type ReportReason,
  type ReportTarget,
} from '../types';

type Result =
  | { kind: 'success'; reference: string; duplicate: boolean }
  | { kind: 'error'; message: string };

interface Props {
  target: ReportTarget | null;
  onClose: () => void;
}

/** Bottom-sheet style "Report" dialog, mirrors the web ReportDialog. */
export function ReportSheet({ target, onClose }: Props) {
  return (
    <Modal
      visible={target !== null}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      testID="report-sheet"
    >
      {target ? (
        <ReportForm
          key={`${target.targetType}:${target.targetId}`}
          target={target}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  );
}

function ReportForm({
  target,
  onClose,
}: {
  target: ReportTarget;
  onClose: () => void;
}) {
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const auth = useModerationAuth();
  const { block } = useBlockedUsers();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(false);
  const [pending, setPending] = useState(false);
  const [reasonError, setReasonError] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const title = target.subjectName
    ? t('moderation.report.title', { name: target.subjectName })
    : t('moderation.report.titleGeneric');

  const submit = async () => {
    if (!reason) {
      setReasonError(true);
      return;
    }
    setPending(true);
    setResult(null);
    try {
      const res = await moderationApi.createReport(auth, {
        targetType: target.targetType,
        targetId: target.targetId,
        roomId: target.roomId,
        reason,
        details: details.trim() || undefined,
      });
      if (alsoBlock && target.blockUserId) {
        await block.mutateAsync(target.blockUserId).catch(() => undefined);
      }
      setResult({
        kind: 'success',
        reference: res.reference,
        duplicate: res.duplicate,
      });
    } catch (err) {
      setResult({
        kind: 'error',
        message:
          classifyReportError(err) === 'limit'
            ? t('moderation.report.limit')
            : t('moderation.report.error'),
      });
    } finally {
      setPending(false);
    }
  };

  const done = result?.kind === 'success';

  return (
    <KeyboardAvoidingView
      style={styles.backdrop}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Pressable
        style={styles.scrim}
        onPress={onClose}
        accessibilityLabel={t('moderation.report.close')}
      />
      <View style={styles.sheet} accessibilityViewIsModal>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {done ? (
          <>
            <Text style={styles.success} testID="report-success">
              {result.duplicate
                ? t('moderation.report.duplicate', {
                    reference: result.reference,
                  })
                : t('moderation.report.success', {
                    reference: result.reference,
                  })}
            </Text>
            <ThemedButton
              title={t('moderation.report.close')}
              onPress={onClose}
              testID="report-done"
            />
          </>
        ) : (
          <ScrollView keyboardShouldPersistTaps="handled">
            <Text style={styles.intro}>{t('moderation.report.intro')}</Text>
            {target.preview ? (
              <View style={styles.preview}>
                <Text style={styles.label}>
                  {t('moderation.report.preview')}
                </Text>
                <Text style={styles.previewText} numberOfLines={3}>
                  {target.preview}
                </Text>
              </View>
            ) : null}
            <Text style={styles.label}>
              {t('moderation.report.reasonLabel')}
            </Text>
            <View style={styles.reasons}>
              {REPORT_REASONS.map((r) => {
                const selected = reason === r;
                return (
                  <Pressable
                    key={r}
                    testID={`report-reason-${r}`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setReason(r);
                      setReasonError(false);
                    }}
                    style={[styles.chip, selected ? styles.chipSelected : null]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selected ? styles.chipTextSelected : null,
                      ]}
                    >
                      {t(`moderation.reasons.${r}`)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {reasonError ? (
              <Text style={styles.error} testID="report-reason-error">
                {t('moderation.report.reasonRequired')}
              </Text>
            ) : null}
            <Text style={styles.label}>
              {t('moderation.report.detailsLabel')}
            </Text>
            <TextInput
              style={styles.input}
              value={details}
              onChangeText={setDetails}
              multiline
              maxLength={MAX_REPORT_DETAILS}
              placeholder={t('moderation.report.detailsHint', {
                max: MAX_REPORT_DETAILS,
              })}
              placeholderTextColor={styles.placeholder.color}
              testID="report-details"
            />
            {target.blockUserId ? (
              <View style={styles.blockRow}>
                <Text style={styles.blockLabel}>
                  {t('moderation.report.alsoBlock')}
                </Text>
                <Switch
                  value={alsoBlock}
                  onValueChange={setAlsoBlock}
                  testID="report-also-block"
                />
              </View>
            ) : null}
            {result?.kind === 'error' ? (
              <Text style={styles.error} testID="report-error">
                {result.message}
              </Text>
            ) : null}
            <View style={styles.actions}>
              <ThemedButton
                title={t('moderation.report.cancel')}
                variant="outline"
                onPress={onClose}
                style={styles.action}
              />
              <ThemedButton
                title={
                  pending
                    ? t('moderation.report.submitting')
                    : t('moderation.report.submit')
                }
                onPress={() => void submit()}
                disabled={pending}
                style={styles.action}
                testID="report-submit"
              />
            </View>
          </ScrollView>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

function createStyles(palette: Palette) {
  return StyleSheet.create({
    backdrop: { flex: 1, justifyContent: 'flex-end' },
    scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.55)' },
    sheet: {
      maxHeight: '88%',
      backgroundColor: palette.cardBackground,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 20,
      gap: 12,
    },
    title: { color: palette.text, fontSize: 20, fontWeight: '700' },
    intro: {
      color: palette.icon,
      fontSize: 14,
      lineHeight: 20,
      marginBottom: 12,
    },
    label: {
      color: palette.text,
      fontSize: 14,
      fontWeight: '600',
      marginTop: 8,
    },
    preview: {
      borderRadius: 12,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.icon,
      padding: 10,
      marginBottom: 4,
    },
    previewText: { color: palette.text, fontSize: 14, marginTop: 4 },
    reasons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
    chip: {
      minHeight: 40,
      justifyContent: 'center',
      paddingHorizontal: 14,
      borderRadius: 999,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.icon,
    },
    chipSelected: { backgroundColor: palette.tint, borderColor: palette.tint },
    chipText: { color: palette.text, fontSize: 14 },
    chipTextSelected: { color: palette.background, fontWeight: '600' },
    input: {
      minHeight: 80,
      marginTop: 8,
      borderRadius: 12,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: palette.icon,
      padding: 12,
      color: palette.text,
      textAlignVertical: 'top',
    },
    placeholder: { color: palette.icon },
    blockRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 12,
      gap: 12,
    },
    blockLabel: { color: palette.text, fontSize: 14, flex: 1 },
    error: { color: palette.error, fontSize: 14, marginTop: 8 },
    success: { color: palette.text, fontSize: 15, lineHeight: 22 },
    actions: { flexDirection: 'row', gap: 10, marginTop: 16 },
    action: { flex: 1 },
  });
}
