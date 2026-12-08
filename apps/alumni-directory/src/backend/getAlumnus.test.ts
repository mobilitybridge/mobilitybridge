import { describe, expect, it } from 'vitest';
import { demoBackend } from './demoBackend';

describe('demoBackend.getAlumnus', () => {
  it('returns one full record for an admin', async () => {
    await demoBackend.signIn('neo@example.org', 'x');
    const [first] = await demoBackend.listAlumni();
    const one = await demoBackend.getAlumnus(first.id);
    expect(one).toEqual(first);
    expect(one?.mobilities.length).toBeGreaterThan(0);
  });

  it('returns null for an unknown id', async () => {
    await demoBackend.signIn('neo@example.org', 'x');
    expect(await demoBackend.getAlumnus('00000000-0000-0000-0000-000000000000')).toBeNull();
  });

  it('shows nobody to a signed-out visitor', async () => {
    await demoBackend.signIn('neo@example.org', 'x');
    const [first] = await demoBackend.listAlumni();
    await demoBackend.signOut();
    expect(await demoBackend.getAlumnus(first.id)).toBeNull();
  });
});
