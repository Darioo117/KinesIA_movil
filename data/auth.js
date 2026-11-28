// ÚNICAMENTE para prácticas sin conexión. Las verificaciones se hacen en el teléfono.
// No es autenticación real: para producción se necesita una API HTTPS y un servidor.
import * as Crypto from 'expo-crypto';

const PREINSTALADAS = {
  "coach": { salt: "kinesia-expogo-v3-coach-local", hash: "891228f4a208a03411fa24957b9e2a2af554a9fe9000b46e6d24cb2e76107505" },
  "mauro": { salt: "kinesia-expogo-v3-mauro-local", hash: "ab6af95ea9a7b83f8bd8ce08726478924baa382ade7e76d6a70cb08eddfede48" },
  "admin": { salt: "kinesia-expogo-v3-admin-local", hash: "e4ade77c855ca7bfe79a80e192a00c07416ed0f5050922a865cd0ce70462298b" },
};

async function hashWithSalt(salt, password) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

export async function validateLocalUser(users, email, password) {
  if (!email || !password) return null;
  const user = users.find(u => u.email?.trim().toLowerCase() === email.trim().toLowerCase());
  if (!user) return null;
  const expected = user.passwordHash && user.passwordSalt
    ? { salt: user.passwordSalt, hash: user.passwordHash }
    : PREINSTALADAS[user.id];
  if (!expected) return null;
  const actual = await hashWithSalt(expected.salt, password);
  return actual === expected.hash ? user : null;
}

export async function makeLocalCredential(password) {
  if (!password || password.length < 8) throw new Error('La contraseña necesita al menos 8 caracteres.');
  const bytes = await Crypto.getRandomBytesAsync(16);
  const salt = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  const passwordHash = await hashWithSalt(salt, password);
  return { passwordSalt: salt, passwordHash };
}

export async function validateOwnPassword(user, password) {
  const expected = user.passwordHash && user.passwordSalt
    ? { salt: user.passwordSalt, hash: user.passwordHash }
    : PREINSTALADAS[user.id];
  return !!expected && !!password && (await hashWithSalt(expected.salt, password)) === expected.hash;
}
