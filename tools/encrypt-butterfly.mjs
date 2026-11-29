// Encrypt a complete standalone HTML document. The password is never saved.
import { readFile, writeFile } from 'node:fs/promises';
import { randomBytes, pbkdf2Sync, createCipheriv } from 'node:crypto';
import { emitKeypressEvents } from 'node:readline';

const [input, output = 'for-you/content.json'] = process.argv.slice(2);
if (!input) {
  console.error('Usage: node tools/encrypt-butterfly.mjs PRIVATE_PAGE.html [OUTPUT.json]');
  process.exit(1);
}
async function passwordInput() {
  if (!process.stdin.isTTY) {
    let value = '';
    for await (const chunk of process.stdin) value += chunk;
    return value.replace(/[\r\n]+$/, '');
  }
  process.stdout.write('Password (hidden): ');
  emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true);
  return new Promise(resolve => {
    let value = '';
    const handle = (text, key = {}) => {
      if (key.ctrl && key.name === 'c') process.exit(130);
      if (key.name === 'return') {
        process.stdin.setRawMode(false);
        process.stdin.removeListener('keypress', handle);
        process.stdin.pause();
        process.stdout.write('\n');
        resolve(value);
      } else if (key.name === 'backspace') {
        value = [...value].slice(0, -1).join('');
      } else if (text && !key.ctrl && !key.meta) value += text;
    };
    process.stdin.on('keypress', handle);
  });
}
const password = (await passwordInput()).normalize('NFC').replace(/[\uFE0E\uFE0F]/g, '');
if (!password) throw new Error('A nonempty password is required.');
const salt = randomBytes(16);
const iv = randomBytes(12);
const iterations = 600000;
const key = pbkdf2Sync(password, salt, iterations, 32, 'sha256');
const cipher = createCipheriv('aes-256-gcm', key, iv);
const encrypted = Buffer.concat([cipher.update(await readFile(input)), cipher.final(), cipher.getAuthTag()]);
await writeFile(output, JSON.stringify({ version: 1, algorithm: 'AES-GCM', kdf: 'PBKDF2', hash: 'SHA-256', iterations, salt: salt.toString('base64'), iv: iv.toString('base64'), ciphertext: encrypted.toString('base64') }) + '\n');
key.fill(0);
console.log('Encrypted page written. No password or plaintext was saved in the output.');
