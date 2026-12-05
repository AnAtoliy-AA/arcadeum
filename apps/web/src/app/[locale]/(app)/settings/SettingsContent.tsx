'use client';

import { useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';

import { useLanguage, formatMessage } from '@/shared/i18n';
import { useThemeController } from '@/app/theme/ThemeContext';
import { useHapticsSetting } from '@/shared/hooks/useHapticsSetting';
import { useSoundSetting } from '@/shared/hooks/useSoundSetting';
import { useAudioCuesSetting } from '@/shared/hooks/useAudioCuesSetting';
import { useMusicSetting } from '@/shared/hooks/useMusicSetting';
import { useShowRulesOnRoomEntry } from '@/shared/hooks/useShowRulesOnRoomEntry';
import { useVisionModeSetting } from '@/shared/hooks/useVisionModeSetting';
import { VISION_OPTION_CODES, VISION_MODE_FALLBACKS } from './visionOptions';
import type { VisionMode } from '@/shared/lib/colorblind';
import { SUPPORTED_LOCALES, type Locale } from '@/shared/i18n';
import type { ThemePreference } from '@/shared/config/theme';
import { PageLayout } from '@arcadeum/ui/components/PageLayout/PageLayout';
import { PageTitle } from '@arcadeum/ui/components/PageTitle/PageTitle';
import { Section } from '@arcadeum/ui/components/Section/Section';
import { Container } from '@arcadeum/ui/components/Container/Container';
import { useSessionTokens } from '@/entities/session/model/useSessionTokens';
import { appConfig } from '@/shared/config/app-config';

import {
  OptionList,
  PillGroup,
  AccountStatus,
  AccountActions,
  AccountActionItem,
  ToggleRow,
  ToggleLabel,
  ToggleInput,
  VersionText,
} from './styles';

import { Button } from '@arcadeum/ui/components/Button/Button';
import { LinkButton } from '@arcadeum/ui/components/Button/LinkButton';
import { OptionCard } from '@/shared/ui/OptionCard/OptionCard';
import { BlockedUsersSection } from './BlockedUsersSection';
import { ModerationCenterLink } from '@/features/moderation/ui/ModerationCenterLink';
import { NotificationSettingsSection } from '@/features/notifications/NotificationSettingsSection';
import { InstallAppCta } from '@/widgets/install-app';
import { OfflineDownloadsSection } from '@/features/offline-download/ui/OfflineDownloadsSection';
import { PrivacySettingsSection } from '@/features/privacy/ui/PrivacySettingsSection';

type DownloadConfig = {
  title: string;
  description: string;
  iosLabel: string;
  androidLabel: string;
  iosHref?: string;
  androidHref?: string;
};

export type SettingsContentProps = {
  appName: string;
  downloads: DownloadConfig;
  supportCta: {
    href: string;
    label: string;
  };
  description: string;
};

const SETTINGS_TITLE_FALLBACK = 'Settings';
const APPEARANCE_TITLE_FALLBACK = 'Appearance';
const APPEARANCE_DESCRIPTION_TEMPLATE =
  'Choose a theme to use across the {appName} web experience.';
const LANGUAGE_TITLE_FALLBACK = 'Language';
const LANGUAGE_DESCRIPTION_FALLBACK =
  'Interface translations are a work in progress. Save your preference for upcoming updates.';
const ACCOUNT_TITLE_FALLBACK = 'Account';
const ACCOUNT_DESCRIPTION_FALLBACK =
  'Web sign-in is rolling out soon. In the meantime, manage your subscriptions via the dashboard or continue in the mobile app.';
const ACCOUNT_STATUS_FALLBACK = 'You are browsing as a guest.';
const ACCOUNT_PRIMARY_CTA_FALLBACK = 'Go to sign-in';

const DEFAULT_THEME_OPTIONS: Array<{
  code: ThemePreference;
  label: string;
  description: string;
}> = [
  {
    code: 'system',
    label: 'Match system appearance',
    description: 'Follow your operating system preference automatically.',
  },
  {
    code: 'light',
    label: 'Light',
    description: 'Bright neutrals with airy surfaces and subtle gradients.',
  },
  {
    code: 'dark',
    label: 'Dark',
    description: 'Contemporary midnight palette ideal for low-light play.',
  },
  {
    code: 'neonLight',
    label: 'Neon Light',
    description: 'Arcade-inspired glow with luminous panels and neon edges.',
  },
  {
    code: 'neonDark',
    label: 'Neon Dark',
    description: 'High-contrast vaporwave styling for dramatic game tables.',
  },
  {
    code: 'violetDark',
    label: 'Violet Dark',
    description: 'Deep violet-black with lavender glass and purple glow.',
  },
  {
    code: 'violetLight',
    label: 'Violet Light',
    description: 'Soft lavender-white with crisp violet accents.',
  },
  {
    code: 'tealDark',
    label: 'Teal Dark',
    description: 'Deep teal-black with mint glass and ocean glow.',
  },
  {
    code: 'tealLight',
    label: 'Teal Light',
    description: 'Fresh teal-white with clean emerald accents.',
  },
];

const LANGUAGE_LABELS: Record<Locale, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  ru: 'Русский',
  by: 'Беларуская',
};

export default function SettingsContent({
  appName,
  supportCta,
}: SettingsContentProps) {
  const { themePreference, setThemePreference } = useThemeController();
  const { hapticsEnabled, setHapticsEnabled } = useHapticsSetting();
  const { soundEnabled, setSoundEnabled } = useSoundSetting();
  const { audioCuesEnabled, setAudioCuesEnabled } = useAudioCuesSetting();
  const { musicEnabled, setMusicEnabled } = useMusicSetting();
  const { showRulesOnRoomEntry, setShowRulesOnRoomEntry } =
    useShowRulesOnRoomEntry();
  const { visionMode, setVisionMode } = useVisionModeSetting();
  const { locale, setLocale, messages } = useLanguage();

  const settingsCopy = messages.settings ?? {};
  const { snapshot } = useSessionTokens();
  const { appVersion } = appConfig;
  const router = useRouter();

  const pageTitle = settingsCopy.title ?? SETTINGS_TITLE_FALLBACK;

  const fallbackAppearanceDescription =
    formatMessage(APPEARANCE_DESCRIPTION_TEMPLATE, { appName }) ??
    APPEARANCE_DESCRIPTION_TEMPLATE.replace('{appName}', appName);
  const appearanceTitle =
    settingsCopy.appearanceTitle ?? APPEARANCE_TITLE_FALLBACK;
  const appearanceDescription =
    formatMessage(settingsCopy.appearanceDescription, { appName }) ??
    fallbackAppearanceDescription;

  const themeOptions = useMemo(
    () =>
      DEFAULT_THEME_OPTIONS.map((option) => {
        const override = settingsCopy.themeOptions?.[option.code];
        const descriptionOverride =
          formatMessage(override?.description, { appName }) ??
          option.description;
        return {
          ...option,
          label: override?.label ?? option.label,
          description: descriptionOverride,
        };
      }),
    [appName, settingsCopy.themeOptions],
  );

  const languageTitle = settingsCopy.languageTitle ?? LANGUAGE_TITLE_FALLBACK;
  const languageDescription =
    settingsCopy.languageDescription ?? LANGUAGE_DESCRIPTION_FALLBACK;

  const accountTitle = settingsCopy.accountTitle ?? ACCOUNT_TITLE_FALLBACK;
  const accountDescription =
    formatMessage(settingsCopy.accountDescription, { appName }) ??
    ACCOUNT_DESCRIPTION_FALLBACK;
  const accountStatus = snapshot.email
    ? snapshot.email
    : (settingsCopy.accountGuestStatus ?? ACCOUNT_STATUS_FALLBACK);
  const accountPrimaryCta = snapshot.email
    ? 'Logout'
    : (settingsCopy.accountPrimaryCta ?? ACCOUNT_PRIMARY_CTA_FALLBACK);
  const accountSupportLabel =
    settingsCopy.accountSupportCtaLabel ?? supportCta.label;

  const handleAccountAction = useCallback(async () => {
    if (snapshot.email) {
      const [{ useSessionStore }, { logoutSession }] = await Promise.all([
        import('@/entities/session/store/sessionStore'),
        import('@/entities/session/api/authApi'),
      ]);
      await logoutSession().catch(() => {});
      useSessionStore.getState().clearTokens();
      window.location.replace('/');
    } else {
      router.push('/auth');
    }
  }, [snapshot.email, router]);

  const gameplayTitle = settingsCopy.gameplayTitle ?? 'Gameplay';
  const gameplayDescription =
    settingsCopy.gameplayDescription ?? 'Customize your in-game experience.';
  const hapticsLabel = settingsCopy.hapticsLabel ?? 'Haptic Feedback';
  const audioCuesLabel = settingsCopy.audioCuesLabel ?? 'Audio Cues';
  const showRulesLabel =
    settingsCopy.showRulesLabel ?? 'Show rules on room entry';

  const accessibilityTitle = settingsCopy.accessibilityTitle ?? 'Accessibility';
  const accessibilityDescription =
    settingsCopy.accessibilityDescription ??
    'Adjust game colors for your color vision.';
  const visionOptions = useMemo(
    () =>
      VISION_OPTION_CODES.map((code) => ({
        code,
        label:
          settingsCopy.visionOptions?.[code]?.label ??
          VISION_MODE_FALLBACKS[code].label,
        description:
          settingsCopy.visionOptions?.[code]?.description ??
          VISION_MODE_FALLBACKS[code].description,
      })),
    [settingsCopy.visionOptions],
  );

  const aboutTitle = settingsCopy.aboutTitle ?? 'About';
  const aboutDescription =
    settingsCopy.aboutDescription ??
    'Application information and version details.';
  const versionLabel = settingsCopy.versionLabel ?? 'Version';

  const handleThemeSelect = useCallback(
    (code: ThemePreference) => {
      setThemePreference(code);
    },
    [setThemePreference],
  );

  const handleVisionSelect = useCallback(
    (code: VisionMode) => {
      setVisionMode(code);
    },
    [setVisionMode],
  );

  const handleToggleSound = useCallback(() => {
    setSoundEnabled(!soundEnabled);
  }, [setSoundEnabled, soundEnabled]);

  const handleToggleAudioCues = useCallback(() => {
    setAudioCuesEnabled(!audioCuesEnabled);
  }, [setAudioCuesEnabled, audioCuesEnabled]);

  const handleToggleHaptics = useCallback(() => {
    setHapticsEnabled(!hapticsEnabled);
  }, [setHapticsEnabled, hapticsEnabled]);

  const handleToggleShowRules = useCallback(() => {
    setShowRulesOnRoomEntry(!showRulesOnRoomEntry);
  }, [setShowRulesOnRoomEntry, showRulesOnRoomEntry]);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled(!musicEnabled);
  }, [setMusicEnabled, musicEnabled]);

  const languageGroupLabel = languageTitle;

  const languageOptions = useMemo(
    () =>
      SUPPORTED_LOCALES.map((code) => ({
        code,
        label: LANGUAGE_LABELS[code],
      })),
    [],
  );

  return (
    <>
      <PageLayout>
        <Container
          size="lg"
          className="py-6 flex flex-col gap-8"
          data-current-locale={locale}
        >
          <PageTitle size="xl" gradient>
            {pageTitle}
          </PageTitle>

          <Section title={appearanceTitle} description={appearanceDescription}>
            <OptionList key={themePreference}>
              {themeOptions.map((option) => (
                <OptionCard
                  key={option.code}
                  data-testid={`theme-${option.code}`}
                  isActive={themePreference === option.code}
                  onClick={() => handleThemeSelect(option.code)}
                  label={option.label}
                  description={option.description}
                />
              ))}
            </OptionList>
          </Section>

          <Section title={languageTitle} description={languageDescription}>
            <PillGroup role="group" aria-label={languageGroupLabel}>
              {languageOptions.map((option) => (
                <Button
                  key={option.code}
                  data-testid={`lang-btn-${option.code}`}
                  active={locale === option.code}
                  aria-pressed={locale === option.code ? 'true' : 'false'}
                  variant={locale === option.code ? 'primary' : 'secondary'}
                  size="md"
                  className="min-w-[90px]"
                  onClick={() => setLocale(option.code)}
                >
                  {option.label}
                </Button>
              ))}
            </PillGroup>
          </Section>

          <Section
            title={accessibilityTitle}
            description={accessibilityDescription}
          >
            <PillGroup role="group" aria-label={accessibilityTitle}>
              {visionOptions.map((option) => (
                <Button
                  key={option.code}
                  data-testid={`vision-${option.code}`}
                  active={visionMode === option.code}
                  aria-pressed={visionMode === option.code ? 'true' : 'false'}
                  variant={visionMode === option.code ? 'primary' : 'secondary'}
                  size="md"
                  title={option.description}
                  onClick={() => handleVisionSelect(option.code)}
                >
                  {option.label}
                </Button>
              ))}
            </PillGroup>
          </Section>

          <Section title={gameplayTitle} description={gameplayDescription}>
            <ToggleRow data-testid="sound-row" onClick={handleToggleSound}>
              <ToggleLabel>{settingsCopy.soundLabel ?? 'Sound'}</ToggleLabel>
              <ToggleInput
                type="checkbox"
                checked={soundEnabled}
                readOnly
                aria-label={settingsCopy.soundLabel ?? 'Sound'}
              />
            </ToggleRow>
            <ToggleRow
              data-testid="audio-cues-row"
              onClick={handleToggleAudioCues}
            >
              <ToggleLabel>{audioCuesLabel}</ToggleLabel>
              <ToggleInput
                type="checkbox"
                checked={audioCuesEnabled}
                readOnly
                aria-label={audioCuesLabel}
              />
            </ToggleRow>
            <ToggleRow data-testid="music-row" onClick={handleToggleMusic}>
              <ToggleLabel>{settingsCopy.musicLabel ?? 'Music'}</ToggleLabel>
              <ToggleInput
                type="checkbox"
                checked={musicEnabled}
                readOnly
                aria-label={settingsCopy.musicLabel ?? 'Music'}
              />
            </ToggleRow>
            <ToggleRow data-testid="haptics-row" onClick={handleToggleHaptics}>
              <ToggleLabel>{hapticsLabel}</ToggleLabel>
              <ToggleInput
                type="checkbox"
                checked={hapticsEnabled}
                readOnly
                aria-label={hapticsLabel}
              />
            </ToggleRow>
            <ToggleRow
              data-testid="show-rules-row"
              onClick={handleToggleShowRules}
            >
              <ToggleLabel>{showRulesLabel}</ToggleLabel>
              <ToggleInput
                type="checkbox"
                checked={showRulesOnRoomEntry}
                readOnly
                aria-label={showRulesLabel}
              />
            </ToggleRow>
          </Section>

          <div id="offline-downloads">
            <OfflineDownloadsSection />
          </div>

          <BlockedUsersSection />
          <ModerationCenterLink />

          <NotificationSettingsSection />

          <PrivacySettingsSection />

          <Section title={accountTitle} description={accountDescription}>
            <AccountStatus>
              {accountStatus} {snapshot.username && `(@${snapshot.username})`}
            </AccountStatus>
            <AccountActions>
              {snapshot.email ? (
                <AccountActionItem>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleAccountAction}
                    data-testid="account-logout-button"
                    fullWidth
                  >
                    {accountPrimaryCta}
                  </Button>
                </AccountActionItem>
              ) : (
                <AccountActionItem>
                  <LinkButton
                    href="/auth"
                    variant="primary"
                    size="sm"
                    data-testid="account-signin-button"
                    fullWidth
                  >
                    {accountPrimaryCta}
                  </LinkButton>
                </AccountActionItem>
              )}
              <AccountActionItem>
                <LinkButton
                  href={supportCta.href}
                  variant="secondary"
                  size="sm"
                  fullWidth
                >
                  {accountSupportLabel}
                </LinkButton>
              </AccountActionItem>
            </AccountActions>
          </Section>

          <Section title={aboutTitle} description={aboutDescription}>
            <VersionText>
              {versionLabel}: {appVersion}
            </VersionText>
          </Section>

          <InstallAppCta />
        </Container>
      </PageLayout>
    </>
  );
}
