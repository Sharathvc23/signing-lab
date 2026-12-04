import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
import { ed25519 } from '@noble/curves/ed25519.js';

export const suites = new Map([['ML-DSA-65', ml_dsa65], ['Ed25519', ed25519]]);
const utf8 = new TextEncoder();
const b64 = bytes => btoa(String.fromCharCode(...bytes));
const decode = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
export const builds = ['Kestrel release 1.4.0\n', 'Kestrel release 1.4.1\n'];
export async function digest(data) {
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}
export const buildBytes = index => utf8.encode(builds[index]);
export function keypair(algorithm) {
  return suites.get(algorithm).keygen();
}
export function publicFile(algorithm, keys) {
  return {format:'signing-lab-key/1', algorithm, publicKey:b64(keys.publicKey)};
}
export function signRecord(algorithm, keys, record) {
  const message = JSON.stringify({format:'signing-lab/1', algorithm, record});
  return {message, publicKey:b64(keys.publicKey), signature:b64(suites.get(algorithm).sign(utf8.encode(message),keys.secretKey))};
}
export function check(envelope, expected) {
  if (typeof envelope?.message !== 'string' || envelope.message.length > 32000) throw Error('Invalid record.');
  const message = JSON.parse(envelope.message);
  const suite = suites.get(message.algorithm);
  if (!suite || message.format !== 'signing-lab/1' || expected?.format !== 'signing-lab-key/1' || !suites.has(expected.algorithm)) throw Error('Unsupported file format or algorithm.');
  const publicKey = decode(envelope.publicKey);
  const expectedKey = decode(expected.publicKey);
  const signature = decode(envelope.signature);
  const valid = suite.verify(signature, utf8.encode(envelope.message), publicKey);
  const trusted = message.algorithm === expected.algorithm && b64(publicKey) === b64(expectedKey);
  return {valid, trusted, signatureBytes:signature.length, record:message.record};
}
