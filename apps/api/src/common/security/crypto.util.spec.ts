import { decryptJson, encryptJson } from './crypto.util';

describe('crypto.util (AES-256-GCM)', () => {
  it('deve criptografar e descriptografar segredos sem expor texto plano', () => {
    const secrets = { apiKey: 'AIzaSecretKey123', oauthAccessToken: 'ya29.token' };
    const encrypted = encryptJson(secrets);

    expect(encrypted.startsWith('enc:v1:')).toBe(true);
    expect(encrypted).not.toContain('AIzaSecretKey123');

    const decrypted = decryptJson<typeof secrets>(encrypted);
    expect(decrypted).toEqual(secrets);
  });

  it('deve manter compatibilidade retroativa com JSON legado', () => {
    const legacy = JSON.stringify({ apiKey: 'legacy-key' });
    expect(decryptJson<{ apiKey: string }>(legacy)).toEqual({ apiKey: 'legacy-key' });
  });
});
