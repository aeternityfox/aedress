import { entropyToMnemonic, mnemonicToSeedSync } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english.js';
import { hmac } from '@noble/hashes/hmac.js';
import { sha256, sha512 } from '@noble/hashes/sha2.js';
import { ed25519 } from '@noble/curves/ed25519.js';
import { pbkdf2 as wasmPbkdf2, createSHA512 } from 'hash-wasm';

/* ============================================================
 * æternity 靓号核心
 * BIP39(12词) -> BIP39 seed(PBKDF2-HMAC-SHA512,2048) ->
 * SLIP-0010 ed25519 路径 m/44'/457'/0'/0'/0' -> ed25519 公钥 ->
 * ak_ + base58check(SHA256d 前4字节校验)
 * 该路径与 @aeternity/aepp-sdk (AccountMnemonicFactory) 完全一致
 * ============================================================ */

const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const ED_KEY = Uint8Array.from([101, 100, 50, 53, 53, 49, 57, 32, 115, 101, 101, 100]); // "ed25519 seed"
const HARDENED = 0x80000000;
const PATH = "m/44'/457'/0'/0'/0'";
const VEC_MNEMONIC = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
// 由 @aeternity/aepp-sdk 15.1.0 核对的已知向量
const VEC_ADDRESS = 'ak_21SBPc3yHP7bpQDvD1KMKzZZEgLtSXpDsK97LTjVwjiskra6Ka';
// 私钥模式向量：seed = 0x00 0x01 … 0x1f
const VEC_SEED_HEX = '000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f';
const VEC_SECRET = 'sk_16qJFWMMHFy3xDdLmvUeyc2S6FrWRhJP51HsvDYdz9d1FsYG';
const VEC_SECRET_ADDR = 'ak_2bhWxVMnpe1aKnpUNzPSP2kGFCEioBa72QszMhQcqLkQFHBfx';

const te = new TextEncoder();
const SALT = te.encode('mnemonic');
const PKCS8_PREFIX = Uint8Array.from([48, 46, 2, 1, 0, 48, 5, 6, 3, 43, 101, 112, 4, 34, 4, 32]);

function base58Encode(bytes) {
  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) zeros++;
  const digits = [0];
  for (let i = zeros; i < bytes.length; i++) {
    let carry = bytes[i];
    for (let j = 0; j < digits.length; j++) {
      carry += digits[j] << 8;
      digits[j] = carry % 58;
      carry = (carry / 58) | 0;
    }
    while (carry > 0) {
      digits.push(carry % 58);
      carry = (carry / 58) | 0;
    }
  }
  let out = '1'.repeat(zeros);
  for (let i = digits.length - 1; i >= 0; i--) out += ALPHABET[digits[i]];
  return out;
}

function addressFromPub(pub) {
  const check = sha256(sha256(pub)).subarray(0, 4);
  const full = new Uint8Array(36);
  full.set(pub, 0);
  full.set(check, 32);
  return 'ak_' + base58Encode(full);
}

// aeternity 私钥编码：sk_ + Base58Check(32 字节种子)
function secretKeyFromSeed(seed) {
  const check = sha256(sha256(seed)).subarray(0, 4);
  const full = new Uint8Array(36);
  full.set(seed, 0);
  full.set(check, 32);
  return 'sk_' + base58Encode(full);
}

function addressFromSeed(seed) {
  return addressFromPub(ed25519.getPublicKey(seed));
}

function bytesToHex(bytes) {
  let hex = '';
  for (let i = 0; i < bytes.length; i++) hex += bytes[i].toString(16).padStart(2, '0');
  return hex;
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

function base58Decode(str) {
  let zeros = 0;
  while (zeros < str.length && str[zeros] === '1') zeros++;
  const bytes = [];
  for (let i = zeros; i < str.length; i++) {
    let carry = ALPHABET.indexOf(str[i]);
    if (carry < 0) return null;
    for (let j = bytes.length - 1; j >= 0; j--) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) { bytes.unshift(carry & 0xff); carry >>= 8; }
  }
  const out = new Uint8Array(zeros + bytes.length);
  out.set(bytes, zeros);
  return out;
}

function decode58Check(str, prefix) {
  if (prefix && str.slice(0, prefix.length) !== prefix) return null;
  const raw = base58Decode(prefix ? str.slice(prefix.length) : str);
  if (!raw || raw.length < 5) return null;
  const payload = raw.subarray(0, raw.length - 4);
  const check = raw.subarray(raw.length - 4);
  const want = sha256(sha256(payload)).subarray(0, 4);
  for (let i = 0; i < 4; i++) if (check[i] !== want[i]) return null;
  return payload;
}

function verifyAddress(ak) {
  const pub = decode58Check(ak, 'ak_');
  return !!pub && pub.length === 32;
}

function verifySecret(sk, address) {
  const seed = decode58Check(sk, 'sk_');
  if (!seed || seed.length !== 32) return false;
  return addressFromSeed(seed) === address;
}

function verifyHex(hex, address) {
  if (!/^[0-9a-fA-F]{64}$/.test(hex || '')) return false;
  return addressFromSeed(hexToBytes(hex)) === address;
}

function deriveNode(message, key) {
  const I = hmac(sha512, key, message);
  return [I.subarray(0, 32), I.subarray(32)];
}

// SLIP-0010 ed25519, 全硬化路径 m/44'/457'/0'/0'/0'
function keyFromSeed(seed) {
  let node = deriveNode(seed, ED_KEY);
  const segments = [44, 457, 0, 0, 0];
  for (let i = 0; i < segments.length; i++) {
    const data = new Uint8Array(37);
    new DataView(data.buffer).setUint32(33, segments[i] + HARDENED, false);
    data.set(node[0], 1);
    node = deriveNode(data, node[1]);
  }
  return node[0];
}

function randomMnemonic() {
  const entropy = new Uint8Array(16);
  crypto.getRandomValues(entropy);
  return entropyToMnemonic(entropy, wordlist);
}

function deriveSync(mnemonic) {
  const seed = mnemonicToSeedSync(mnemonic);
  const sk = keyFromSeed(seed);
  const pub = ed25519.getPublicKey(sk);
  return { address: addressFromPub(pub), secretKeyHex: bytesToHex(sk) };
}

/* ---------- 原生(WebCrypto)加速路径 ---------- */
let subtle = null;
try {
  if (typeof crypto !== 'undefined' && crypto.subtle) subtle = crypto.subtle;
} catch (e) {}

const MODE = { seed: 'js', pub: 'js', wasm: false, vectorOk: false, secret: false };

/* ---------- WASM 引擎（每线程独立，可真正多核并行） ---------- */
let wasmHasher = null;
async function seedWasm(mnemonic) {
  if (!wasmHasher) wasmHasher = createSHA512();
  const out = await wasmPbkdf2({
    password: mnemonic,
    salt: 'mnemonic',
    iterations: 2048,
    hashLength: 64,
    hashFunction: wasmHasher,
    outputType: 'binary'
  });
  return out instanceof Uint8Array ? out : new Uint8Array(out);
}

async function seedNative(mnemonic) {
  const base = await subtle.importKey('raw', te.encode(mnemonic), 'PBKDF2', false, ['deriveBits']);
  const bits = await subtle.deriveBits(
    { name: 'PBKDF2', salt: SALT, iterations: 2048, hash: 'SHA-512' }, base, 512
  );
  return new Uint8Array(bits);
}

function b64uToBytes(s) {
  let b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function pubNative(sk) {
  const der = new Uint8Array(48);
  der.set(PKCS8_PREFIX, 0);
  der.set(sk, 16);
  const k = await subtle.importKey('pkcs8', der, { name: 'Ed25519' }, true, ['sign']);
  const jwk = await subtle.exportKey('jwk', k);
  return b64uToBytes(jwk.x);
}

async function deriveAsync(mnemonic, engine) {
  const eng = engine || 'auto';
  if (eng === 'wasm' && MODE.wasm) {
    const seedW = await seedWasm(mnemonic);
    return addressFromPub(ed25519.getPublicKey(keyFromSeed(seedW)));
  }
  const forceJs = eng === 'js';
  let seed;
  if (!forceJs && MODE.seed === 'native') {
    try {
      seed = await seedNative(mnemonic);
    } catch (e) {
      MODE.seed = 'js';
      seed = mnemonicToSeedSync(mnemonic);
    }
  } else {
    seed = mnemonicToSeedSync(mnemonic);
  }
  const sk = keyFromSeed(seed);
  let pub;
  if (!forceJs && MODE.pub === 'native') {
    try {
      pub = await pubNative(sk);
    } catch (e) {
      MODE.pub = 'js';
      pub = ed25519.getPublicKey(sk);
    }
  } else {
    pub = ed25519.getPublicKey(sk);
  }
  return addressFromPub(pub);
}

/* ---------- 自检 ---------- */
async function selfTest() {
  MODE.seed = 'js';
  MODE.pub = 'js';
  let ok = false;
  try {
    ok = deriveSync(VEC_MNEMONIC).address === VEC_ADDRESS;
  } catch (e) {
    ok = false;
  }
  MODE.vectorOk = ok;
  try {
    const seed = hexToBytes(VEC_SEED_HEX);
    MODE.secret = secretKeyFromSeed(seed) === VEC_SECRET && addressFromSeed(seed) === VEC_SECRET_ADDR;
  } catch (e) {
    MODE.secret = false;
  }
  if (!ok || !subtle) { MODE.wasm = false; }
  try {
    const seedW = await seedWasm(VEC_MNEMONIC);
    if (addressFromPub(ed25519.getPublicKey(keyFromSeed(seedW))) === VEC_ADDRESS) MODE.wasm = true;
  } catch (e) {
    MODE.wasm = false;
  }
  if (!ok || !subtle) return { ok, mode: { ...MODE } };
  try {
    const seed = await seedNative(VEC_MNEMONIC);
    if (addressFromPub(ed25519.getPublicKey(keyFromSeed(seed))) === VEC_ADDRESS) MODE.seed = 'native';
  } catch (e) {}
  try {
    const sk = keyFromSeed(mnemonicToSeedSync(VEC_MNEMONIC));
    const pub = await pubNative(sk);
    let same = pub.length === 32;
    if (same) {
      const ref = ed25519.getPublicKey(sk);
      for (let i = 0; i < 32; i++) if (pub[i] !== ref[i]) { same = false; break; }
    }
    if (same && addressFromPub(pub) === VEC_ADDRESS) MODE.pub = 'native';
  } catch (e) {}
  return { ok: true, mode: { ...MODE } };
}

/* ---------- 搜索 ---------- */
function matcher(target, mode) {
  if (mode === 'any') return (a) => a.indexOf(target) >= 0;
  return (a) => a.slice(-target.length) === target;
}

/**
 * 并发搜索。keyMode: 'mnemonic' | 'secret'
 * 返回 { stop, done }；done 解析为结果对象或 null（被停下）
 */
function createSearch(options) {
  const target = options.target;
  const mode = options.mode === 'any' ? 'any' : 'suffix';
  const keyMode = options.keyMode === 'secret' ? 'secret' : 'mnemonic';
  const conc = Math.max(1, Math.min(16, options.conc || 4));
  const engine = options.engine === 'js' || options.engine === 'wasm' ? options.engine : 'auto';
  const onProgress = options.onProgress || function () {};
  const onCandidate = options.onCandidate || function () {};
  const ok = matcher(target, mode);

  const state = { attempts: 0, found: null, stopped: false, startedAt: Date.now() };
  let lastReport = 0;
  let lastCandidate = 0;
  let speedMark = { t: performance.now(), n: 0 };

  function report(now) {
    lastReport = now;
    const dt = (now - speedMark.t) / 1000;
    const speed = dt > 0 ? (state.attempts - speedMark.n) / dt : 0;
    speedMark = { t: now, n: state.attempts };
    onProgress({ attempts: state.attempts, speed: speed, elapsed: Date.now() - state.startedAt });
  }

  function hit(address, extra) {
    state.stopped = true;
    state.found = Object.assign({
      address: address,
      attempts: state.attempts,
      elapsed: Date.now() - state.startedAt,
      keyMode: keyMode
    }, extra || {});
    onCandidate(address, true);
  }

  /* 私钥模式：种子 -> 公钥 -> 地址，纯计算，循环里不留 await */
  async function laneSecret() {
    const seed = new Uint8Array(32);
    while (!state.stopped) {
      for (let k = 0; k < 32 && !state.stopped; k++) {
        crypto.getRandomValues(seed);
        const address = addressFromPub(ed25519.getPublicKey(seed));
        state.attempts++;
        const now = performance.now();
        if (ok(address)) { hit(address, { secretKey: secretKeyFromSeed(seed), secretHex: bytesToHex(seed) }); break; }
        if (now - lastCandidate > 90) { lastCandidate = now; onCandidate(address, false); }
        if (now - lastReport > 180) report(now);
      }
      if (!state.stopped) await new Promise(function (r) { setTimeout(r, 0); });
    }
  }

  async function lane() {
    while (!state.stopped) {
      let mnemonic, address;
      try {
        mnemonic = randomMnemonic();
        address = await deriveAsync(mnemonic, engine);
      } catch (e) {
        continue;
      }
      state.attempts++;
      const now = performance.now();
      if (ok(address)) { hit(address, { mnemonic: mnemonic }); break; }
      if (now - lastCandidate > 90) {
        lastCandidate = now;
        onCandidate(address, false);
      }
      if (now - lastReport > 150) report(now);
    }
  }

  const lanes = [];
  for (let i = 0; i < conc; i++) lanes.push(keyMode === 'secret' ? laneSecret() : lane());
  const done = Promise.all(lanes).then(() => state.found);

  return {
    stop() { state.stopped = true; },
    get attempts() { return state.attempts; },
    get found() { return state.found; },
    done
  };
}

const VanityCore = {
  PATH,
  VEC_MNEMONIC,
  VEC_ADDRESS,
  VEC_SECRET,
  VEC_SECRET_ADDR,
  VEC_SEED_HEX,
  ALPHABET,
  selfTest,
  deriveSync,
  deriveAsync,
  randomMnemonic,
  createSearch,
  addressFromPub,
  addressFromSeed,
  secretKeyFromSeed,
  verifyAddress,
  verifySecret,
  verifyHex,
  bytesToHex,
  hexToBytes,
  debugWasm: async () => {
    try {
      const s = await seedWasm(VEC_MNEMONIC);
      return 'ok len=' + s.length + ' addr=' + addressFromPub(ed25519.getPublicKey(keyFromSeed(s)));
    } catch (e) {
      return 'err ' + (e && e.message || e);
    }
  },
  mode: MODE,
  expectedAttempts(n, m) { return m === 'any' ? Math.pow(58, n) / 51 : Math.pow(58, n); }
};
try {
  globalThis.VanityCore = VanityCore;
} catch (e) {}
export default VanityCore;
