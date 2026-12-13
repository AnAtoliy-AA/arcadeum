#!/usr/bin/env node

/**
 * Gameplay Factory - Records actual gameplay footage
 *
 * Two separate Playwright sessions:
 *   1. Desktop (1920x1080) → full video → YouTube Video
 *   2. Mobile (1080x1920) → short clip → YouTube Short + Instagram Reel
 *
 * Both get an arcadeum.games end card.
 *
 * Usage:
 *   node scripts/shorts-factory/gameplay.js
 */

const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const {
  readdir,
  unlink,
  mkdir,
  stat,
  readFile,
  writeFile,
} = require('fs/promises');
const path = require('path');
const axios = require('axios');
const { createRng } = require('./scenarios/seed');
const scenarioFlow = require('./scenarios/gameplay-flow');
const FormData = require('form-data');
const rootDir = path.join(__dirname, '..', '..');
require('dotenv').config({ path: path.join(rootDir, '.env') });
require('dotenv').config({ path: path.join(rootDir, '.env.local') });
require('dotenv').config({
  path: path.join(rootDir, 'apps', 'web', '.env.local'),
});

// Parse CLI arguments
const parsedArgs = {
  game: null,
  baseUrl: process.env.BASE_URL || null,
  preview: false,
  shortOnly: false,
  desktopOnly: false,
  theme: null,
  format: null,
  seed: null,
  feature: false,
  length: null,
};

for (let i = 2; i < process.argv.length; i++) {
  if (
    (process.argv[i] === '--game' || process.argv[i] === '-g') &&
    process.argv[i + 1]
  ) {
    parsedArgs.game = process.argv[i + 1].toLowerCase();
    i++;
  } else if (
    (process.argv[i] === '--base-url' || process.argv[i] === '--url') &&
    process.argv[i + 1]
  ) {
    parsedArgs.baseUrl = process.argv[i + 1];
    i++;
  } else if (process.argv[i] === '--preview') {
    parsedArgs.preview = true;
  } else if (process.argv[i] === '--short-only') {
    parsedArgs.shortOnly = true;
  } else if (process.argv[i] === '--desktop-only') {
    parsedArgs.desktopOnly = true;
  } else if (process.argv[i] === '--theme' && process.argv[i + 1]) {
    parsedArgs.theme = process.argv[++i];
  } else if (process.argv[i] === '--format' && process.argv[i + 1]) {
    parsedArgs.format = process.argv[++i];
  } else if (process.argv[i] === '--feature') {
    // Weekly 2-3 min YouTube story. Explicit opt-in, never part of the daily pick.
    parsedArgs.feature = true;
    parsedArgs.shortOnly = true;
  } else if (process.argv[i] === '--length' && process.argv[i + 1]) {
    parsedArgs.length = process.argv[++i];
  } else if (process.argv[i] === '--seed' && process.argv[i + 1]) {
    parsedArgs.seed = Number(process.argv[++i]);
  }
}

// ============================================================================
// CONFIGURATION
// ============================================================================

const defaultLocalPort = process.env.WEB_PORT || process.env.PORT || '3000';
const defaultBaseUrl =
  process.env.BASE_URL ||
  (parsedArgs.preview
    ? `http://localhost:${defaultLocalPort}`
    : 'https://arcadeum.games');

const CONFIG = {
  baseUrl: parsedArgs.baseUrl || defaultBaseUrl,
  rawCapturesDir: path.join(__dirname, '..', '..', 'raw_captures'),
  outputDir: path.join(__dirname, '..', '..', 'output'),
  pendingDir: path.join(__dirname, '..', '..', 'pending'),
  fullDuration: { min: 45000, max: 55000 },
  shortDuration: { min: 15, max: 25 },
  fadeOutDuration: 1.5,
  endCardDuration: 2.5,
  enableApproval: process.env.SHORTS_FACTORY_APPROVAL === 'true',
  tgBotUrl: process.env.TG_BOT_URL || 'http://localhost:4001',
  approvalTimeoutMs: 30 * 60 * 1000,
  pollIntervalMs: 5000,
  postizBaseUrl:
    process.env.POSTIZ_BASE_URL ||
    'https://postiz.arcadeum.games/api/public/v1',
  postizApiKey: process.env.POSTIZ_API_KEY || '',
  postizYouTubeId: process.env.POSTIZ_YOUTUBE_INTEGRATION_ID || '',
  postizInstagramId: process.env.POSTIZ_INSTAGRAM_INTEGRATION_ID || '',
  postizTiktokId: process.env.POSTIZ_TIKTOK_INTEGRATION_ID || '',
  postizXId: process.env.POSTIZ_X_INTEGRATION_ID || '',
  // Bot account for authenticated gameplay recording
  botToken: process.env.SHORTS_FACTORY_BOT_TOKEN || '',
  botRefreshToken: process.env.SHORTS_FACTORY_BOT_REFRESH_TOKEN || '',
  botEmail: process.env.SHORTS_FACTORY_BOT_EMAIL || '',
  botPassword: process.env.SHORTS_FACTORY_BOT_PASSWORD || '',
  beUrl:
    process.env.BE_URL || process.env.BACKEND_URL || 'http://localhost:4000',
  // TTS / Voice
  edgeTtsBin:
    process.env.EDGE_TTS_BIN ||
    `${process.env.HOME || '/home/ubuntu'}/tts-venv/bin/edge-tts`,
  ttsVoice: process.env.EDGE_TTS_VOICE || 'en-US-GuyNeural',
  ttsEnabled: process.env.EDGE_TTS_ENABLED !== 'false',
};

// ============================================================================
// TTS VOICEOVER - edge-tts (graceful fallback if unavailable)
// ============================================================================

async function resolveEdgeTtsBin() {
  const { access } = require('fs/promises');
  const candidates = [
    CONFIG.edgeTtsBin,
    '/usr/local/bin/edge-tts',
    '/usr/bin/edge-tts',
    '/home/ubuntu/tts-venv/bin/edge-tts',
    path.join(process.env.HOME || '', 'tts-venv/bin/edge-tts'),
  ].filter(Boolean);
  for (const bin of candidates) {
    try {
      await access(bin);
      return bin;
    } catch {}
  }
  return null;
}

async function generateVoiceover(text, outputPath) {
  if (!CONFIG.ttsEnabled) return null;
  const bin = await resolveEdgeTtsBin();
  if (!bin) {
    log('warn', 'edge-tts binary not found - skipping voice');
    return null;
  }
  try {
    const cleanText = text
      .replace(/[#\n]/g, ' ')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 300);
    await new Promise((resolve, reject) => {
      const proc = spawn(bin, [
        '--voice',
        CONFIG.ttsVoice,
        '--text',
        cleanText,
        '--write-media',
        outputPath,
      ]);
      let stderr = '';
      proc.stderr.on('data', (d) => {
        stderr += d.toString();
      });
      proc.on('close', (code) => {
        if (code === 0) resolve();
        else
          reject(new Error(`edge-tts exited ${code}: ${stderr.slice(-200)}`));
      });
      proc.on('error', reject);
    });
    log('info', `Voiceover generated: ${outputPath}`);
    return outputPath;
  } catch (err) {
    log('warn', 'edge-tts failed - video will have no voice', {
      error: err.message,
    });
    return null;
  }
}

// ============================================================================
// BOT AUTH - auto-login if no token set
// ============================================================================

async function getBotTokens() {
  if (CONFIG.botToken) {
    log('info', 'Using existing SHORTS_FACTORY_BOT_TOKEN from env');
    return {
      accessToken: CONFIG.botToken,
      refreshToken: CONFIG.botRefreshToken,
    };
  }

  if (!CONFIG.botEmail || !CONFIG.botPassword) {
    log(
      'warn',
      'No bot credentials configured (SHORTS_FACTORY_BOT_EMAIL/PASSWORD)',
    );
    return null;
  }

  log('info', `Auto-login as bot user: ${CONFIG.botEmail}`);
  try {
    const res = await axios.post(
      `${CONFIG.beUrl}/auth/login`,
      {
        email: CONFIG.botEmail,
        password: CONFIG.botPassword,
      },
      { timeout: 15000 },
    );

    const { accessToken, refreshToken } = res.data || {};
    if (accessToken) {
      log('info', 'Bot login successful');
      return { accessToken, refreshToken: refreshToken || '' };
    }
    log('warn', 'Bot login returned no accessToken');
    return null;
  } catch (err) {
    log('warn', 'Bot login failed', {
      error: err.message,
      status: err.response?.status,
    });
    return null;
  }
}

// ============================================================================
// GAME DEFINITIONS
// ============================================================================

const GAMES = [
  {
    name: 'sea-battle',
    slug: 'sea_battle_v1',
    url: '/en/games/sea-battle',
    hookText: '⚓ SINK ENEMY FLEET!',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(0,124,240,0.95), rgba(0,223,216,0.95))',
      shadow: 'rgba(0,124,240,0.6)',
    },
    actionPhrases: [
      '💥 MISSILE LAUNCH!',
      '🎯 DIRECT HIT!',
      '🔥 FLEET ON FIRE!',
      '⚓ SHIP SUNK!',
      '🌊 TORPEDO AWAY!',
      '🎖️ ADMIRAL MOVE!',
    ],
    captions: [
      'Can you sink their entire fleet before yours goes down? ⚓💥 10x10 grid, 5 ships, pure naval strategy. Play free on arcadeum.games #seabattle #battleship #gaming #shorts #navalstrategy',
      'Master naval strategy and outplay bots & friends! 🚢🌊 Placement phase, targeting phase, and sinking mechanics - every move matters. No download required on arcadeum.games #seabattlegame #strategy #multiplayer',
      'One wrong move and your fleet is GONE ⚓😱 Real-time naval combat with sound effects, hit markers, and ship sinking animations. Play Sea Battle on arcadeum.games #seabattle #naval #gaming #battleship',
      'Place your ships, guess their positions, sink their fleet! ⚓🎯 5 ship sizes: Carrier(5), Battleship(4), Cruiser(3), Submarine(3), Destroyer(2). Play at arcadeum.games #seabattle #placement #strategy',
      'Auto-place your fleet or position manually - then attack! ⚓🔥 Cross-pattern targeting, hit/miss/sunk feedback, and full game replay. arcadeum.games #seabattle #navalcombat #replay',
      'Steampunk naval warfare - sink or be sunk! 🚂⚓ Gear-powered torpedoes, brass cannons, and Victorian fleet tactics. arcadeum.games #seabattle #steampunk #naval',
      'Underwater theme Sea Battle hits DIFFERENT 🌊🐠 Deep sea ambiance, glowing torpedoes, and coral-decorated boards. arcadeum.games #seabattle #underwater #aesthetic',
    ],
    _lastHit: null,
    _huntMode: false,
    _huntCandidates: [],
    moves: [],
    async waitForGame(page) {
      for (let i = 0; i < 3; i++) {
        try {
          const closeBtn = page
            .locator(
              'button[aria-label*="Close"], button:has-text("✕"), [data-testid="close-modal"], [data-testid="close-rules-button"]',
            )
            .first();
          if ((await closeBtn.count()) > 0 && (await closeBtn.isVisible())) {
            await closeBtn.click({ force: true });
            await sleep(250);
          }
        } catch {}
      }

      const autoPlaceBtn = page
        .locator(
          '[data-testid="sea-battle-auto-place"], button:has-text("Auto Place"), button:has-text("Randomize"), button:has-text("🎲")',
        )
        .first();

      try {
        await autoPlaceBtn.waitFor({ state: 'visible', timeout: 15000 });
        await sleep(600);
        await autoPlaceBtn.dispatchEvent('click');
        log('info', 'sea-battle: auto-placed fleet (1/2)');
        await sleep(1000);

        await autoPlaceBtn.dispatchEvent('click');
        log('info', 'sea-battle: auto-placed fleet (2/2)');
        await sleep(1000);

        const confirmBtn = page
          .locator(
            '[data-testid="sea-battle-confirm-placement"], button:has-text("Confirm Placement"), button:has-text("⚓"), button.sb-valid-pulse',
          )
          .first();
        await confirmBtn
          .waitFor({ state: 'visible', timeout: 8000 })
          .catch(() => {});
        await confirmBtn.dispatchEvent('click');
        log('info', 'sea-battle: clicked confirm placement');
      } catch (e) {
        log('warn', 'sea-battle: placement sequence error', {
          error: e.message,
        });
      }

      const battleGrid = page.locator(
        '.sb-board-grid.sb-my-turn, .sb-cell.sb-attackable, .sb-cell[data-row]',
      );
      await battleGrid
        .first()
        .waitFor({ state: 'visible', timeout: 15000 })
        .catch(() => {});
      log('info', 'sea-battle: battle phase ready');
      await sleep(400);
    },
    async makeMove(page) {
      const getAttackable = () =>
        page.locator(
          '.sb-cell.sb-attackable, [data-row][data-col]:not([aria-label*="hit"]):not([aria-label*="miss"]):not([aria-label*="sunk"])',
        );

      if (this._huntMode && this._huntCandidates.length > 0) {
        const [row, col] = this._huntCandidates.shift();
        const cell = page.locator(`[data-row="${row}"][data-col="${col}"]`);
        if ((await cell.count()) > 0) {
          const label = (await cell.getAttribute('aria-label')) || '';
          if (
            !label.includes('hit') &&
            !label.includes('miss') &&
            !label.includes('sunk')
          ) {
            await cell.scrollIntoViewIfNeeded({ timeout: 500 }).catch(() => {});
            await cell.click({ force: true });
            await sleep(400);
            const afterLabel = (await cell.getAttribute('aria-label')) || '';
            if (afterLabel.includes('hit') && !afterLabel.includes('sunk')) {
              const nr = parseInt(row, 10);
              const nc = parseInt(col, 10);
              this._huntCandidates.push(
                ...[
                  [nr - 1, nc],
                  [nr + 1, nc],
                  [nr, nc - 1],
                  [nr, nc + 1],
                ]
                  .filter(([r, c]) => r >= 0 && r <= 9 && c >= 0 && c <= 9)
                  .map(([r, c]) => [String(r), String(c)]),
              );
            } else if (afterLabel.includes('sunk')) {
              this._huntMode = false;
              this._huntCandidates = [];
            }
            return true;
          }
        }
      }

      const targetCells = getAttackable();
      const count = await targetCells.count();
      if (count > 0) {
        const idx = Math.floor(rand() * count);
        const cell = targetCells.nth(idx);
        const row = await cell.getAttribute('data-row');
        const col = await cell.getAttribute('data-col');
        await cell.scrollIntoViewIfNeeded({ timeout: 500 }).catch(() => {});
        await cell.click({ force: true });
        if (row && col) {
          await sleep(400);
          const afterLabel = (await cell.getAttribute('aria-label')) || '';
          if (afterLabel.includes('hit') && !afterLabel.includes('sunk')) {
            this._huntMode = true;
            const nr = parseInt(row, 10);
            const nc = parseInt(col, 10);
            this._huntCandidates = [
              [nr - 1, nc],
              [nr + 1, nc],
              [nr, nc - 1],
              [nr, nc + 1],
            ]
              .filter(([r, c]) => r >= 0 && r <= 9 && c >= 0 && c <= 9)
              .map(([r, c]) => [String(r), String(c)]);
          }
        }
        return true;
      }
      return false;
    },
    async isMyTurn(page) {
      const attackable = await page
        .locator('.sb-cell.sb-attackable, .sb-board-grid.sb-my-turn')
        .count();
      return attackable > 0;
    },
  },
  {
    name: 'chess',
    slug: 'chess_v1',
    url: '/en/games/chess',
    hookText: '♟️ STOCKFISH 19 - STRONGEST ENGINE EVER',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(30,30,30,0.95), rgba(212,175,55,0.95))',
      shadow: 'rgba(212,175,55,0.6)',
    },
    actionPhrases: [
      '🧠 STOCKFISH 19 ANALYSIS!',
      '👑 BRILLIANT MOVE!',
      '⚔️ TACTICAL STRIKE!',
      '⚡ FORK & WIN!',
      '🎯 CHECKMATE SEQUENCE!',
      '📊 GAME REVIEW!',
      '🔥 SACRIFICE ATTACK!',
      '💀 BACK RANK MATE!',
      '🏆 ENDGAME MASTERY!',
      '⚡ DISCOVERED CHECK!',
      '🌌 GALAXY GAMBIT!',
      '🌊 DEEP SEA DEFENSE!',
      '⚙️ STEAMPUNK SACRIFICE!',
      '🧘 ZEN ENDGAME!',
    ],
    captions: [
      'Chess powered by Stockfish 19 - the newest version deployed September 2026. The strongest chess engine ever built ♟️🧠 40 personalized AI bots of all difficulties, from beginner to grandmaster. Play free at arcadeum.games #chess #stockfish #stockfish19 #chessengine #onlinechess #chessbot',
      'Bullet, blitz, rapid, or daily - every time control available with Stockfish 19 analysis ⚡⏱ Real-time move eval, accuracy scores, and game review. Play vs AI or friends at arcadeum.games #chess #bulletchess #blitzchess #chesstimer #chessanalysis',
      '40 personalized AI bot personalities rated 400–2800, all powered by Stockfish 19 🤖 Each bot has a unique name, avatar, and playstyle. Pick your opponent and improve your game at arcadeum.games #chess #aichess #chessbot #stockfish #personalities',
      'Puzzle Rush - solve as many Stockfish 19-rated tactics as you can in 3 minutes 🧩🔥 500+ puzzles ranked by difficulty, from fork tricks to endgame studies. Sharpen your skills at arcadeum.games #puzzlerush #chesstactics #puzzles #tactics',
      '6 chess variants: Standard, Chess960, Atomic, Crazyhouse, King of the Hill, Three-Check - all Stockfish 19 powered 🎲 Try them all at arcadeum.games #chess960 #variantchess #atomicchess #crazyhouse #kingofthehill',
      'Real-time Stockfish 19 analysis with accuracy scores and move classifications 📊🎯 Blunders, mistakes, excellent moves - see it all. The newest engine version, deployed September 2026. Improve fast at arcadeum.games #chessanalysis #gamereview #chessimprovement',
      'Can you beat Stockfish 19? The strongest open-source chess engine, latest version September 2026 ♟️💪 40 bots to challenge, from casual to engine-level. Test yourself at arcadeum.games #chess #stockfish19 #challenge #chesspuzzle',
      "From Scholar's Mate to Queen's Gambit to Sicilian Defense - Stockfish 19 analyzes every opening ♟️📚 Opening explorer with 1000+ lines, mainline and sideline analysis. Learn and dominate at arcadeum.games #chessopening #queensgambit #sicilian #chessstrategy",
      'Blitz chess with Stockfish 19 real-time eval - see every blunder and brilliancy ⚡🧠 3|0, 3|2, 5|0, 5|3 time controls. Play now at arcadeum.games #blitzchess #chessblitz #realeval #stockfish19 #timcontrol',
      'Chess960 with Stockfish 19 - randomized starting positions, pure chess intuition ♟️🎲 No memorized openings, just raw calculation. Try the variant at arcadeum.games #chess960 #fischerandom #chessvariant #stockfish',
      'Stockfish 19 post-game analysis reveals your best moves and biggest mistakes 📊🔍 Centipawn loss, accuracy percentage, and phase-by-phase breakdown. Review every game at arcadeum.games #chessreview #postgame #chessimprovement #stockfish19',
      'Puzzle Rush leaderboard - how many Stockfish 19-rated puzzles can you solve? 🧩🏆 Compete against players worldwide, track your rating, climb the ranks at arcadeum.games #puzzlerush #chesstactics #leaderboard #stockfish #worldwide',
      '40 AI bot personalities - from "Beginner Bob" to "Grandmaster Ghost" 👻♟️ Each bot has unique opening preferences, tactical style, and endgame technique. Meet them at arcadeum.games #chess #aibots #personalities #stockfish19',
      'Rated chess with ELO tracking - every game affects your rating 📈♟️ Matchmaking pairs you with similar-skilled opponents. Track your progress at arcadeum.games #chessrating #elo #matchmaking #competitivechess',
      'Daily chess games - play at your own pace, one move per day ♟️⏰ Perfect for thoughtful, strategic games against friends or strangers. Start a game at arcadeum.games #dailychess #correspondence #slowchess',
      'Live Stockfish 19 eval bar during your game - watch the evaluation swing in real time 📊⚡ See exactly when you made the winning move or the fatal blunder. Play at arcadeum.games #realeval #stockfish19 #livechess #evaluation',
    ],
    _openingIndex: 0,
    _openings: [
      [
        { from: 'e2', to: 'e4' },
        { from: 'g1', to: 'f3' },
        { from: 'd2', to: 'd4' },
        { from: 'f1', to: 'c4' },
        { from: 'c1', to: 'f4' },
        { from: 'e1', to: 'g1' },
        { from: 'd1', to: 'h5' },
        { from: 'h5', to: 'f7' },
        { from: 'f3', to: 'g5' },
        { from: 'c4', to: 'f7' },
        { from: 'b1', to: 'c3' },
        { from: 'c3', to: 'd5' },
      ],
      [
        { from: 'd2', to: 'd4' },
        { from: 'c2', to: 'c4' },
        { from: 'g1', to: 'f3' },
        { from: 'b1', to: 'c3' },
        { from: 'c1', to: 'f4' },
        { from: 'e2', to: 'e3' },
        { from: 'f1', to: 'd3' },
        { from: 'e1', to: 'g1' },
        { from: 'd1', to: 'b3' },
        { from: 'f4', to: 'e5' },
        { from: 'e5', to: 'f6' },
        { from: 'd3', to: 'b5' },
      ],
      [
        { from: 'e2', to: 'e4' },
        { from: 'd2', to: 'd4' },
        { from: 'c2', to: 'c3' },
        { from: 'g1', to: 'f3' },
        { from: 'f1', to: 'c4' },
        { from: 'e1', to: 'g1' },
        { from: 'c4', to: 'e6' },
        { from: 'f3', to: 'g5' },
        { from: 'd1', to: 'h5' },
        { from: 'g5', to: 'f7' },
        { from: 'c1', to: 'g5' },
        { from: 'b1', to: 'c3' },
      ],
      [
        { from: 'e2', to: 'e4' },
        { from: 'g1', to: 'f3' },
        { from: 'f1', to: 'b5' },
        { from: 'e1', to: 'g1' },
        { from: 'd2', to: 'd4' },
        { from: 'b1', to: 'c3' },
        { from: 'c1', to: 'g5' },
        { from: 'd1', to: 'd3' },
        { from: 'a1', to: 'd1' },
        { from: 'b5', to: 'c6' },
        { from: 'f3', to: 'e5' },
        { from: 'g5', to: 'h4' },
      ],
    ],
    moves: [],
    getNextMove() {
      const opening =
        this._openings[this._openingIndex % this._openings.length];
      const move = opening[this._moveIdx % opening.length];
      this._moveIdx = (this._moveIdx || 0) + 1;
      if (this._moveIdx >= opening.length) {
        this._openingIndex++;
        this._moveIdx = 0;
      }
      return move;
    },
    async waitForGame(page) {
      await page.waitForSelector(
        '[data-testid="chess-e2"], [data-testid="chess-d2"], [data-testid^="chess-"], [role="gridcell"]',
        { timeout: 20000 },
      );
      await sleep(1000);
    },
    async makeMove(page) {
      const move = this.getNextMove();
      if (move && move.from && move.to) {
        const fromCell = page.locator(`[data-testid="chess-${move.from}"]`);
        if ((await fromCell.count()) > 0) {
          await fromCell.click({ force: true });
          await sleep(280);
          const toCell = page.locator(`[data-testid="chess-${move.to}"]`);
          if ((await toCell.count()) > 0) {
            await toCell.click({ force: true });
            return true;
          }
        }
      }

      const myPieces = page.locator(
        '[aria-label*="white"][role="gridcell"], [data-testid^="chess-"]',
      );
      const pieceCount = await myPieces.count();
      for (let i = 0; i < Math.min(pieceCount, 10); i++) {
        const piece = myPieces.nth(Math.floor(rand() * pieceCount));
        await piece.click({ force: true });
        await sleep(200);
        const legalTargets = page.locator('[aria-label*="legal move"]');
        if ((await legalTargets.count()) > 0) {
          const idx = Math.floor(rand() * (await legalTargets.count()));
          await legalTargets.nth(idx).click({ force: true });
          return true;
        }
      }
      return false;
    },
    async isMyTurn(page) {
      const legalMoves = await page
        .locator('[aria-label*="legal move"]')
        .count();
      if (legalMoves > 0) return true;
      return await page.evaluate(() => {
        return document.querySelectorAll('[data-testid^="chess-"]').length > 0;
      });
    },
  },
  {
    name: 'checkers',
    slug: 'checkers_v1',
    url: '/en/games/checkers',
    hookText: '🔴 MASTER THE DIAGONALS!',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(220,38,38,0.95), rgba(30,30,30,0.95))',
      shadow: 'rgba(220,38,38,0.6)',
    },
    actionPhrases: ['👑 KING ME!', '🎯 JUMP & CAPTURE!', '⚡ PERFECT MOVE!'],
    captions: [
      'Diagonal jumps and double captures! 🔴⚫ 8x8 board, forced captures, king promotion - classic checkers with competitive ranking. Play on arcadeum.games #checkers #draughts #boardgames #competitive',
      'Outsmart your opponent in classic Checkers! 🏆 Forced capture rule, king pieces that move backwards, and multi-jump combos. Free at arcadeum.games #boardgamereels #tactics #arcadeumgames',
      'Checkers speed run - can you king ALL your pieces? 🔴⚫ Single jumps, double jumps, triple jumps - chain them for devastating combos. arcadeum.games #checkers #boardgame #quickplay',
      'Checkers with ranked matchmaking - every game counts! 🔴⚫ ELO-based pairing, game history, and move analysis. Play at arcadeum.games #checkers #ranked #competitive #boardgame',
    ],
    moves: [],
    async waitForGame(page) {
      await page.waitForSelector(
        '[data-testid="checkers-board"], [data-testid^="checkers-cell-"]',
        { timeout: 20000 },
      );
      await sleep(1000);
    },
    async makeMove(page) {
      const moved = await page.evaluate(() => {
        const pieceCells = Array.from(
          document.querySelectorAll('[data-testid^="checkers-cell-"]'),
        ).filter((c) => {
          const label = c.getAttribute('aria-label') || '';
          return !label.includes('empty') && label.length > 0;
        });
        if (pieceCells.length > 0) {
          const randomPiece =
            pieceCells[Math.floor(rand() * pieceCells.length)];
          randomPiece.click();
          return true;
        }
        return false;
      });
      if (moved) {
        await sleep(250);
        await page.evaluate(() => {
          const emptyCells = Array.from(
            document.querySelectorAll('[data-testid^="checkers-cell-"]'),
          ).filter((c) => {
            const label = c.getAttribute('aria-label') || '';
            return label.includes('empty');
          });
          if (emptyCells.length > 0) {
            emptyCells[0].click();
          }
        });
        return true;
      }
      return false;
    },
    async isMyTurn(page) {
      return await page.evaluate(() => {
        return (
          document.querySelectorAll('[data-testid^="checkers-cell-"]').length >
          0
        );
      });
    },
  },
  {
    name: 'tic-tac-toe',
    slug: 'tic_tac_toe_v1',
    url: '/en/games/tic-tac-toe',
    hookText: '❌ SPEED SHOWDOWN! ⭕',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(34,197,94,0.95), rgba(255,255,255,0.95))',
      shadow: 'rgba(34,197,94,0.6)',
    },
    actionPhrases: ['🔥 FAST MOVE!', '🎯 3 IN A ROW!', '⚡ PERFECT TRAP!'],
    captions: [
      'Classic Tic-Tac-Toe speed challenge! ❌⭕ 3x3 grid, first to 3 in a row - but with ranked matchmaking and win streaks. Play free on arcadeum.games #tictactoe #speedgame #arcadeumgames',
      "Think Tic-Tac-Toe is easy? Try it with REAL opponents ❌⭕ Center control, fork threats, and forced draws - there's more strategy than you think. arcadeum.games #tictactoe #multiplayer #gaming",
      'Win in under 5 seconds ⚡❌⭕ Real-time matchmaking, win/loss tracking, and leaderboard rankings. Play Tic-Tac-Toe now on arcadeum.games #speedgame #quickplay #ranked',
      'Tic-Tac-Toe but make it COMPETITIVE ❌⭕ Daily challenges, win streaks, and seasonal leaderboards. Play at arcadeum.games #tictactoe #competitive #dailychallenge',
    ],
    moves: [
      { row: 1, col: 1 },
      { row: 0, col: 0 },
      { row: 0, col: 2 },
      { row: 2, col: 0 },
      { row: 2, col: 2 },
      { row: 1, col: 0 },
      { row: 1, col: 2 },
      { row: 0, col: 1 },
      { row: 2, col: 1 },
    ],
    async waitForGame(page) {
      await page.waitForSelector(
        '[data-testid="ttt-cell-0-0"], [data-testid="game-board-section"], [data-testid="turn-status-pill"]',
        { timeout: 20000 },
      );
    },
    async makeMove(page, move) {
      const cell = page.locator(
        `[data-testid="ttt-cell-${move.row}-${move.col}"]`,
      );
      if (await cell.isEnabled()) {
        await cell.click({ force: true });
        return true;
      }
      return false;
    },
    async isMyTurn(page) {
      const label = page.locator('[data-testid="turn-indicator-label"]');
      if ((await label.count()) === 0) return false;
      const text = await label.textContent();
      return text && text.trim().length > 0;
    },
  },
  {
    name: 'cascade',
    slug: 'cascade_v1',
    url: '/en/games/cascade',
    hookText: '🃏 COLOR MATCH COMBOS!',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(168,85,247,0.95), rgba(236,72,153,0.95))',
      shadow: 'rgba(168,85,247,0.6)',
    },
    actionPhrases: ['🌈 COLOR SWITCH!', '⚡ CARD COMBO!', '💥 POWER PLAY!'],
    captions: [
      'Fast multiplayer card matching mayhem! 🃏🌈 Color picker, card stacking, and cascade combos - every round is different. Free at arcadeum.games #cardgames #cascade #partygames',
      'Cascade is DEEPER than you think 🎴🔥 Draw pile management, color chain bonuses, and hand optimization. Master the strategy on arcadeum.games #cardgame #strategy #gaming',
      'Color combos that make your brain EXPLODE 🌈💥 Stack matching colors, chain cascades, and clear the board. Play Cascade free on arcadeum.games #cascade #cardgame #combos',
      'Cascade card game - the strategy is DEEP 🎴🏆 Color matching, hand management, and cascade chains. Play at arcadeum.games #cascade #strategy #cardgame #deep',
    ],
    moves: [],
    _lastLabel: null,
    _stuckCount: 0,
    async waitForGame(page) {
      await page.waitForSelector('[data-testid="cascade-turn-avatar"]', {
        timeout: 15000,
      });
      await page.waitForTimeout(2000);
    },
    async makeMove(page) {
      const picker = page.locator(
        '.CascadeGame-module__WaeW-q__pickerBackdrop',
      );
      if ((await picker.count()) > 0 && (await picker.isVisible())) {
        const colorBtn = page
          .locator('.CascadeGame-module__WaeW-q__pickerBackdrop button')
          .first();
        if ((await colorBtn.count()) > 0) {
          await colorBtn.click({ force: true });
          await sleep(500);
          return true;
        }
      }

      const playable = page.locator(
        '[data-testid="game-board-section"] button:not([disabled]):not([aria-label*="Draw"]):not([aria-label*="Discard"])',
      );
      const count = await playable.count();
      if (count > 0) {
        const labels = [];
        for (let i = 0; i < count; i++) {
          const label = await playable.nth(i).getAttribute('aria-label');
          labels.push(label || `card-${i}`);
        }
        const currentLabel = labels[0];
        if (currentLabel === this._lastLabel) {
          this._stuckCount++;
        } else {
          this._stuckCount = 0;
        }
        this._lastLabel = currentLabel;

        if (this._stuckCount >= 2) {
          const drawPile = page.locator(
            '[data-testid="game-board-section"] button[aria-label*="Draw"]',
          );
          if ((await drawPile.count()) > 0) {
            await drawPile.first().click({ force: true });
            this._stuckCount = 0;
            this._lastLabel = null;
            return true;
          }
        }

        const idx = Math.floor(rand() * count);
        await playable.nth(idx).click({ force: true });
        return true;
      }
      const drawPile = page.locator(
        '[data-testid="game-board-section"] button[aria-label*="Draw"]',
      );
      if ((await drawPile.count()) > 0) {
        await drawPile.first().click({ force: true });
        this._lastLabel = null;
        this._stuckCount = 0;
        return true;
      }
      return false;
    },
    async isMyTurn(page) {
      const pill = page.locator('[data-testid="turn-status-pill"]');
      if ((await pill.count()) === 0) return false;
      const text = await pill.textContent();
      return text && text.includes('Your turn');
    },
  },
  {
    name: 'critical',
    slug: 'critical_v1',
    url: '/en/games/critical',
    hookText: '⚡ ULTIMATE CARD BATTLE!',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(249,115,22,0.95), rgba(239,68,68,0.95))',
      shadow: 'rgba(249,115,22,0.6)',
    },
    actionPhrases: ['💥 COMBO HIT!', '🛡️ SHIELD UP!', '⚡ CRITICAL STRIKE!'],
    captions: [
      'Stack your deck and unleash critical combos! ⚡🃏 Card types: Attack, Shield, Heal, Special - build your strategy. Play on arcadeum.games #cardbattler #criticalgame #gaming',
      'Critical hits feel SO satisfying ⚡🔥 Health bars, damage numbers, combo multipliers - survive 10 rounds to win. arcadeum.games #critical #cardbattler',
      'Build your deck. Destroy your opponent. ⚡🃏 20+ unique cards, deck building, and critical hit mechanics. Play Critical on arcadeum.games #cardgame #battle #deckbuilding',
      'Critical card game - high pressure, high reward ⚡🃏 Draw phase, play phase, discard management - every turn counts. Play at arcadeum.games #critical #cardgame #highstakes',
    ],
    moves: [],
    async waitForGame(page) {
      try {
        await page.waitForSelector('[data-testid="hand-rail-play"]', {
          timeout: 10000,
        });
      } catch {
        await page.waitForSelector(
          '[data-testid="game-board-section"], [data-testid="turn-status-pill"]',
          { timeout: 10000 },
        );
      }
      await page.waitForTimeout(2000);
    },
    async makeMove(page) {
      const playBtn = page.locator('[data-testid="hand-rail-play"]');
      if ((await playBtn.count()) > 0 && (await playBtn.isEnabled())) {
        await playBtn.click({ force: true });
        return true;
      }
      const cards = page.locator('[data-testid^="hand-card-"]');
      const count = await cards.count();
      if (count > 0) {
        const idx = Math.floor(rand() * count);
        await cards.nth(idx).click({ force: true });
        return true;
      }
      return false;
    },
    async isMyTurn(page) {
      const label = page.locator('[data-testid="turn-indicator-label"]');
      if ((await label.count()) === 0) return false;
      const text = await label.textContent();
      return text && text.trim().length > 0;
    },
  },
  {
    name: 'backgammon',
    slug: 'backgammon_v1',
    url: '/en/games/backgammon',
    hookText: '🎲 ROLL FOR VICTORY!',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(120,53,15,0.95), rgba(217,119,6,0.95))',
      shadow: 'rgba(217,119,6,0.6)',
    },
    actionPhrases: [
      '🎲 DOUBLE SIX!',
      '🏃 BEAR OFF!',
      '👑 BOARD DOMINATION!',
      '🎯 BLOT HIT!',
      '⚡ PRIME BUILT!',
      '🔥 RACE MODE!',
    ],
    captions: [
      'Master the ancient art of Backgammon! 🎲🏆 24 points, 15 checkers, doubling cube - the OG strategy game. Play online for free on arcadeum.games #backgammon #boardgame #tactics',
      'Backgammon but make it INTENSE 🎲🔥 Bar re-entry, bearing off, and gammon/backgammon wins - deep strategy meets luck. Roll your way to victory on arcadeum.games #backgammon #strategy #gaming',
      'The OG dice game goes online 🎲♟️ Pip count, prime formations, and blitz attacks - every roll matters. Play Backgammon free on arcadeum.games #backgammon #boardgame #dice',
      'Backgammon with doubling cube - raise the stakes! 🎲💰 Crawford rule, match play, and tournament mode. Play at arcadeum.games #backgammon #doublingcube #tournament',
      'Ancient Egypt meets modern strategy 🏺🎲 Play Backgammon with the Egypt theme - hieroglyphic boards, golden checkers. arcadeum.games #backgammon #egypt #aesthetic',
      'Galaxy Backgammon - roll dice among the stars! 🌌🎲 Cosmic boards, nebula backgrounds, and star-field animations. arcadeum.games #backgammon #galaxy #aesthetic',
    ],
    moves: [],
    async waitForGame(page) {
      await page.waitForSelector(
        '[data-testid="backgammon-board"], [data-testid="dice-roll-button"], [data-testid="game-board-section"]',
        { timeout: 20000 },
      );
      await sleep(500);
    },
    async makeMove(page) {
      const rollBtn = page.locator('[data-testid="dice-roll-button"]');
      if ((await rollBtn.count()) > 0 && (await rollBtn.isEnabled())) {
        await rollBtn.click({ force: true });
        await sleep(600);
      }
      const movable = page.locator(
        '[data-testid^="checker-point-"]:not([disabled]):not([aria-disabled="true"])',
      );
      const mCount = await movable.count();
      if (mCount > 0) {
        const idx = Math.floor(rand() * mCount);
        await movable.nth(idx).click({ force: true });
        await sleep(400);
        const targets = page.locator('[data-testid^="checker-target-"]');
        if ((await targets.count()) > 0) {
          await targets.first().click({ force: true });
        }
        return true;
      }
      return false;
    },
    async isMyTurn(page) {
      const rollBtn = page.locator(
        '[data-testid="dice-roll-button"]:not([disabled])',
      );
      if ((await rollBtn.count()) > 0) return true;
      const label = page.locator('[data-testid="turn-indicator-label"]');
      if ((await label.count()) === 0) return false;
      const text = await label.textContent();
      return text && text.trim().length > 0;
    },
  },
  {
    name: 'hearts',
    slug: 'hearts_v1',
    url: '/en/games/hearts',
    hookText: '♥ SHOOT THE MOON!',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(220,38,38,0.95), rgba(244,63,94,0.95))',
      shadow: 'rgba(220,38,38,0.6)',
    },
    actionPhrases: ['🃏 CARD PASSING!', '♠ QUEEN OF SPADES!', '🌙 MOON SHOT!'],
    captions: [
      'Dodge Hearts and the Queen of Spades! ♥♠ 4 players, pass 3 cards, shoot the moon - classic trick-taking. Play Hearts free on arcadeum.games #hearts #cardgame #tricktaking',
      'Can you Shoot the Moon without taking a single Heart? ♥🌙 26 points for hearts, 13 for Queen of Spades - avoid them all. arcadeum.games #hearts #cardgame #strategy',
      'The Queen of Spades is coming for you ♠😱 Pass left, pass right, pass across - every round changes. Play Hearts on arcadeum.games #hearts #tricktaking #classic',
      'Hearts card game online - avoid the Queen, win the round! ♥🃏 Void suits, shoot the moon, and nil bids. Play at arcadeum.games #hearts #tricktaking #multiplayer',
    ],
    moves: [],
    async waitForGame(page) {
      await page.waitForSelector(
        '[data-testid="hearts-board"], [data-testid="game-board-section"]',
        { timeout: 20000 },
      );
      await sleep(500);
    },
    async makeMove(page) {
      const playable = page.locator(
        '[data-testid^="hearts-card-"]:not([disabled])',
      );
      if ((await playable.count()) > 0) {
        await playable.first().click({ force: true });
        return true;
      }
      return false;
    },
    async isMyTurn(page) {
      const label = page.locator('[data-testid="turn-indicator-label"]');
      if ((await label.count()) === 0) return false;
      const text = await label.textContent();
      return text && text.trim().length > 0;
    },
  },
  {
    name: 'go',
    slug: 'go_v1',
    url: '/en/games/go',
    hookText: '⚫⚪ SURROUND & CONQUER!',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(30,30,30,0.95), rgba(255,255,255,0.95))',
      shadow: 'rgba(100,100,100,0.6)',
    },
    actionPhrases: [
      '⚫ STONE PLACED!',
      '⚪ GROUP CAPTURED!',
      '🏆 TERRITORY CONTROLLED!',
    ],
    captions: [
      'The ancient game of Go - simple rules, infinite depth! ⚫⚪ 19x19 board, 361 intersections, more atoms than stars. Play free on arcadeum.games #go #baduk #boardgame #strategy',
      'Go is the DEEPEST strategy game ever made ⚫⚪ Liberties, captures, ko fights, and sente - infinite complexity. Play it free on arcadeum.games #go #baduk #strategy',
      'Surround. Capture. Conquer. ⚫⚪ Territory scoring, life and death, and joseki patterns. Play Go online at arcadeum.games #go #baduk #boardgame',
      'Go - the game that defeated AI before chess ⚫⚪ Monte Carlo tree search meets human intuition. Play at arcadeum.games #go #baduk #deepeststrategy',
    ],
    moves: [],
    async waitForGame(page) {
      await page.waitForSelector(
        '[data-testid="go-board"], [data-testid="game-board-section"]',
        { timeout: 20000 },
      );
      await sleep(500);
    },
    async makeMove(page) {
      const playable = page.locator(
        '[data-testid^="go-cell-"]:not([disabled])',
      );
      if ((await playable.count()) > 0) {
        // Pick a random empty intersection for varied shorts.
        const count = await playable.count();
        const index = Math.floor(rand() * Math.min(count, 40));
        await playable.nth(index).click({ force: true });
        return true;
      }
      return false;
    },
    async isMyTurn(page) {
      const label = page.locator('[data-testid="turn-indicator-label"]');
      if ((await label.count()) === 0) return false;
      const text = await label.textContent();
      return text && text.trim().length > 0;
    },
  },
  {
    name: 'glimworm',
    slug: 'glimworm_v1',
    url: '/en/games/glimworm',
    hookText: '🐍 NEON GLIMWORM!',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(74,222,128,0.95), rgba(168,85,247,0.95))',
      shadow: 'rgba(74,222,128,0.6)',
    },
    actionPhrases: ['✨ GLOW BOOST!', '🌀 DRIFT TURN!', '💥 HIGH SCORE!'],
    captions: [
      "Glide, glow, and survive the neon grid! 🐍✨ Real-time multiplayer snake - eat, grow, don't crash. Free at arcadeum.games #glimworm #arcade #indiegames",
      'Snake went MULTIPLAYER and it goes HARD 🐍🔥 Neon aesthetics, power-ups, and 8-player battles. Play Glimworm on arcadeum.games #glimworm #snakegame',
      'Neon vibes, addictive gameplay 🐍💜 Boost pads, shrink zones, and collision mechanics. Play Glimworm free on arcadeum.games #arcade #casualgame',
      'Glimworm - competitive multiplayer snake! 🐍⚡ Leaderboards, daily challenges, and seasonal skins. Play at arcadeum.games #glimworm #multiplayer #competitive',
    ],
    moves: [],
    async waitForGame(page) {
      await page.waitForSelector('canvas, [data-testid="game-board-section"]', {
        timeout: 20000,
      });
      await sleep(500);
    },
    async makeMove(page) {
      await page.keyboard.press(
        randomElement(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']),
      );
      return true;
    },
    async isMyTurn() {
      return true;
    },
  },
  {
    name: 'cat-dash',
    slug: 'cat_dash_v1',
    url: '/en/games/cat-dash',
    hookText: '🐱 RUN FAST, DODGE ALL!',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(249,115,22,0.95), rgba(234,179,8,0.95))',
      shadow: 'rgba(249,115,22,0.6)',
    },
    actionPhrases: [
      '🐾 PURRFECT JUMP!',
      '⚡ SPEED BOOST!',
      '🐟 FISH COLLECTED!',
    ],
    captions: [
      'Dash, leap, and collect treats in Cat Dash! 🐱🏃 Endless runner, increasing speed, obstacle variety. Free on arcadeum.games #catdash #runner #casualgames',
      'This cat goes FAST 🐱💨 Power-ups, coin collection, and distance multipliers. How far can you run? arcadeum.games #catdash #arcade #runner',
      'Jump over everything. Collect everything. 🐱🐟 One-tap controls, combo scoring, and daily distance challenges. Play Cat Dash on arcadeum.games #catdash #runner',
      'Cat Dash - the cutest endless runner! 🐱⭐ Unlockable cat skins, obstacle courses, and global leaderboards. Play at arcadeum.games #catdash #cutegame #runner',
    ],
    moves: [],
    async waitForGame(page) {
      await page.waitForSelector('canvas, [data-testid="game-board-section"]', {
        timeout: 20000,
      });
      await sleep(500);
    },
    async makeMove(page) {
      await page.keyboard.press('Space');
      return true;
    },
    async isMyTurn() {
      return true;
    },
  },
  {
    name: 'texas-holdem',
    slug: 'texas_holdem_v1',
    url: '/en/games/texas-holdem',
    hookText: '🃏 ALL IN OR FOLD?',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(22,101,52,0.95), rgba(217,119,6,0.95))',
      shadow: 'rgba(22,101,52,0.6)',
    },
    actionPhrases: ['💰 RAISE!', '🃏 POCKET ACES!', '🔥 ALL IN!'],
    captions: [
      "High-stakes poker action - can you read the bluff? 🃏💰 2-card hand, 5 community cards, pot odds - real Texas Hold'em. Play free on arcadeum.games #poker #texasholdem #cardgames",
      "Go all in or fold? Texas Hold'em with real opponents! ♠️🔥 Preflop, flop, turn, river - four betting rounds, one winner. arcadeum.games #pokergame #multiplayer #arcadeumgames",
      "Your poker face vs the world 🃏😏 Bluffing, raising, and all-in moments - every hand is a battle. Play Texas Hold'em on arcadeum.games #poker #texasholdem",
      "Texas Hold'em with pot odds and hand rankings 🃏📊 Royal flush to high card - know your hands, read your opponents. Play at arcadeum.games #poker #handranking #strategy",
    ],
    moves: [],
    async waitForGame(page) {
      await page.waitForSelector(
        '[data-testid="poker-table"], [data-testid="game-board-section"], [data-testid="poker-hand"]',
        { timeout: 20000 },
      );
      await sleep(1000);
    },
    async makeMove(page) {
      const callBtn = page.locator(
        '[data-testid="poker-call-button"], button:has-text("Call"), button:has-text("Check")',
      );
      if ((await callBtn.count()) > 0 && (await callBtn.first().isEnabled())) {
        await callBtn.first().click({ force: true });
        return true;
      }
      const raiseBtn = page.locator(
        '[data-testid="poker-raise-button"], button:has-text("Raise")',
      );
      if (
        (await raiseBtn.count()) > 0 &&
        (await raiseBtn.first().isEnabled())
      ) {
        await raiseBtn.first().click({ force: true });
        return true;
      }
      const foldBtn = page.locator(
        '[data-testid="poker-fold-button"], button:has-text("Fold")',
      );
      if ((await foldBtn.count()) > 0 && (await foldBtn.first().isEnabled())) {
        await foldBtn.first().click({ force: true });
        return true;
      }
      return false;
    },
    async isMyTurn(page) {
      const label = page.locator('[data-testid="turn-indicator-label"]');
      if ((await label.count()) === 0) return false;
      const text = await label.textContent();
      return text && text.trim().length > 0;
    },
  },
  {
    name: 'spades',
    slug: 'spades_v1',
    url: '/en/games/spades',
    hookText: '♠️ BID & DOMINATE!',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(30,30,30,0.95), rgba(59,130,246,0.95))',
      shadow: 'rgba(59,130,246,0.6)',
    },
    actionPhrases: ['♠️ TRUMP CARD!', '🎯 TRICK WON!', '👑 NIL BID!'],
    captions: [
      'Team up and dominate in Spades! ♠️🏆 4 players, 2 teams, trump cards - bid smart, play smart. Play with friends on arcadeum.games #spades #cardgame #tricktaking',
      'Can you nail the blind nil? Spades online! ♠️🔥 Bag penalties, nil bids, and book counting - team strategy at its finest. Free at arcadeum.games #spadesreels #strategy #arcadeumgames',
      'Spades requires TRUST 🤝♠️ Communication, bidding accuracy, and trump management - your partner depends on you. Play with friends on arcadeum.games #spades #multiplayer #cardgame',
      'Spades - the ultimate team card game! ♠️📊 Bag tracking, nil bids, and overtrick penalties. Play at arcadeum.games #spades #teambased #competitive',
    ],
    moves: [],
    async waitForGame(page) {
      await page.waitForSelector(
        '[data-testid="spades-board"], [data-testid="game-board-section"]',
        { timeout: 20000 },
      );
      await sleep(500);
    },
    async makeMove(page) {
      const playable = page.locator(
        '[data-testid^="spades-card-"]:not([disabled])',
      );
      if ((await playable.count()) > 0) {
        const count = await playable.count();
        const idx = Math.floor(rand() * count);
        await playable.nth(idx).click({ force: true });
        return true;
      }
      const bidBtn = page.locator(
        '[data-testid^="spades-bid-"], button:has-text("Bid")',
      );
      if ((await bidBtn.count()) > 0 && (await bidBtn.first().isEnabled())) {
        await bidBtn.first().click({ force: true });
        return true;
      }
      return false;
    },
    async isMyTurn(page) {
      const label = page.locator('[data-testid="turn-indicator-label"]');
      if ((await label.count()) === 0) return false;
      const text = await label.textContent();
      return text && text.trim().length > 0;
    },
  },
  {
    name: 'pachisi',
    slug: 'pachisi_v1',
    url: '/en/games/pachisi',
    hookText: '🎲 ROYAL RACE!',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(217,119,6,0.95), rgba(168,85,247,0.95))',
      shadow: 'rgba(217,119,6,0.6)',
    },
    actionPhrases: [
      '🎲 LUCKY ROLL!',
      '🏃 TOKEN ADVANCE!',
      '👑 SAFE ZONE!',
      '💥 TOKEN CAPTURED!',
      '🎯 PERFECT MOVE!',
      '🌟 SAFE SQUARE!',
      '🏁 HOME STRETCH!',
    ],
    captions: [
      'The ancient game of Pachisi - roll dice and race to the center! 🎲👑 4 tokens, safe zones, and home stretch - classic Ludo strategy. arcadeum.games #pachisi #boardgame #strategy',
      'Pachisi online - will your tokens make it home? 🎲🏆 Block, capture, and race - every roll changes the game. Play free on arcadeum.games #boardgamereels #classic',
      "Roll the dice. Race home. Don't get captured! 🎲🏃 Star squares, bar re-entry, and golden tokens. Play Pachisi on arcadeum.games #pachisi #boardgame",
      'Pachisi - the royal board game goes online! 🎲👑 4-player multiplayer, tournament mode, and daily challenges. Play at arcadeum.games #pachisi #royalgame #multiplayer',
      'Western Pachisi - roll dice in the wild west! 🤠🎲 Cowboy tokens, desert boards, and gold rush races. arcadeum.games #pachisi #western #aesthetic',
      'Fantasy Pachisi - magical tokens race through enchanted lands! 🧙🎲 Dragon squares, wizard safe zones, and mythical dice. arcadeum.games #pachisi #fantasy #boardgame',
      'Crime Pachisi - race through the city streets! 🕵️🎲 Noir boards, detective tokens, and heist-themed safe houses. arcadeum.games #pachisi #crime #aesthetic',
    ],
    moves: [],
    async waitForGame(page) {
      await page.waitForSelector(
        '[data-testid="pachisi-board"], [data-testid="game-board-section"], [data-testid="dice-roll-button"]',
        { timeout: 25000 },
      );
      await sleep(800);
    },
    async makeMove(page) {
      const rollBtn = page.locator(
        '[data-testid="dice-roll-button"]:not([disabled])',
      );
      if ((await rollBtn.count()) > 0) {
        await rollBtn.click({ force: true });
        await sleep(1000);
      }
      const tokenSelectors = [
        '[data-testid^="pachisi-token-0"]',
        '[data-testid^="pachisi-token-1"]',
        '[data-testid^="pachisi-token-2"]',
        '[data-testid^="pachisi-token-3"]',
        '[data-testid^="pachisi-token-"]:not([disabled]):not([aria-disabled="true"])',
      ];
      for (const sel of tokenSelectors) {
        const tokens = page.locator(sel);
        const count = await tokens.count();
        if (count > 0) {
          const activeIdx = Math.floor(rand() * count);
          const token = tokens.nth(activeIdx);
          const isDisabled = await token.getAttribute('disabled');
          const ariaDisabled = await token.getAttribute('aria-disabled');
          if (!isDisabled && ariaDisabled !== 'true') {
            await token.click({ force: true });
            return true;
          }
        }
      }
      return false;
    },
    async isMyTurn(page) {
      const rollBtn = page.locator(
        '[data-testid="dice-roll-button"]:not([disabled])',
      );
      if ((await rollBtn.count()) > 0) return true;
      const movable = page.locator(
        '[data-testid^="pachisi-token-"]:not([disabled]):not([aria-disabled="true"])',
      );
      if ((await movable.count()) > 0) return true;
      const label = page.locator('[data-testid="turn-indicator-label"]');
      if ((await label.count()) === 0) return false;
      const text = await label.textContent();
      return text && text.trim().length > 0;
    },
  },
  {
    name: 'tower-defense',
    slug: 'tower_defense_v1',
    url: '/en/games/tower-defense',
    hookText: '🏰 HOLD THE LINE!',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(34,197,94,0.95), rgba(21,128,61,0.95))',
      shadow: 'rgba(34,197,94,0.6)',
    },
    actionPhrases: [
      '🏹 TOWER BUILT!',
      '💣 SPLASH DAMAGE!',
      '❄️ FROZEN SOLID!',
      '🎯 SNIPER SHOT!',
      '🐉 BOSS DOWN!',
      '🏰 BASE HELD!',
    ],
    captions: [
      'Build. Upgrade. Survive. 🏰🏹 Co-op tower defense with cannons, frost and snipers - hold the base against every wave. Play free on arcadeum.games #towerdefense #strategy #coop',
      'Can your defense survive wave 12? 🐉💣 Turn-based tower defense you can play with friends or AI bots. arcadeum.games #towerdefense #gaming #strategygame',
      'Corners are everything in tower defense 🎯❄️ Place towers where the path bends and watch the wave melt. Play at arcadeum.games #towerdefense #tdgame',
    ],
    moves: [],
    async waitForGame(page) {
      await page.waitForSelector(
        '[data-testid="td-board"], [data-testid="game-board-section"]',
        { timeout: 25000 },
      );
      await sleep(800);
    },
    async makeMove(page) {
      const endTurn = page.locator(
        '[data-testid="td-end-turn"]:not([disabled])',
      );
      if ((await endTurn.count()) === 0) return false;
      const palette = page.locator(
        '[data-testid^="td-palette-"]:not([disabled])',
      );
      if ((await palette.count()) > 0 && rand() < 0.7) {
        await palette.nth(Math.floor(rand() * (await palette.count()))).click({
          force: true,
        });
        const tiles = page.locator('[data-testid^="td-tile-"]');
        const tileCount = await tiles.count();
        if (tileCount > 0) {
          await tiles
            .nth(Math.floor(rand() * tileCount))
            .click({ force: true });
          return true;
        }
      }
      await endTurn.click({ force: true });
      return true;
    },
    async isMyTurn(page) {
      const endTurn = page.locator(
        '[data-testid="td-end-turn"]:not([disabled])',
      );
      return (await endTurn.count()) > 0;
    },
  },
  {
    name: '2048',
    slug: '2048_v1',
    url: '/en/games/2048',
    hookText: '🧩 MERGE TO WIN!',
    hookColors: {
      gradient:
        'linear-gradient(135deg, rgba(20,184,166,0.95), rgba(249,115,22,0.95))',
      shadow: 'rgba(20,184,166,0.6)',
    },
    actionPhrases: ['🔢 BIG MERGE!', '⚡ COMBO SLIDE!', '🏆 NEW HIGH SCORE!'],
    captions: [
      'Can you reach 2048? Swipe and merge! 🧩🔥 4x4 grid, tile sliding, and exponential scoring - how high can you go? Play on arcadeum.games #2048 #puzzle #brainteaser',
      "2048 is ADDICTIVE - once you start you can't stop 🧩💯 Corner strategy, tile management, and merge chains. Play free on arcadeum.games #2048 #puzzle #gaming",
      'Merge tiles, chase the 2048! 🧩🏆 Undo moves, high score tracking, and endless mode. How high can you score? arcadeum.games #2048 #puzzle',
      '2048 puzzle game - slide, merge, win! 🧩⚡ Smooth animations, score multipliers, and daily puzzles. Play at arcadeum.games #2048 #puzzle #slide',
    ],
    moves: [],
    async waitForGame(page) {
      await page.waitForSelector(
        'canvas, [data-testid="game-board-section"], [data-testid="2048-grid"]',
        { timeout: 20000 },
      );
      await sleep(500);
    },
    async makeMove(page) {
      const directions = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
      await page.keyboard.press(randomElement(directions));
      return true;
    },
    async isMyTurn() {
      return true;
    },
  },
];

const FALLBACK_GAME_SLUGS = [
  'critical_v1',
  'sea_battle_v1',
  'texas_holdem_v1',
  'glimworm_v1',
  'tic_tac_toe_v1',
  'cascade_v1',
  'chess_v1',
  'checkers_v1',
  'cat_dash_v1',
  'backgammon_v1',
  'hearts_v1',
  'spades_v1',
  'go_v1',
  'pachisi_v1',
];

function loadBackendGameCatalogSlugs() {
  try {
    const catalogPath = path.join(
      rootDir,
      'apps',
      'be',
      'src',
      'games',
      'games.catalog.ts',
    );
    const content = fs.readFileSync(catalogPath, 'utf8');
    const matches = Array.from(
      content.matchAll(/gameId:\s*'([^']+)'/g),
      (m) => m[1],
    );
    if (matches.length > 0) {
      return Array.from(new Set(matches));
    }
  } catch {}
  return FALLBACK_GAME_SLUGS;
}

const ALL_GAME_SLUGS = loadBackendGameCatalogSlugs();

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function log(level, message, data = null) {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
  if (data) {
    console.log(`${prefix} ${message}`, JSON.stringify(data, null, 2));
  } else {
    console.log(`${prefix} ${message}`);
  }
}

// Seeded when a scenario seed is known (deterministic re-runs), else Math.random.
let rand = Math.random;
function useSeed(seed) {
  if (Number.isInteger(seed)) rand = createRng(seed);
}

function randomInt(min, max) {
  return Math.floor(rand() * (max - min + 1)) + min;
}

function randomElement(array) {
  return array[Math.floor(rand() * array.length)];
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function ensureDir(dirPath) {
  try {
    await mkdir(dirPath, { recursive: true });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
}

async function getLatestFile(dirPath) {
  const files = await readdir(dirPath);
  if (files.length === 0) return null;
  let latestFile = null;
  let latestTime = 0;
  for (const file of files) {
    const filePath = path.join(dirPath, file);
    const fileStat = await stat(filePath);
    if (fileStat.mtimeMs > latestTime) {
      latestTime = fileStat.mtimeMs;
      latestFile = filePath;
    }
  }
  return latestFile;
}

async function cleanDirectory(dirPath) {
  try {
    const files = await readdir(dirPath);
    for (const file of files) {
      await unlink(path.join(dirPath, file));
    }
  } catch {}
}

async function cleanOldOutput(maxAgeDays) {
  try {
    const files = await readdir(CONFIG.outputDir);
    const now = Date.now();
    const maxAge = maxAgeDays * 24 * 60 * 60 * 1000;
    let deleted = 0;
    for (const file of files) {
      const filePath = path.join(CONFIG.outputDir, file);
      const s = await stat(filePath);
      if (now - s.mtimeMs > maxAge) {
        await unlink(filePath);
        deleted++;
      }
    }
    if (deleted > 0) log('info', `Cleaned ${deleted} old output files`);
  } catch {}
}

async function injectLoadingOverlay(page) {
  try {
    await page.evaluate(() => {
      const existing = document.getElementById('arcadeum-loading-overlay');
      if (existing) existing.remove();

      const overlay = document.createElement('div');
      overlay.id = 'arcadeum-loading-overlay';
      overlay.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 9999998;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 16px;
        background: linear-gradient(135deg, #0a0e1a 0%, #0f1629 50%, #0a0e1a 100%);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        pointer-events: none;
      `;

      const style = document.createElement('style');
      style.textContent = `
        @keyframes arcadeumSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes arcadeumPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(0.96); }
        }
        @keyframes arcadeumDot {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
        @keyframes arcadeumFadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `;
      document.head.appendChild(style);

      const ring = document.createElement('div');
      ring.style.cssText = `
        width: 56px; height: 56px;
        border: 3px solid rgba(99,102,241,0.2);
        border-top-color: #6366f1;
        border-right-color: #818cf8;
        border-radius: 50%;
        animation: arcadeumSpin 0.9s linear infinite;
      `;

      const logo = document.createElement('div');
      logo.style.cssText = `
        font-size: 22px;
        font-weight: 900;
        letter-spacing: -0.5px;
        background: linear-gradient(135deg, #818cf8, #6366f1);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        animation: arcadeumPulse 2s ease-in-out infinite;
      `;
      logo.textContent = 'arcadeum.games';

      const dots = document.createElement('div');
      dots.style.cssText = `display: flex; gap: 6px; animation: arcadeumFadeIn 0.4s ease forwards;`;
      for (let i = 0; i < 3; i++) {
        const dot = document.createElement('div');
        dot.style.cssText = `
          width: 7px; height: 7px;
          background: #6366f1;
          border-radius: 50%;
          animation: arcadeumDot 1.2s ease-in-out infinite;
          animation-delay: ${i * 0.2}s;
        `;
        dots.appendChild(dot);
      }

      overlay.appendChild(ring);
      overlay.appendChild(logo);
      overlay.appendChild(dots);
      document.body.appendChild(overlay);
    });
  } catch {}
}

async function removeLoadingOverlay(page) {
  try {
    await page.evaluate(() => {
      const overlay = document.getElementById('arcadeum-loading-overlay');
      if (overlay) {
        overlay.style.transition = 'opacity 0.4s ease';
        overlay.style.opacity = '0';
        setTimeout(() => overlay.remove(), 400);
      }
    });
  } catch {}
}

async function injectThemeBadge(page, themeName, themeEmoji) {
  if (!themeName) return;
  try {
    await page.evaluate(
      ({ name, emoji }) => {
        const existing = document.getElementById('arcadeum-theme-badge');
        if (existing) existing.remove();

        const badge = document.createElement('div');
        badge.id = 'arcadeum-theme-badge';
        badge.style.cssText = `
        position: fixed;
        top: 16px;
        right: 16px;
        z-index: 999997;
        pointer-events: none;
        background: rgba(0,0,0,0.65);
        backdrop-filter: blur(8px);
        color: #ffffff;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.5px;
        text-transform: uppercase;
        padding: 6px 14px;
        border-radius: 20px;
        border: 1px solid rgba(255,255,255,0.2);
        box-shadow: 0 4px 16px rgba(0,0,0,0.4);
        opacity: 0;
        transform: translateY(-8px);
        transition: opacity 0.4s ease, transform 0.4s ease;
      `;
        badge.textContent = `${emoji} ${name} theme`;
        document.body.appendChild(badge);
        requestAnimationFrame(() => {
          badge.style.opacity = '1';
          badge.style.transform = 'translateY(0)';
        });
      },
      { name: themeName, emoji: themeEmoji || '🎨' },
    );
  } catch {}
}

async function injectKineticHookOverlay(page, game) {
  try {
    const colors = game.hookColors || {
      gradient:
        'linear-gradient(135deg, rgba(139, 92, 246, 0.95), rgba(59, 130, 246, 0.95))',
      shadow: 'rgba(139, 92, 246, 0.6)',
    };
    await page.evaluate(
      ({ hookText, gradient, shadow }) => {
        const existing = document.getElementById(
          'arcadeum-shorts-hook-overlay',
        );
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'arcadeum-shorts-hook-overlay';
        overlay.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 999999;
        pointer-events: none;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;

        const pulseRing = document.createElement('div');
        pulseRing.style.cssText = `
          position: absolute;
          inset: -6px;
          border-radius: 9999px;
          border: 2px solid ${shadow};
          animation: hookPulseRing 1.5s ease-out infinite;
          pointer-events: none;
        `;

        const badge = document.createElement('div');
        badge.id = 'arcadeum-hook-badge';
        badge.style.cssText = `position: relative;`;
        badge.innerHTML = `
        <div style="
          background: ${gradient};
          color: #ffffff;
          font-size: 19px;
          font-weight: 900;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          padding: 10px 22px;
          border-radius: 9999px;
          border: 2px solid rgba(255, 255, 255, 0.45);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6), 0 0 20px ${shadow};
          display: flex;
          align-items: center;
          gap: 8px;
          animation: popInBounce 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
          position: relative;
        ">
          ${hookText}
        </div>
      `;

        const watermark = document.createElement('div');
        watermark.style.cssText = `
          position: fixed;
          bottom: 20px;
          left: 16px;
          z-index: 999998;
          pointer-events: none;
          font-family: -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          color: rgba(255,255,255,0.55);
          text-transform: uppercase;
        `;
        watermark.textContent = 'arcadeum.games';
        document.body.appendChild(watermark);

        const style = document.createElement('style');
        style.textContent = `
        @keyframes popInBounce {
          0% { transform: scale(0.4) translateY(-30px); opacity: 0; }
          70% { transform: scale(1.08) translateY(0); opacity: 1; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        @keyframes actionFlash {
          0% { transform: scale(0.6) rotate(-4deg); opacity: 0; }
          50% { transform: scale(1.15) rotate(2deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes hookPulseRing {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(1.6); opacity: 0; }
        }
      `;

        badge.appendChild(pulseRing);
        overlay.appendChild(style);
        overlay.appendChild(badge);
        document.body.appendChild(overlay);

        setTimeout(() => {
          if (badge) {
            badge.style.transition = 'all 0.5s ease';
            badge.style.opacity = '0';
            badge.style.transform = 'translateY(-20px) scale(0.8)';
            setTimeout(() => badge.remove(), 500);
          }
        }, 3500);
      },
      {
        hookText: game.hookText || '🎮 PLAY FREE ON ARCADEUM',
        gradient: colors.gradient,
        shadow: colors.shadow,
      },
    );
  } catch {}
}

async function showActionBadge(page, phrase) {
  try {
    await page.evaluate((text) => {
      const overlay = document.getElementById('arcadeum-shorts-hook-overlay');
      if (!overlay) return;
      const actionBadge = document.createElement('div');
      actionBadge.style.cssText = `
        background: linear-gradient(135deg, rgba(239, 68, 68, 0.95), rgba(245, 158, 11, 0.95));
        color: #ffffff;
        font-size: 17px;
        font-weight: 800;
        letter-spacing: 0.5px;
        text-transform: uppercase;
        padding: 8px 18px;
        border-radius: 9999px;
        border: 2px solid rgba(255, 255, 255, 0.5);
        box-shadow: 0 8px 25px rgba(239, 68, 68, 0.6);
        animation: actionFlash 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        margin-top: 4px;
      `;
      actionBadge.textContent = text;
      overlay.appendChild(actionBadge);
      setTimeout(() => {
        actionBadge.style.transition = 'all 0.4s ease';
        actionBadge.style.opacity = '0';
        actionBadge.style.transform = 'scale(0.8)';
        setTimeout(() => actionBadge.remove(), 400);
      }, 1500);
    }, phrase);
  } catch {}
}

async function showMoveCounter(page, moveCount) {
  try {
    await page.evaluate((count) => {
      let counter = document.getElementById('arcadeum-move-counter');
      if (!counter) {
        counter = document.createElement('div');
        counter.id = 'arcadeum-move-counter';
        counter.style.cssText = `
          position: fixed;
          bottom: 60px;
          left: 16px;
          z-index: 999999;
          pointer-events: none;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: rgba(0, 0, 0, 0.7);
          color: #ffffff;
          font-size: 14px;
          font-weight: 700;
          padding: 6px 14px;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(8px);
          transition: all 0.3s ease;
        `;
        document.body.appendChild(counter);
      }
      counter.textContent = `MOVE ${count}`;
      counter.style.opacity = '1';
      counter.style.transform = 'scale(1.1)';
      setTimeout(() => {
        counter.style.transform = 'scale(1)';
      }, 150);
    }, moveCount);
  } catch {}
}

async function removeMoveCounter(page) {
  try {
    await page.evaluate(() => {
      const counter = document.getElementById('arcadeum-move-counter');
      if (counter) {
        counter.style.transition = 'all 0.3s ease';
        counter.style.opacity = '0';
        setTimeout(() => counter.remove(), 300);
      }
    });
  } catch {}
}

async function requestApproval(videoPath, caption, gameName, options = {}) {
  if (!CONFIG.enableApproval) {
    log('info', 'Approval flow disabled, posting directly');
    return { approved: true, autoApproved: false, pendingId: null };
  }

  await ensureDir(CONFIG.pendingDir);
  const id = `gameplay_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const pending = {
    id,
    videoPath,
    caption,
    game: gameName,
    status: 'pending',
    createdAt: new Date().toISOString(),
    voiceUnavailable: options.voiceUnavailable || false,
    note: options.voiceUnavailable
      ? '⚠️ Voice unavailable (edge-tts offline)'
      : undefined,
  };

  const metadataPath = path.join(CONFIG.pendingDir, `${id}.json`);
  await writeFile(metadataPath, JSON.stringify(pending, null, 2), {
    mode: 0o666,
  });

  try {
    const response = await axios.post(
      `${CONFIG.tgBotUrl}/shorts-factory/pending`,
      pending,
      { timeout: 15000 },
    );
    if (response.data?.messageId) {
      pending.messageId = response.data.messageId;
      await writeFile(metadataPath, JSON.stringify(pending, null, 2));
    }
  } catch (err) {
    log('warn', 'Failed to notify Telegram bot, proceeding with auto-approve', {
      error: err.message,
    });
    return { approved: true, autoApproved: true, pendingId: id };
  }

  const startTime = Date.now();
  log(
    'info',
    `Polling for approval (timeout: ${CONFIG.approvalTimeoutMs / 60000}min)...`,
  );

  while (Date.now() - startTime < CONFIG.approvalTimeoutMs) {
    await sleep(CONFIG.pollIntervalMs);
    try {
      const raw = await readFile(metadataPath, 'utf-8');
      const data = JSON.parse(raw);
      if (data.status === 'approved')
        return { approved: true, autoApproved: false, pendingId: id };
      if (data.status === 'regenerated')
        return { approved: false, regenerated: true, pendingId: id };
    } catch {}
  }

  return { approved: true, autoApproved: true, pendingId: id };
}

async function reportResult(
  id,
  success,
  message,
  platforms,
  failedPlatforms = [],
) {
  if (!CONFIG.enableApproval || !id) return;
  try {
    await axios.post(
      `${CONFIG.tgBotUrl}/shorts-factory/result`,
      {
        id,
        pendingId: id,
        success,
        status: success ? 'posted' : 'failed',
        message,
        platforms,
        failedPlatforms,
        result: { success, message, platforms, failedPlatforms },
      },
      { timeout: 30000 },
    );
    log('info', 'Reported result to Telegram bot');
  } catch (err) {
    log('warn', 'Failed to report result to Telegram bot', {
      error: err.message,
    });
  }
}

// ============================================================================
// AUDIO TRACKS
// ============================================================================

const DEFAULT_CDN_BASE = 'https://pub-e993f933ebf045b8af6797750ef1439d.r2.dev';
const CDN_BASE = (
  process.env.SHORTS_CDN_URL ||
  process.env.NEXT_PUBLIC_CDN_URL ||
  DEFAULT_CDN_BASE
).replace(/\/+$/, '');
const TRACKS_JSON_URL = `${CDN_BASE}/music/tracks.json`;

let cachedTracks = null;

async function getAudioTracks() {
  if (cachedTracks) return cachedTracks;
  try {
    log('info', `Fetching tracks from ${TRACKS_JSON_URL}`);
    const response = await axios.get(TRACKS_JSON_URL, { timeout: 10000 });
    const tracks = response.data
      .filter((t) => t.src && t.src.endsWith('.mp3'))
      .map((t) =>
        t.src.startsWith('http')
          ? t.src
          : `${CDN_BASE}/${t.src.replace(/^\/+/, '')}`,
      );
    if (tracks.length > 0) {
      cachedTracks = tracks;
      log('info', `Loaded ${tracks.length} audio tracks from CDN`);
      return tracks;
    }
  } catch (err) {
    log('warn', `Failed to fetch tracks.json: ${err.message}`);
  }
  cachedTracks = [`${CDN_BASE}/music/battleship-grid.mp3`];
  return cachedTracks;
}

// ============================================================================
// GAMEPLAY RECORDING (parameterized viewport)
// ============================================================================

async function recordSession(
  game,
  viewport,
  maxDurationMs,
  label,
  isMobile = false,
  options = {},
) {
  log(
    'info',
    `Recording ${label} session (${viewport.width}x${viewport.height})...`,
  );

  const botTokens = await getBotTokens();
  const accessToken = botTokens?.accessToken || '';
  const refreshToken = botTokens?.refreshToken || '';

  let browser = null;

  try {
    await ensureDir(CONFIG.rawCapturesDir);

    browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--background-color=0xff080c18',
        '--blink-settings=forceDarkModeEnabled=true',
      ],
    });

    const contextOptions = {
      viewport,
      recordVideo: {
        dir: CONFIG.rawCapturesDir,
        size: options.videoSize || viewport,
      },
    };

    if (isMobile) {
      contextOptions.isMobile = true;
      contextOptions.hasTouch = true;
      contextOptions.userAgent =
        'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1';
    }

    const context = await browser.newContext(contextOptions);
    const sessionStartTime = Date.now();

    await context.addInitScript(() => {
      try {
        if (document.documentElement) {
          document.documentElement.style.backgroundColor = '#080c18';
        }
        const style = document.createElement('style');
        style.id = 'arcadeum-anti-white-screen';
        style.textContent = `
          html, body {
            background-color: #080c18 !important;
            color-scheme: dark !important;
          }
        `;
        (document.head || document.documentElement).appendChild(style);
      } catch {}
    });

    await context.addInitScript(
      ({ accessToken, refreshToken, gameSlugs }) => {
        try {
          if (accessToken) {
            const session = {
              accessToken,
              refreshToken,
              expiresAt: Date.now() + 60 * 60 * 1000,
            };
            localStorage.setItem('arcadeum_session', JSON.stringify(session));
            localStorage.setItem('arcadeum_access_token', accessToken);
            if (refreshToken) {
              localStorage.setItem('arcadeum_refresh_token', refreshToken);
            }
          }
          const completedMap = {};
          (gameSlugs || []).forEach((slug) => {
            completedMap[slug] = Date.now();
          });
          localStorage.setItem(
            'arcadeum_tutorials_v1',
            JSON.stringify({
              state: { completedAt: completedMap, dismissedAt: completedMap },
              version: 0,
            }),
          );
        } catch {}
      },
      {
        accessToken,
        refreshToken,
        gameSlugs: ALL_GAME_SLUGS,
      },
    );

    if (accessToken) {
      log('info', `${label}: bot auth tokens injected into browser context`);
    } else {
      log(
        'warn',
        `${label}: No bot auth - quickplay may fail if auth is required. Set SHORTS_FACTORY_BOT_EMAIL/PASSWORD in .env.`,
      );
    }

    const page = await context.newPage();
    try {
      const cdp = await context.newCDPSession(page);
      await cdp.send('Emulation.setDefaultBackgroundColorOverride', {
        color: { r: 8, g: 12, b: 24, a: 1 },
      });
    } catch (e) {
      log(
        'warn',
        `${label}: failed to set CDP background override: ${e.message}`,
      );
    }

    await injectLoadingOverlay(page);

    const gameUrl = `${CONFIG.baseUrl}${options.url || game.url}`;
    await page.goto(gameUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await injectLoadingOverlay(page);

    const dismissAnyOverlays = async () => {
      try {
        const dismissSelectors = [
          '[data-testid="tutorial-close-button"]',
          '[data-testid="tutorial-skip-button"]',
          '[data-testid="tutorial-finish-button"]',
          '[data-testid="tutorial-blocker"]',
          '[data-testid="close-rules-button"]',
          '[data-testid="close-modal"]',
          '[data-testid="modal-close-button"]',
          '[data-testid="rules-modal-got-it-button"]',
          '[data-testid="rules-modal"] button[data-testid="modal-close-button"]',
          'button[aria-label*="Close"]',
          'button:has-text("✕")',
          'button:has-text("Got it")',
          'button:has-text("Skip")',
        ];
        for (const sel of dismissSelectors) {
          const loc = page.locator(sel);
          if ((await loc.count()) > 0 && (await loc.first().isVisible())) {
            await loc
              .first()
              .click({ force: true })
              .catch(() => {});
            await sleep(200);
          }
        }
      } catch {}
    };

    await dismissAnyOverlays();

    log('info', `${label}: looking for Play vs AI button...`);
    const quickplayBtn = page
      .locator('[data-testid="quickplay-ai-button"]')
      .first();
    await quickplayBtn.waitFor({ state: 'visible', timeout: 10000 });
    await quickplayBtn.click({ force: true });
    log('info', `${label}: clicked Play vs AI`);

    log('info', `${label}: looking for Start Game button...`);
    await dismissAnyOverlays();

    const startBtn = page.locator('[data-testid="start-with-bots-button"]');
    await startBtn.waitFor({ state: 'visible', timeout: 15000 });

    const themes = await page
      .locator('[data-testid^="cascade-variant-"]')
      .all();
    if (themes.length > 0) {
      const randomTheme = themes[Math.floor(rand() * themes.length)];
      await randomTheme.click({ force: true });
      log(
        'info',
        `${label}: selected theme ${await randomTheme.getAttribute('data-testid')}`,
      );
      await sleep(500);
    }

    await dismissAnyOverlays();

    await startBtn
      .evaluate((btn) => btn.click())
      .catch(async () => {
        await startBtn.click({ force: true });
      });
    log('info', `${label}: clicked Start Game`);

    // Step 3: Wait for game board
    await game.waitForGame(page);
    await dismissAnyOverlays();
    log('info', `${label}: game board loaded`);

    await removeLoadingOverlay(page);

    const gameplayStartOffsetMs = Math.max(
      0,
      Date.now() - sessionStartTime - 250,
    );
    log(
      'info',
      `${label}: gameplay ready (accurate trim offset: ${(gameplayStartOffsetMs / 1000).toFixed(2)}s)`,
    );

    const urlThemeMatch = (options.url || game.url).match(/[?&]theme=([^&]+)/);
    if (urlThemeMatch) {
      const themeId = urlThemeMatch[1];
      const THEME_LABELS = {
        cyberpunk: { name: 'Cyberpunk', emoji: '🌆' },
        underwater: { name: 'Underwater', emoji: '🌊' },
        adventure: { name: 'Adventure', emoji: '⛰️' },
        crime: { name: 'Crime', emoji: '🕵️' },
        horror: { name: 'Horror', emoji: '👻' },
        'high-altitude-hike': { name: 'Mountain', emoji: '🏔️' },
        galaxy: { name: 'Galaxy', emoji: '🌌' },
        fantasy: { name: 'Fantasy', emoji: '🧙' },
        western: { name: 'Western', emoji: '🤠' },
        egypt: { name: 'Egypt', emoji: '🏺' },
        steampunk: { name: 'Steampunk', emoji: '⚙️' },
        zen: { name: 'Zen', emoji: '🧘' },
      };
      const info = THEME_LABELS[themeId];
      if (info) {
        await injectThemeBadge(page, info.name, info.emoji);
      }
    }

    if (isMobile) {
      await injectKineticHookOverlay(page, game);
    }

    const startTime = Date.now();
    let moveCount = 0;
    let moveIndex = 0;
    let dramaticMomentMs = null;

    while (Date.now() - startTime < maxDurationMs) {
      let attempts = 0;
      while (!(await game.isMyTurn(page)) && attempts < 30) {
        await sleep(400);
        attempts++;
        if (Date.now() - startTime >= maxDurationMs) break;
      }

      if (await game.isMyTurn(page)) {
        let move;
        if (game.moves.length > 0) {
          move = game.moves[moveIndex % game.moves.length];
          moveIndex++;
        } else {
          move = null;
        }

        const success = await game.makeMove(page, move);
        if (success) {
          moveCount++;
          log('info', `${label}: move ${moveCount}`);
          if (moveCount === options.dramaticStep && dramaticMomentMs === null) {
            // Offset from the start of the trimmed gameplay clip.
            dramaticMomentMs = Math.max(
              0,
              Date.now() - sessionStartTime - gameplayStartOffsetMs,
            );
          }

          if (isMobile) {
            await showMoveCounter(page, moveCount);
          }

          if (
            isMobile &&
            game.actionPhrases &&
            game.actionPhrases.length > 0 &&
            (moveCount === 2 || moveCount === 4 || moveCount === 7)
          ) {
            const phrase = randomElement(game.actionPhrases);
            await showActionBadge(page, phrase);
          }

          await sleep(randomInt(500, 800));
        } else {
          await sleep(300);
        }
      } else {
        await sleep(400);
      }
    }

    if (isMobile) {
      await removeMoveCounter(page);
    }

    const finalDuration = Date.now() - sessionStartTime;
    log(
      'info',
      `${label}: recorded ${moveCount} moves in ${((Date.now() - startTime) / 1000).toFixed(1)}s (total raw: ${(finalDuration / 1000).toFixed(1)}s)`,
    );

    await context.close();
    await browser.close();
    browser = null;

    const latestVideo = await getLatestFile(CONFIG.rawCapturesDir);
    if (!latestVideo) throw new Error('No video file found');

    return {
      videoPath: latestVideo,
      duration: finalDuration,
      gameplayStartOffsetMs,
      dramaticMomentMs,
    };
  } catch (error) {
    log('error', `${label} recording failed`, { error: error.message });
    throw error;
  } finally {
    if (browser) await browser.close();
  }
}

// ============================================================================
// FFMPEG PROCESSING & BRANDED END CARD
// ============================================================================

function runFFmpeg(args, label) {
  log('info', `Executing FFmpeg (${label})`);
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', args);
    let stderr = '';
    ffmpeg.stdout.on('data', (d) => {
      stderr += d.toString();
    });
    ffmpeg.stderr.on('data', (d) => {
      stderr += d.toString();
    });
    ffmpeg.on('close', (code) => {
      if (code === 0) {
        log('info', `FFmpeg (${label}) complete`);
        resolve();
      } else {
        log('error', `FFmpeg (${label}) failed`, {
          code,
          stderr: stderr.slice(-500),
        });
        reject(new Error(`FFmpeg exited with code ${code}`));
      }
    });
    ffmpeg.on('error', reject);
  });
}

const LOGO_PATH = path.join(__dirname, '../../apps/web/public/logo.png');

async function generateEndCardImage(width, height, outputPath) {
  const fsSync = require('fs');
  let logoSrc = '';
  if (fsSync.existsSync(LOGO_PATH)) {
    const b64 = fsSync.readFileSync(LOGO_PATH).toString('base64');
    logoSrc = `data:image/png;base64,${b64}`;
  }

  const isPortrait = height > width;
  const logoSize = isPortrait ? 250 : 180;
  const titleSize = isPortrait ? 76 : 56;
  const subtitleSize = isPortrait ? 36 : 26;
  const badgeSize = isPortrait ? 24 : 18;

  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@600;800;900&family=Inter:wght@400;600;700&display=swap');
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        width: ${width}px;
        height: ${height}px;
        background: radial-gradient(circle at center, #0f172a 0%, #060911 100%);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-family: 'Outfit', -apple-system, sans-serif;
        color: white;
        text-align: center;
        overflow: hidden;
      }
      .glow-orb {
        position: absolute;
        width: ${isPortrait ? 700 : 500}px;
        height: ${isPortrait ? 700 : 500}px;
        background: radial-gradient(circle, rgba(59, 130, 246, 0.25) 0%, rgba(0,0,0,0) 70%);
        border-radius: 50%;
        filter: blur(40px);
        z-index: 1;
      }
      .card {
        position: relative;
        z-index: 2;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: ${isPortrait ? 28 : 18}px;
      }
      .logo-wrapper {
        width: ${logoSize}px;
        height: ${logoSize}px;
        border-radius: 36px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5), 0 0 40px rgba(59, 130, 246, 0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
      }
      .logo {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
      .title {
        font-size: ${titleSize}px;
        font-weight: 900;
        letter-spacing: -1.5px;
        background: linear-gradient(135deg, #ffffff 40%, #93c5fd 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .subtitle {
        font-family: 'Inter', sans-serif;
        font-size: ${subtitleSize}px;
        font-weight: 700;
        color: #fbbf24;
        letter-spacing: 0.5px;
        text-transform: uppercase;
      }
      .badge {
        font-family: 'Inter', sans-serif;
        margin-top: 8px;
        padding: 12px 32px;
        border-radius: 9999px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.18);
        color: #cbd5e1;
        font-size: ${badgeSize}px;
        font-weight: 500;
        letter-spacing: 0.8px;
      }
    </style>
  </head>
  <body>
    <div class="glow-orb"></div>
    <div class="card">
      ${logoSrc ? `<div class="logo-wrapper"><img class="logo" src="${logoSrc}" /></div>` : ''}
      <div class="title">arcadeum.games</div>
      <div class="subtitle">Play online for free</div>
      <div class="badge">Multiplayer • No Download Required</div>
    </div>
  </body>
  </html>
  `;

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.screenshot({ path: outputPath });
  await browser.close();
}

async function buildEndCard(timestamp, suffix, width, height) {
  const endCardImg = path.join(
    CONFIG.outputDir,
    `endcard-${suffix}-${timestamp}.png`,
  );
  const endCardPath = path.join(
    CONFIG.outputDir,
    `gameplay-endcard-${suffix}-${timestamp}.mp4`,
  );
  const dur = CONFIG.endCardDuration || 2.5;

  try {
    await generateEndCardImage(width, height, endCardImg);

    await runFFmpeg(
      [
        '-loop',
        '1',
        '-i',
        endCardImg,
        '-f',
        'lavfi',
        '-i',
        'anullsrc=r=44100:cl=stereo',
        '-vf',
        `fade=t=in:st=0:d=0.3,fade=t=out:st=${dur - 0.3}:d=0.3,format=yuv420p`,
        '-af',
        `afade=t=in:st=0:d=0.3,afade=t=out:st=${dur - 0.4}:d=0.4`,
        '-t',
        String(dur),
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '23',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-shortest',
        '-y',
        endCardPath,
      ],
      `branded end card (${suffix})`,
    );

    await unlink(endCardImg).catch(() => {});
    return endCardPath;
  } catch (err) {
    log(
      'warn',
      `Branded endcard failed, falling back to simple fade: ${err.message}`,
    );
    await runFFmpeg(
      [
        '-f',
        'lavfi',
        '-i',
        `color=c=0x0b0f19:s=${width}x${height}:d=${dur}:r=30`,
        '-f',
        'lavfi',
        '-i',
        'anullsrc=r=44100:cl=stereo',
        '-vf',
        `scale=${width}:${height},fade=t=in:st=0:d=0.4,fade=t=out:st=${dur - 0.4}:d=0.4,format=yuv420p`,
        '-af',
        'afade=t=in:st=0:d=0.3,afade=t=out:st=' + (dur - 0.5) + ':d=0.5',
        '-t',
        String(dur),
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '23',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-shortest',
        '-y',
        endCardPath,
      ],
      `end card fallback (${suffix})`,
    );
    return endCardPath;
  }
}

async function concatVideos(parts, outputPath, label) {
  const timestamp = Date.now();
  const concatList = path.join(
    CONFIG.outputDir,
    `concat-${label}-${timestamp}.txt`,
  );
  await writeFile(concatList, parts.map((p) => `file '${p}'`).join('\n'));

  await runFFmpeg(
    [
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      concatList,
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '23',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-y',
      outputPath,
    ],
    `concat (${label})`,
  );

  await unlink(concatList).catch(() => {});
}

async function processFullVideo(
  rawVideoPath,
  recordedDuration,
  gameplayStartOffsetMs = 0,
  voiceoverPath = null,
) {
  log('info', 'Processing full video (desktop)...');

  const tracks = await getAudioTracks();
  const audioTrack = tracks && tracks.length > 0 ? randomElement(tracks) : null;
  if (audioTrack) {
    log(
      'info',
      `Selected random CDN music track: ${path.basename(audioTrack)}`,
    );
  }
  const timestamp = Date.now();
  const clipStart = Math.max(0, (gameplayStartOffsetMs || 0) / 1000);
  const remainingSec = Math.max(
    10,
    (recordedDuration - (gameplayStartOffsetMs || 0)) / 1000,
  );
  const durationSec = Math.min(Math.ceil(remainingSec), 70);
  const fadeStart = Math.max(0, durationSec - CONFIG.fadeOutDuration);

  log(
    'info',
    `Full video cut: start at ${clipStart.toFixed(2)}s, length ${durationSec.toFixed(1)}s`,
  );

  const mainPath = path.join(
    CONFIG.outputDir,
    `gameplay-full-main-${timestamp}.mp4`,
  );
  const endCardPath = await buildEndCard(timestamp, 'full', 1920, 1080);
  const outputPath = path.join(
    CONFIG.outputDir,
    `gameplay-full-${timestamp}.mp4`,
  );

  let ffmpegArgs;
  if (audioTrack && voiceoverPath) {
    ffmpegArgs = [
      '-i',
      rawVideoPath,
      '-ss',
      String(clipStart),
      '-i',
      audioTrack,
      '-i',
      voiceoverPath,
      '-t',
      String(durationSec),
      '-filter_complex',
      `[0:v]fade=t=in:st=0:d=0.4,eq=contrast=1.06:saturation=1.18,format=yuv420p[v];` +
        `[1:a]volume=0.2[bg];` +
        `[2:a]adelay=500|500,volume=1.4[voice];` +
        `[bg][voice]amix=inputs=2:duration=first:dropout_transition=2,afade=t=out:st=${fadeStart}:d=${CONFIG.fadeOutDuration}[a]`,
      '-map',
      '[v]',
      '-map',
      '[a]',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '22',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-y',
      mainPath,
    ];
  } else if (audioTrack) {
    ffmpegArgs = [
      '-i',
      rawVideoPath,
      '-ss',
      String(clipStart),
      '-i',
      audioTrack,
      '-t',
      String(durationSec),
      '-filter_complex',
      `[0:v]fade=t=in:st=0:d=0.4,eq=contrast=1.06:saturation=1.18,format=yuv420p[v];` +
        `[1:a]afade=t=out:st=${fadeStart}:d=${CONFIG.fadeOutDuration}[a]`,
      '-map',
      '[v]',
      '-map',
      '[a]',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '22',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-y',
      '-shortest',
      mainPath,
    ];
  } else {
    ffmpegArgs = [
      '-i',
      rawVideoPath,
      '-ss',
      String(clipStart),
      '-f',
      'lavfi',
      '-i',
      'anullsrc=r=44100:cl=stereo',
      '-t',
      String(durationSec),
      '-filter_complex',
      `[0:v]fade=t=in:st=0:d=0.4,eq=contrast=1.06:saturation=1.18,format=yuv420p[v]`,
      '-map',
      '[v]',
      '-map',
      '1:a:0',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '22',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-y',
      '-shortest',
      mainPath,
    ];
  }

  await runFFmpeg(ffmpegArgs, 'full main video');

  await concatVideos([mainPath, endCardPath], outputPath, 'full');
  await unlink(mainPath).catch(() => {});
  await unlink(endCardPath).catch(() => {});

  log('info', `Full video: ${outputPath}`);
  return outputPath;
}

async function processShortClip(
  rawVideoPath,
  recordedDuration,
  gameplayStartOffsetMs = 0,
  voiceoverPath = null,
  shortOptions = {},
) {
  log('info', 'Processing short clip (mobile)...');

  const tracks = await getAudioTracks();
  const audioTrack = tracks && tracks.length > 0 ? randomElement(tracks) : null;
  if (audioTrack) {
    log(
      'info',
      `Selected random CDN music track: ${path.basename(audioTrack)}`,
    );
  }
  const timestamp = Date.now();
  const totalSec = recordedDuration / 1000;
  // Total video target: 10 to 15s (gameplay clip: 8 to 12s + logo endcard: 2.5s)
  const targetTotal =
    shortOptions.targetTotalSec ||
    randomInt(CONFIG.shortDuration.min, CONFIG.shortDuration.max);
  const endCardDur = CONFIG.endCardDuration || 2.5;
  const shortLen = Math.max(5, targetTotal - endCardDur);
  const clipStart = Math.max(0, (gameplayStartOffsetMs || 0) / 1000);
  log(
    'info',
    `Short clip cut: start at ${clipStart.toFixed(1)}s, gameplay length ${shortLen.toFixed(1)}s, total with endcard ~${(shortLen + endCardDur).toFixed(1)}s`,
  );

  const mainPath = path.join(
    CONFIG.outputDir,
    `gameplay-short-main-${timestamp}.mp4`,
  );
  const endCardPath = await buildEndCard(timestamp, 'short', 1080, 1920);
  const outputPath = path.join(
    CONFIG.outputDir,
    `gameplay-short-${timestamp}.mp4`,
  );

  const soundsDir = path.join(
    __dirname,
    '..',
    '..',
    'apps',
    'web',
    'public',
    'sounds',
  );
  const hitSfx = path.join(soundsDir, 'hit.wav');
  const moveSfx = path.join(soundsDir, 'move.wav');
  const hasSfx =
    audioTrack &&
    (await stat(hitSfx)
      .then(() => true)
      .catch(() => false));

  let ffmpegArgs;
  if (audioTrack && hasSfx && voiceoverPath) {
    const fadeOutStart = Math.max(0, shortLen - CONFIG.fadeOutDuration);
    ffmpegArgs = [
      '-i',
      rawVideoPath,
      '-ss',
      String(clipStart),
      '-i',
      audioTrack,
      '-i',
      hitSfx,
      '-i',
      moveSfx,
      '-i',
      voiceoverPath,
      '-filter_complex',
      `[0:v]fade=t=in:st=0:d=0.35,scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=black,eq=contrast=1.06:saturation=1.18,format=yuv420p[v];` +
        `[1:a]volume=0.2[bg];` +
        `[2:a]adelay=3500|3500,volume=0.85[sfx1];` +
        `[3:a]adelay=1800|1800,volume=0.85[sfx2];` +
        `[4:a]adelay=500|500,volume=1.4[voice];` +
        `[bg][sfx1][sfx2][voice]amix=inputs=4:duration=first:dropout_transition=2,afade=t=out:st=${fadeOutStart}:d=${CONFIG.fadeOutDuration}[a]`,
      '-map',
      '[v]',
      '-map',
      '[a]',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '22',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-t',
      String(shortLen),
      '-y',
      mainPath,
    ];
  } else if (audioTrack && hasSfx) {
    const fadeOutStart = Math.max(0, shortLen - CONFIG.fadeOutDuration);
    ffmpegArgs = [
      '-i',
      rawVideoPath,
      '-ss',
      String(clipStart),
      '-i',
      audioTrack,
      '-i',
      hitSfx,
      '-i',
      moveSfx,
      '-filter_complex',
      `[0:v]fade=t=in:st=0:d=0.35,scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=black,eq=contrast=1.06:saturation=1.18,format=yuv420p[v];` +
        `[1:a]volume=0.35[bg];` +
        `[2:a]adelay=3500|3500,volume=0.85[sfx1];` +
        `[3:a]adelay=1800|1800,volume=0.85[sfx2];` +
        `[bg][sfx1][sfx2]amix=inputs=3:duration=first:dropout_transition=2,afade=t=out:st=${fadeOutStart}:d=${CONFIG.fadeOutDuration}[a]`,
      '-map',
      '[v]',
      '-map',
      '[a]',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '22',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-t',
      String(shortLen),
      '-y',
      mainPath,
    ];
  } else if (audioTrack && voiceoverPath) {
    ffmpegArgs = [
      '-i',
      rawVideoPath,
      '-ss',
      String(clipStart),
      '-i',
      audioTrack,
      '-i',
      voiceoverPath,
      '-filter_complex',
      `[0:v]fade=t=in:st=0:d=0.35,scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=black,eq=contrast=1.06:saturation=1.18,format=yuv420p[v];` +
        `[1:a]volume=0.2[bg];` +
        `[2:a]adelay=500|500,volume=1.4[voice];` +
        `[bg][voice]amix=inputs=2:duration=first:dropout_transition=2,afade=t=out:st=${Math.max(0, shortLen - CONFIG.fadeOutDuration)}:d=${CONFIG.fadeOutDuration}[a]`,
      '-map',
      '[v]',
      '-map',
      '[a]',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '22',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-t',
      String(shortLen),
      '-shortest',
      '-y',
      mainPath,
    ];
  } else if (audioTrack) {
    ffmpegArgs = [
      '-i',
      rawVideoPath,
      '-ss',
      String(clipStart),
      '-i',
      audioTrack,
      '-t',
      String(shortLen),
      '-vf',
      `fade=t=in:st=0:d=0.35,scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=black,eq=contrast=1.06:saturation=1.18,format=yuv420p`,
      '-af',
      `afade=t=out:st=${Math.max(0, shortLen - CONFIG.fadeOutDuration)}:d=${CONFIG.fadeOutDuration}`,
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '22',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-shortest',
      '-y',
      mainPath,
    ];
  } else {
    ffmpegArgs = [
      '-i',
      rawVideoPath,
      '-ss',
      String(clipStart),
      '-f',
      'lavfi',
      '-i',
      'anullsrc=r=44100:cl=stereo',
      '-t',
      String(shortLen),
      '-vf',
      `fade=t=in:st=0:d=0.35,scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=black,eq=contrast=1.06:saturation=1.18,format=yuv420p`,
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '22',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-shortest',
      '-y',
      mainPath,
    ];
  }

  await runFFmpeg(ffmpegArgs, 'short highlight clip');

  await concatVideos([mainPath, endCardPath], outputPath, 'short');
  await unlink(mainPath).catch(() => {});
  await unlink(endCardPath).catch(() => {});

  log('info', `Short clip: ${outputPath}`);
  return outputPath;
}

// ============================================================================
// POSTING
// ============================================================================

async function uploadVideo(videoPath) {
  const headers = { Authorization: CONFIG.postizApiKey };
  const videoBuffer = await readFile(videoPath);
  const form = new FormData();
  form.append('file', videoBuffer, {
    filename: path.basename(videoPath),
    contentType: 'video/mp4',
  });

  const uploadRes = await axios.post(`${CONFIG.postizBaseUrl}/upload`, form, {
    headers: { ...headers, ...form.getHeaders() },
    timeout: 120000,
  });
  return uploadRes.data;
}

async function postToYouTube(uploadedFile, caption) {
  if (!CONFIG.postizYouTubeId) return null;
  const headers = {
    Authorization: CONFIG.postizApiKey,
    'Content-Type': 'application/json',
  };

  const postData = {
    type: 'now',
    date: new Date().toISOString(),
    shortLink: false,
    tags: [],
    posts: [
      {
        integration: { id: CONFIG.postizYouTubeId },
        value: [
          {
            content: caption,
            image: [{ id: uploadedFile.id, path: uploadedFile.path }],
          },
        ],
        settings: {
          __type: 'youtube',
          title: caption
            .replace(/[🎮🏆⚡🕹️💰🚀🎯🔄❌⭕🎲🃏]/g, '')
            .trim()
            .slice(0, 100),
          type: 'public',
          selfDeclaredMadeForKids: 'no',
        },
      },
    ],
  };

  const res = await axios.post(`${CONFIG.postizBaseUrl}/posts`, postData, {
    headers,
    timeout: 120000,
  });
  return res.data;
}

async function postToInstagram(uploadedFile, caption) {
  if (!CONFIG.postizInstagramId) return null;
  const headers = {
    Authorization: CONFIG.postizApiKey,
    'Content-Type': 'application/json',
  };

  const postData = {
    type: 'now',
    date: new Date().toISOString(),
    shortLink: false,
    tags: [],
    posts: [
      {
        integration: { id: CONFIG.postizInstagramId },
        value: [
          {
            content: caption,
            image: [{ id: uploadedFile.id, path: uploadedFile.path }],
          },
        ],
        settings: { __type: 'instagram', post_type: 'post' },
      },
    ],
  };

  const res = await axios.post(`${CONFIG.postizBaseUrl}/posts`, postData, {
    headers,
    timeout: 120000,
  });
  return res.data;
}

async function postToTikTok(uploadedFile, caption) {
  if (!CONFIG.postizTiktokId) return null;
  const headers = {
    Authorization: CONFIG.postizApiKey,
    'Content-Type': 'application/json',
  };

  const postData = {
    type: 'now',
    date: new Date().toISOString(),
    shortLink: false,
    tags: [],
    posts: [
      {
        integration: { id: CONFIG.postizTiktokId },
        value: [
          {
            content: caption,
            image: [{ id: uploadedFile.id, path: uploadedFile.path }],
          },
        ],
        settings: {
          __type: 'tiktok',
          title: caption
            .replace(/[🎮🏆⚡🕹️💰🚀🎯🔄❌⭕🎲🃏]/g, '')
            .trim()
            .slice(0, 90),
          privacy_level: 'PUBLIC_TO_EVERYONE',
          duet: false,
          stitch: false,
          comment: true,
          autoAddMusic: 'no',
          brand_content_toggle: false,
          brand_organic_toggle: false,
          video_made_with_ai: false,
          content_posting_method: 'DIRECT_POST',
        },
      },
    ],
  };

  const res = await axios.post(`${CONFIG.postizBaseUrl}/posts`, postData, {
    headers,
    timeout: 120000,
  });
  return res.data;
}

async function postToX(uploadedFile, caption) {
  if (!CONFIG.postizXId) return null;
  const headers = {
    Authorization: CONFIG.postizApiKey,
    'Content-Type': 'application/json',
  };

  const postData = {
    type: 'now',
    date: new Date().toISOString(),
    shortLink: false,
    tags: [],
    posts: [
      {
        integration: { id: CONFIG.postizXId },
        value: [
          {
            content: caption.slice(0, 280),
            image: [{ id: uploadedFile.id, path: uploadedFile.path }],
          },
        ],
        settings: {
          __type: 'twitter',
          tweet_type: 'tweet',
        },
      },
    ],
  };

  const res = await axios.post(`${CONFIG.postizBaseUrl}/posts`, postData, {
    headers,
    timeout: 120000,
  });
  return res.data;
}

async function publishBoth(
  fullPath,
  shortPath,
  caption,
  gameName = 'game',
  options = {},
) {
  log('info', 'Publishing to social platforms...');

  if (!CONFIG.postizApiKey) throw new Error('POSTIZ_API_KEY must be set');

  const approvalTarget = shortPath || fullPath;
  const approval = await requestApproval(
    approvalTarget,
    caption,
    gameName,
    options,
  );
  if (!approval.approved) {
    log('info', 'Video was not approved by admin, skipping publish');
    return { skipped: true, reason: 'unapproved' };
  }

  const results = { full: null, short: null, shortPosts: [] };
  const youtubeOnly = Boolean(options.youtubeOnly);
  const postedPlatforms = [];
  const failedPlatforms = [];

  if (CONFIG.postizYouTubeId && fullPath) {
    try {
      log('info', 'Uploading full video (desktop 1920x1080)...');
      const fullFile = await uploadVideo(fullPath);
      log('info', 'Full video uploaded', { id: fullFile.id });
      results.full = await postToYouTube(fullFile, caption);
      log('info', 'YouTube video posted', results.full);
      postedPlatforms.push('YouTube (Desktop)');
    } catch (err) {
      log('error', 'Full video YouTube post failed', { error: err.message });
      failedPlatforms.push({
        platform: 'YouTube (Desktop)',
        error: err.message,
      });
    }
  }

  if (shortPath) {
    try {
      log('info', 'Uploading short clip (mobile 1080x1920)...');
      const shortFile = await uploadVideo(shortPath);
      log('info', 'Short clip uploaded', { id: shortFile.id });

      if (CONFIG.postizYouTubeId) {
        try {
          results.short = await postToYouTube(shortFile, caption);
          log('info', 'YouTube Short posted', results.short);
          results.shortPosts.push({ platform: 'youtube', data: results.short });
          postedPlatforms.push('YouTube Shorts');
        } catch (err) {
          log('error', 'YouTube Short post failed', { error: err.message });
          failedPlatforms.push({
            platform: 'YouTube Shorts',
            error: err.message,
          });
        }
      }

      if (CONFIG.postizInstagramId && !youtubeOnly) {
        try {
          const igResult = await postToInstagram(shortFile, caption);
          log('info', 'Instagram Reel posted', igResult);
          results.shortPosts.push({ platform: 'instagram', data: igResult });
          postedPlatforms.push('Instagram Reels');
        } catch (err) {
          log('error', 'Instagram Reel post failed', { error: err.message });
          failedPlatforms.push({
            platform: 'Instagram Reels',
            error: err.message,
          });
        }
      }

      if (CONFIG.postizTiktokId && !youtubeOnly) {
        try {
          const ttResult = await postToTikTok(shortFile, caption);
          log('info', 'TikTok posted', ttResult);
          results.shortPosts.push({ platform: 'tiktok', data: ttResult });
          postedPlatforms.push('TikTok');
        } catch (err) {
          log('error', 'TikTok post failed', { error: err.message });
          failedPlatforms.push({ platform: 'TikTok', error: err.message });
        }
      }

      if (CONFIG.postizXId && !youtubeOnly) {
        try {
          const xResult = await postToX(shortFile, caption);
          log('info', 'X/Twitter posted', xResult);
          results.shortPosts.push({ platform: 'x', data: xResult });
          postedPlatforms.push('X/Twitter');
        } catch (err) {
          log('error', 'X/Twitter post failed', { error: err.message });
          failedPlatforms.push({ platform: 'X/Twitter', error: err.message });
        }
      }
    } catch (err) {
      log('error', 'Short clip upload failed', { error: err.message });
      if (CONFIG.postizYouTubeId) {
        failedPlatforms.push({
          platform: 'YouTube Shorts',
          error: `Upload failed: ${err.message}`,
        });
      }
      if (CONFIG.postizInstagramId) {
        failedPlatforms.push({
          platform: 'Instagram Reels',
          error: `Upload failed: ${err.message}`,
        });
      }
      if (CONFIG.postizTiktokId) {
        failedPlatforms.push({
          platform: 'TikTok',
          error: `Upload failed: ${err.message}`,
        });
      }
      if (CONFIG.postizXId) {
        failedPlatforms.push({
          platform: 'X/Twitter',
          error: `Upload failed: ${err.message}`,
        });
      }
    }
  }

  const success = postedPlatforms.length > 0;
  let message = '';
  if (postedPlatforms.length > 0 && failedPlatforms.length === 0) {
    message = `Posted to ${postedPlatforms.join(', ')}`;
  } else if (postedPlatforms.length > 0 && failedPlatforms.length > 0) {
    message = `Partial publish: passed [${postedPlatforms.join(', ')}], failed [${failedPlatforms.map((f) => f.platform).join(', ')}]`;
  } else {
    message = `Publish failed: ${failedPlatforms.map((f) => `${f.platform} (${f.error})`).join(', ') || 'No platforms configured or succeeded'}`;
  }

  await reportResult(
    approval.pendingId,
    success,
    message,
    postedPlatforms,
    failedPlatforms,
  );

  return results;
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  const startTime = Date.now();
  const previewMode = parsedArgs.preview || process.argv.includes('--preview');

  if (previewMode) {
    log('info', '=== Gameplay Factory Started (PREVIEW MODE - no posting) ===');
  } else {
    log('info', '=== Gameplay Factory Started ===');
  }

  log('info', `Target Base URL: ${CONFIG.baseUrl}`);

  try {
    useSeed(parsedArgs.seed);
    const { prepared, date } = await scenarioFlow.chooseScenario({
      args: parsedArgs,
      gameNames: GAMES.map((g) => g.name),
      log,
    });
    const scenario = prepared.scenario;
    const baseGame =
      GAMES.find((g) => g.name === scenario.game) || randomElement(GAMES);
    useSeed(scenario.seed);
    // Scenario hook replaces the generic overlay text; same game behaviour.
    const game = Object.assign(Object.create(baseGame), {
      hookText: scenario.hook,
    });
    const themedUrl =
      scenario.theme && scenario.theme !== 'default'
        ? `${baseGame.url}?theme=${scenario.theme}`
        : baseGame.url;

    log(
      'info',
      `Selected scenario: ${scenario.id} (format=${scenario.format}, seed=${scenario.seed})`,
    );
    log('info', `Hook: ${scenario.hook}`);

    const voiceoverPath = path.join(
      CONFIG.rawCapturesDir,
      `voice-${Date.now()}.mp3`,
    );
    // Classic bot matches keep their tuned post captions; new formats use the scenario caption.
    const caption =
      scenario.format === 'bot_match' && baseGame.captions?.length
        ? randomElement(baseGame.captions)
        : scenario.caption;
    await ensureDir(CONFIG.rawCapturesDir);
    const voicePath = await generateVoiceover(
      scenario.voiceScript,
      voiceoverPath,
    );
    const voiceUnavailable = !voicePath;
    if (voiceUnavailable) {
      log('warn', 'Voiceover unavailable - video will have no voice track');
    }

    let fullOutputPath = null;
    let shortOutputPath = null;

    // --- Session 1: Desktop (1920x1080) for full video ---
    if (!parsedArgs.shortOnly) {
      const fullDuration = randomInt(
        CONFIG.fullDuration.min,
        CONFIG.fullDuration.max,
      );
      const desktopCapture = await scenarioFlow.withRetry(
        () =>
          recordSession(
            game,
            { width: 1920, height: 1080 },
            fullDuration,
            'desktop',
            false,
            { url: themedUrl },
          ),
        { label: 'desktop recording', log },
      );
      fullOutputPath = await processFullVideo(
        desktopCapture.videoPath,
        desktopCapture.duration,
        desktopCapture.gameplayStartOffsetMs,
        voicePath,
      );
    }

    // --- Session 2: vertical short (1080x1920) ---
    if (!parsedArgs.desktopOnly) {
      let shortCapture;
      let shortOptions = {};
      if (prepared.html) {
        // Scene formats (puzzle, guess the move, replay highlights): board is
        // rendered full frame from the first frame, no loading or empty state.
        shortCapture = await scenarioFlow.recordPrepared(prepared, {
          outDir: CONFIG.rawCapturesDir,
          log,
        });
        shortCapture.duration = shortCapture.durationMs;
        shortCapture.gameplayStartOffsetMs = shortCapture.sceneStartOffsetMs;
        shortOptions = {
          targetTotalSec:
            (shortCapture.durationMs - shortCapture.sceneStartOffsetMs) / 1000 +
            (CONFIG.endCardDuration || 2.5),
          lengthClass: scenario.lengthClass,
        };
      } else {
        shortCapture = await scenarioFlow.withRetry(
          () =>
            recordSession(
              game,
              scenarioFlow.MOBILE_VIEWPORT,
              scenarioFlow.recordMsFor(scenario), // 30s for short, longer for medium+
              'mobile',
              true,
              {
                url: themedUrl,
                videoSize: scenarioFlow.MOBILE_VIDEO_SIZE,
                dramaticStep:
                  scenario.dramaticMoment.type === 'step'
                    ? scenario.dramaticMoment.value
                    : undefined,
              },
            ),
          { label: 'mobile recording', log },
        );
      }
      if (!prepared.html) {
        // Live recording: medium/long/feature cut to the class target length.
        shortOptions = {
          targetTotalSec: scenarioFlow.targetTotalSec(scenario),
          lengthClass: scenario.lengthClass,
        };
      }
      shortOutputPath = await processShortClip(
        shortCapture.videoPath,
        shortCapture.duration,
        shortCapture.gameplayStartOffsetMs,
        voicePath,
        shortOptions,
      );
      scenarioFlow.writeSidecar(shortOutputPath, scenario, {
        dramaticMomentMs:
          shortCapture.dramaticMomentMs ??
          (scenario.dramaticMoment.type === 'timestamp'
            ? scenario.dramaticMoment.value * 1000
            : null),
      });
    }

    // --- Publish (skip in preview mode) ---
    if (previewMode) {
      log('info', '=== PREVIEW MODE: Skipping publish ===');
      if (fullOutputPath) log('info', 'Full video saved to: ' + fullOutputPath);
      if (shortOutputPath)
        log('info', 'Short clip saved to: ' + shortOutputPath);
    } else {
      const posted = await publishBoth(
        fullOutputPath,
        shortOutputPath,
        caption,
        game.name,
        { voiceUnavailable, youtubeOnly: parsedArgs.feature },
      );
      await scenarioFlow.afterPublish({
        scenario,
        date,
        posted,
        shortPath: shortOutputPath,
        voice: CONFIG.ttsVoice,
        log,
      });
    }

    await cleanDirectory(CONFIG.rawCapturesDir);
    await cleanOldOutput(2);

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    log('info', `=== Gameplay Factory Completed in ${duration}s ===`);
    if (fullOutputPath) log('info', `Full (16:9): ${fullOutputPath}`);
    if (shortOutputPath) log('info', `Short (9:16): ${shortOutputPath}`);

    return { success: true, full: fullOutputPath, short: shortOutputPath };
  } catch (error) {
    log('error', '=== Gameplay Factory Failed ===', { error: error.message });
    await cleanDirectory(CONFIG.rawCapturesDir).catch(() => {});
    process.exit(1);
  }
}

main();
