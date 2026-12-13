import React, { useCallback, useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { useSessionTokens } from '@/stores/sessionTokens';
import { useTranslation } from '@/lib/i18n';
import { getAppName } from '@/lib/appInfo';
import { ThemedButton } from '@/components/ui/ThemedButton';
import { useThemedStyles, type Palette } from '@/hooks/useThemedStyles';
import { declareAge, fetchAgeStatus, type AgeStatus } from '../api/ageApi';
import { parseBirth } from '../lib/age';
import { BirthInputs, EMPTY_BIRTH, type BirthInputValue } from './BirthInputs';

/**
 * Blocking one-time prompt for signed-in accounts without a birth date.
 * It cannot be dismissed: answer or sign out.
 */
export function AgePromptHost() {
  const { tokens, refreshTokens, clearTokens } = useSessionTokens();
  const { t } = useTranslation();
  const styles = useThemedStyles(createStyles);
  const [status, setStatus] = useState<AgeStatus | null>(null);
  const [value, setValue] = useState<BirthInputValue>(EMPTY_BIRTH);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);
  const accessToken = tokens.accessToken;
  const userId = tokens.userId;

  useEffect(() => {
    let cancelled = false;
    if (!accessToken || !userId) {
      setStatus(null);
      return;
    }
    fetchAgeStatus({ accessToken, refreshTokens })
      .then((s) => {
        if (!cancelled) setStatus(s);
      })
      .catch(() => {
        // Unknown status: the backend still enforces the restrictions.
        if (!cancelled) setStatus(null);
      });
    return () => {
      cancelled = true;
    };
    // refreshTokens identity changes with tokens; key on the user only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken, userId]);

  const dob = parseBirth(value.year, value.month);

  const submit = useCallback(async () => {
    setTouched(true);
    if (!dob || !accessToken) return;
    setSubmitting(true);
    setFailed(false);
    try {
      setStatus(await declareAge({ accessToken, refreshTokens }, dob));
    } catch {
      setFailed(true);
    } finally {
      setSubmitting(false);
    }
  }, [dob, accessToken, refreshTokens]);

  if (!status) return null;
  const locked = status.band === 'under_minimum';
  if (status.declared && !locked) return null;

  const error =
    touched && !dob
      ? t('ageGate.required')
      : failed
        ? t('ageGate.error')
        : null;

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={() => undefined}
      testID="age-prompt-modal"
    >
      <View style={styles.backdrop}>
        <View style={styles.card} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">
            {locked ? t('ageGate.lockedTitle') : t('ageGate.promptTitle')}
          </Text>
          <Text style={styles.body}>
            {locked
              ? t('ageGate.lockedBody', {
                  age: status.minimumAge,
                  appName: getAppName(),
                })
              : t('ageGate.promptBody', { appName: getAppName() })}
          </Text>
          {!locked && (
            <>
              <BirthInputs
                value={value}
                onChange={setValue}
                disabled={submitting}
                error={error}
                testIdPrefix="age-prompt"
              />
              <ThemedButton
                title={
                  submitting ? t('ageGate.submitting') : t('ageGate.submit')
                }
                onPress={() => void submit()}
                disabled={submitting}
                testID="age-prompt-submit"
              />
            </>
          )}
          <ThemedButton
            title={t('ageGate.signOut')}
            variant="outline"
            onPress={() => void clearTokens()}
            disabled={submitting}
            testID="age-prompt-sign-out"
          />
        </View>
      </View>
    </Modal>
  );
}

function createStyles(palette: Palette) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.6)',
      justifyContent: 'center',
      padding: 16,
    },
    card: {
      backgroundColor: palette.cardBackground,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: palette.cardBorder,
      padding: 20,
      gap: 14,
    },
    title: { fontSize: 18, fontWeight: '700', color: palette.text },
    body: { fontSize: 14, lineHeight: 20, color: palette.icon },
  });
}
