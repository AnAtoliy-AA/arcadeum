import { DIFFICULTIES, MODES } from './tower-defense.constants';
import { isAiDifficulty } from '../../lib/ai-difficulty';

export function validateTowerDefenseConfig(
  config: Record<string, unknown>,
): boolean {
  const options = config.options as Record<string, unknown> | undefined;
  const difficulty = options?.aiDifficulty ?? config.aiDifficulty;
  if (difficulty !== undefined && !isAiDifficulty(difficulty)) return false;
  const mode = options?.mode;
  if (mode !== undefined && !(MODES as readonly unknown[]).includes(mode))
    return false;
  const level = options?.difficulty;
  if (
    level !== undefined &&
    !(DIFFICULTIES as readonly unknown[]).includes(level)
  )
    return false;
  return true;
}
