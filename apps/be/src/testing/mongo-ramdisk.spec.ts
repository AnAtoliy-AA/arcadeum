import { createRamdiskDbPath } from '../../test/mongo-ramdisk';

describe('createRamdiskDbPath', () => {
  const original = { ...process.env };
  afterEach(() => {
    process.env = { ...original };
  });

  it('is disabled with ARCADEUM_MONGO_RAMDISK=0', () => {
    process.env.ARCADEUM_MONGO_RAMDISK = '0';
    delete process.env.CI;
    expect(createRamdiskDbPath()).toBeUndefined();
  });

  it('is disabled in CI', () => {
    process.env.CI = 'true';
    delete process.env.ARCADEUM_MONGO_RAMDISK;
    expect(createRamdiskDbPath()).toBeUndefined();
  });
});
