import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  CHAT_FILTER_MODES,
  MODERATION_DEFAULTS,
  type ChatFilterMode,
} from '../moderation.constants';
import { ModerationSettings } from '../schemas/moderation-settings.schema';
import {
  DEFAULT_BLOCKED_WORDS,
  applyWordFilter,
  compileWordList,
  type CompiledWordList,
} from '../lib/word-filter';

export type EffectiveModerationSettings = {
  chatFilterMode: ChatFilterMode;
  blockedWords: string[];
  allowedWords: string[];
  maxReportsPerDay: number;
  builtInWordCount: number;
};

export type UpdateModerationSettingsInput = {
  chatFilterMode?: ChatFilterMode | null;
  blockedWords?: string[];
  allowedWords?: string[];
  maxReportsPerDay?: number | null;
};

export type ChatFilterOutcome =
  | { allowed: true; text: string; flagged: boolean }
  | { allowed: false; reason: 'filtered' };

const SETTINGS_KEY = 'global';

const isFilterMode = (v: unknown): v is ChatFilterMode =>
  typeof v === 'string' && (CHAT_FILTER_MODES as readonly string[]).includes(v);

function cleanWords(words: readonly string[] | undefined): string[] {
  if (!words) return [];
  const out = new Set<string>();
  for (const w of words) {
    const trimmed = w.trim().toLowerCase();
    if (trimmed.length > 0 && trimmed.length <= 64) out.add(trimmed);
  }
  return [...out].slice(0, 2000);
}

/**
 * Admin-editable moderation settings with env fallbacks:
 *   CHAT_FILTER_MODE            mask | reject | off (default mask)
 *   CHAT_BLOCKED_WORDS          comma separated extra words
 *   MODERATION_MAX_REPORTS_PER_DAY  per-user report cap (default 20)
 * Values are cached briefly so chat hot paths do not hit Mongo per message.
 */
@Injectable()
export class ModerationSettingsService {
  private readonly logger = new Logger(ModerationSettingsService.name);
  private cache: {
    at: number;
    settings: EffectiveModerationSettings;
    list: CompiledWordList;
  } | null = null;

  constructor(
    @InjectModel(ModerationSettings.name)
    private readonly settingsModel: Model<ModerationSettings>,
    private readonly config: ConfigService,
  ) {}

  private envMode(): ChatFilterMode {
    const raw = this.config.get<string>('CHAT_FILTER_MODE')?.trim();
    return isFilterMode(raw) ? raw : MODERATION_DEFAULTS.chatFilterMode;
  }

  private envWords(): string[] {
    const raw = this.config.get<string>('CHAT_BLOCKED_WORDS') ?? '';
    return cleanWords(raw.split(','));
  }

  private envMaxReports(): number {
    const raw = Number(
      this.config.get<string>('MODERATION_MAX_REPORTS_PER_DAY'),
    );
    return Number.isInteger(raw) && raw > 0
      ? raw
      : MODERATION_DEFAULTS.maxReportsPerDay;
  }

  private async load(): Promise<{
    settings: EffectiveModerationSettings;
    list: CompiledWordList;
  }> {
    const now = Date.now();
    if (this.cache && now - this.cache.at < MODERATION_DEFAULTS.cacheTtlMs) {
      return this.cache;
    }
    let doc: ModerationSettings | null = null;
    try {
      doc = await this.settingsModel
        .findOne({ key: SETTINGS_KEY })
        .lean<ModerationSettings | null>()
        .exec();
    } catch (err) {
      this.logger.warn(`Failed to load moderation settings: ${String(err)}`);
    }
    const blockedWords = cleanWords([
      ...this.envWords(),
      ...(doc?.blockedWords ?? []),
    ]);
    const allowedWords = cleanWords(doc?.allowedWords);
    const settings: EffectiveModerationSettings = {
      chatFilterMode: isFilterMode(doc?.chatFilterMode)
        ? doc.chatFilterMode
        : this.envMode(),
      blockedWords,
      allowedWords,
      maxReportsPerDay:
        typeof doc?.maxReportsPerDay === 'number' && doc.maxReportsPerDay > 0
          ? doc.maxReportsPerDay
          : this.envMaxReports(),
      builtInWordCount: DEFAULT_BLOCKED_WORDS.length,
    };
    const list = compileWordList(
      [...DEFAULT_BLOCKED_WORDS, ...blockedWords],
      allowedWords,
    );
    this.cache = { at: now, settings, list };
    return this.cache;
  }

  async get(): Promise<EffectiveModerationSettings> {
    return (await this.load()).settings;
  }

  async update(
    input: UpdateModerationSettingsInput,
    actorId: string,
  ): Promise<EffectiveModerationSettings> {
    const $set: Partial<ModerationSettings> = { updatedBy: actorId };
    if (input.chatFilterMode !== undefined) {
      $set.chatFilterMode = input.chatFilterMode;
    }
    if (input.blockedWords) $set.blockedWords = cleanWords(input.blockedWords);
    if (input.allowedWords) $set.allowedWords = cleanWords(input.allowedWords);
    if (input.maxReportsPerDay !== undefined) {
      $set.maxReportsPerDay = input.maxReportsPerDay;
    }
    await this.settingsModel
      .updateOne({ key: SETTINGS_KEY }, { $set }, { upsert: true })
      .exec();
    this.cache = null;
    return this.get();
  }

  /** Apply the configured word filter to a chat message. */
  async filterChat(text: string): Promise<ChatFilterOutcome> {
    const { settings, list } = await this.load();
    if (settings.chatFilterMode === 'off') {
      return { allowed: true, text, flagged: false };
    }
    const result = applyWordFilter(text, list);
    if (!result.flagged) return { allowed: true, text, flagged: false };
    if (settings.chatFilterMode === 'reject') {
      return { allowed: false, reason: 'filtered' };
    }
    return { allowed: true, text: result.text, flagged: true };
  }
}
