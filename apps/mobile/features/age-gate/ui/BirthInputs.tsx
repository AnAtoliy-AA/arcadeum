import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTranslation } from '@/lib/i18n';
import { useThemedStyles, type Palette } from '@/hooks/useThemedStyles';

export interface BirthInputValue {
  year: string;
  month: number | null;
}

export const EMPTY_BIRTH: BirthInputValue = { year: '', month: null };

interface Props {
  value: BirthInputValue;
  onChange: (value: BirthInputValue) => void;
  disabled?: boolean;
  error?: string | null;
  testIdPrefix?: string;
}

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

/**
 * Neutral month + year of birth: nothing selected by default and no hint
 * about which answer is accepted.
 */
export function BirthInputs({
  value,
  onChange,
  disabled,
  error,
  testIdPrefix = 'age',
}: Props) {
  const { t } = useTranslation();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.container}>
      <Text style={styles.legend} accessibilityRole="header">
        {t('ageGate.legend')}
      </Text>
      <Text style={styles.label}>{t('ageGate.month')}</Text>
      <View style={styles.months} accessibilityRole="radiogroup">
        {MONTHS.map((m) => {
          const selected = value.month === m;
          return (
            <Pressable
              key={m}
              testID={`${testIdPrefix}-month-${m}`}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled }}
              accessibilityLabel={`${t('ageGate.month')} ${m}`}
              disabled={disabled}
              onPress={() => onChange({ ...value, month: m })}
              style={[styles.month, selected && styles.monthSelected]}
            >
              <Text
                style={[styles.monthText, selected && styles.monthTextSelected]}
              >
                {String(m).padStart(2, '0')}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.label}>{t('ageGate.year')}</Text>
      <TextInput
        testID={`${testIdPrefix}-year`}
        accessibilityLabel={t('ageGate.year')}
        keyboardType="number-pad"
        maxLength={4}
        editable={!disabled}
        placeholder={t('ageGate.yearPlaceholder')}
        value={value.year}
        onChangeText={(text) =>
          onChange({ ...value, year: text.replace(/\D/g, '') })
        }
        style={styles.input}
      />
      <Text style={styles.hint}>{t('ageGate.hint')}</Text>
      {error ? (
        <Text
          style={styles.error}
          accessibilityRole="alert"
          testID={`${testIdPrefix}-error`}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

function createStyles(palette: Palette) {
  return StyleSheet.create({
    container: { gap: 8 },
    legend: { fontSize: 15, fontWeight: '700', color: palette.text },
    label: { fontSize: 13, color: palette.icon },
    months: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    month: {
      minWidth: 44,
      minHeight: 44,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: palette.cardBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    monthSelected: { backgroundColor: palette.tint, borderColor: palette.tint },
    monthText: { color: palette.text, fontSize: 14 },
    monthTextSelected: { color: palette.background, fontWeight: '700' },
    input: {
      minHeight: 44,
      borderWidth: 1,
      borderColor: palette.cardBorder,
      borderRadius: 10,
      paddingHorizontal: 12,
      color: palette.text,
    },
    hint: { fontSize: 12, color: palette.icon },
    error: { fontSize: 13, color: palette.error },
  });
}
