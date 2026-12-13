import {
  OG_CONTENT_TYPE,
  OG_SIZE,
  renderGameOgCard,
} from '@/shared/seo/ogImageTemplate';
import { getTranslations } from '@/shared/i18n/server';
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/shared/i18n';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt =
  'Tower Defense - free co-op turn-based strategy game on Arcadeum Games';

type Props = { params: Promise<{ locale: string }> };

function resolveLocale(raw: string): Locale {
  return isLocale(raw) ? raw : DEFAULT_LOCALE;
}

const ROWS: ReadonlyArray<ReadonlyArray<string>> = [
  ['', '🏹', '', '🎯', ''],
  ['👾', '🐗', '🛤️', '🛤️', '🏰'],
  ['', '❄️', '', '💣', ''],
];

function TowerDefenseVisual() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        padding: 20,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          padding: 12,
          borderRadius: 24,
          background: 'rgba(255, 255, 255, 0.05)',
          border: '2px solid rgba(34, 197, 94, 0.5)',
          boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
        }}
      >
        {ROWS.map((row, r) => (
          <div key={r} style={{ display: 'flex', gap: 6 }}>
            {row.map((glyph, c) => (
              <div
                key={c}
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 30,
                  background: glyph
                    ? 'rgba(127, 85, 57, 0.55)'
                    : 'rgba(34, 197, 94, 0.18)',
                }}
              >
                {glyph}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function TowerDefenseOpengraphImage({ params }: Props) {
  const { locale: rawLocale } = await params;
  const locale = resolveLocale(rawLocale);
  const messages = await getTranslations(locale);
  const landing = messages.games?.tower_defense_v1?.landing;
  const gameName = messages.games?.tower_defense_v1?.name ?? 'Tower Defense';

  return renderGameOgCard({
    kicker: 'Co-op Strategy · 1-4 Players',
    title: gameName,
    subtitle:
      landing?.hero?.subtitle ??
      'Build towers, upgrade your defense and hold the base against every wave.',
    accent: '#22c55e',
    gradient: ['#0f2a1d', '#07120d'],
    badges: [
      '1-4 Players',
      '4 Tower Types',
      'Boss Waves',
      'AI Bots',
      '100% Free',
    ],
    stats: [
      { label: 'Category', value: 'Strategy' },
      { label: 'Mode', value: 'Co-op' },
      { label: 'Players', value: 'Up to 4P' },
    ],
    visual: <TowerDefenseVisual />,
  });
}
