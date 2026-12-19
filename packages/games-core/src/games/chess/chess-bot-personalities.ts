import type { AiDifficulty } from '../../lib/ai-difficulty';

export type BotStyle =
  | 'aggressive'
  | 'positional'
  | 'tactical'
  | 'defensive'
  | 'solid'
  | 'balanced'
  | 'greedy'
  | 'gambit'
  | 'fortress'
  | 'trickster';

export type TimeManagement = 'blitz' | 'thinker' | 'steady';

export interface BotPersonality {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  style: BotStyle;
  difficulty: AiDifficulty;
  openingPreference: string[];
  timeManagement: TimeManagement;
  chatMessages: {
    onWin: string[];
    onLoss: string[];
    onBlunder: string[];
    onGreatMove: string[];
  };
  evaluationModifiers: {
    attackWeight: number;
    safetyWeight: number;
    materialWeight: number;
  };
}

import { PERSONALITY_GROUP as BEGINNER_PERSONALITIES } from './chess-bot-personalities-beginner';
import { PERSONALITY_GROUP as ADVANCED_PERSONALITIES } from './chess-bot-personalities-advanced';

export const BOT_PERSONALITIES: BotPersonality[] = [
  ...BEGINNER_PERSONALITIES,
  ...ADVANCED_PERSONALITIES,
];

export function getBotPersonality(id: string): BotPersonality | undefined {
  return BOT_PERSONALITIES.find((p) => p.id === id);
}

export function getBotPersonalityByDifficulty(
  difficulty: AiDifficulty,
): BotPersonality | undefined {
  return BOT_PERSONALITIES.find((p) => p.difficulty === difficulty);
}

export function getBotPersonalityIds(): string[] {
  return BOT_PERSONALITIES.map((p) => p.id);
}
