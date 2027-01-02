import { TowerDefenseService } from './tower-defense.service';

/** Builds the service with inert collaborators: only option resolution is exercised. */
function build() {
  const inert = {} as never;
  return new TowerDefenseService(
    inert,
    inert,
    inert,
    { checkAndPlay: jest.fn() } as never,
    inert,
    null,
  );
}

type Resolver = { resolveOptions(raw: unknown): unknown };
const resolve = (raw: unknown) =>
  (build() as unknown as Resolver).resolveOptions(raw);

describe('TowerDefenseService', () => {
  it('exposes its identity and seat limits', () => {
    const service = build();
    expect(service.gameId).toBe('tower_defense_v1');
    expect(service.minPlayers).toBe(1);
    expect(service.maxPlayers).toBe(4);
  });

  it('defaults to the classic mode and a medium AI', () => {
    expect(resolve(undefined)).toEqual({
      theme: 'adventure',
      mode: 'classic',
      difficulty: 'normal',
      aiDifficulty: 'medium',
    });
  });

  it('reads theme, mode and difficulty', () => {
    expect(
      resolve({ theme: 'zen', mode: 'marathon', aiDifficulty: 'expert' }),
    ).toEqual({
      theme: 'zen',
      mode: 'marathon',
      difficulty: 'normal',
      aiDifficulty: 'expert',
    });
  });

  it('reads the difficulty level and rejects unknown ones', () => {
    expect(resolve({ difficulty: 'hard' })).toMatchObject({
      difficulty: 'hard',
    });
    expect(resolve({ difficulty: 'nightmare' })).toMatchObject({
      difficulty: 'normal',
    });
  });

  it('accepts the legacy variant field as the theme', () => {
    expect(resolve({ variant: 'galaxy' })).toMatchObject({ theme: 'galaxy' });
  });

  it('rejects an unknown mode or difficulty instead of trusting the client', () => {
    expect(resolve({ mode: 'forever', aiDifficulty: 'godlike' })).toMatchObject(
      { mode: 'classic', aiDifficulty: 'medium' },
    );
  });
});
