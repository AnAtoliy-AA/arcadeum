import { scanForPrivateData } from './privacy-scan';

describe('scanForPrivateData', () => {
  it('flags e-mail shaped strings and private keys anywhere in the tree', () => {
    const found = scanForPrivateData({
      a: [{ name: 'bob@example.com' }],
      b: { passwordHash: 'x', ip: null },
    });
    expect(found).toEqual([
      { path: '$.a[0].name', reason: 'email-shaped-string' },
      { path: '$.b.passwordHash', reason: 'private-key' },
    ]);
  });

  it('accepts clean public payloads', () => {
    expect(
      scanForPrivateData({ id: '1', displayName: 'Alice', email: null }),
    ).toEqual([]);
  });
});
