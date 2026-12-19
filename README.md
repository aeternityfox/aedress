# Ædress

<img src="docs/logo.svg" alt="Ædress" width="64">

**æternity vanity address studio** — pick the address you want, walk away with a real wallet.

![Ædress](docs/preview.png)

<p>
  <img alt="single file" src="https://img.shields.io/badge/build-single%20HTML%20file-06070A?style=flat-square">
  <img alt="offline" src="https://img.shields.io/badge/network-none-38D996?style=flat-square">
  <img alt="license" src="https://img.shields.io/badge/license-MIT-FF2E63?style=flat-square">
  <img alt="version" src="https://img.shields.io/badge/version-1.0.0-FF7A45?style=flat-square">
</p>

**中文** — æternity 靓号（vanity address）选号器。输入想要的尾号，用本机 CPU 多线程并行寻号，命中后直接得到
地址 + 私钥（`sk_` / HEX）或 12 词助记词。双击 `index.html` 即可离线使用，断网也能跑。

**English** — type the suffix you want, watch the candidate stream, and get an `ak_…` address with either a
32-byte private key (`sk_` / HEX, ~30× faster) or a BIP39 12-word mnemonic. One HTML file, fully offline.

## Quick start

1. Download `index.html` (or clone this repo) and **double-click it** — no server, no install, no internet.
2. Type a suffix (e.g. `888`), pick a key type, hit **开始寻号 / Start searching**.
3. When it hits, copy the address and **write the key down offline**.

GitHub Pages: open `https://aeternityfox.github.io/aedress/` — the same single file.

> **Not affiliated with the æternity Foundation.** This is an independent, unofficial tool. The identity here is a
> plain wordmark — the Latin letter **Æ** set in a serif face, in the project's own pink→orange gradient — not the
> foundation's logo or artwork; “æternity” appears only to say which address format the tool produces.
> 本项目为独立、非官方工具，标识为自绘字标，非官方 logo。

## Quick start

## Features

- **Suffix or anywhere** — match the tail of an `ak_…` address, or a fragment at any position.
- **Two key types** — 32-byte private key (`sk_` / HEX) or BIP39 12-word mnemonic (portable to any wallet).
- **Both key formats at once** — the result always shows `sk_` **and** its 64-char HEX form, each with its own
  copy button; no format switch to think about.
- **Real multi-threading** — one Web Worker per logical core, live candidate stream with hit highlighting.
- **Honest numbers** — expected tries / ETA measured on *your* machine, refreshed while you type.
- **Bilingual UI** — 中文 / English switch at the head of the header (default Chinese, `?lang=en` to force English).
- **GitHub button** — the octocat at the top-right opens the source (icon-only on narrow screens).
- **Zero footprint** — no network requests, no analytics, no `localStorage` / `IndexedDB`; works from `file://`.
- **One screen** — the workspace is locked to the viewport (no page scroll) at 1920×905, 1440×900 and 1280×700;
  the intro collapses under 800px of height, and phones fall back to a scrolling single column.

| Idle (EN) | Running | Found · private key | Found · mnemonic |
|---|---|---|---|
| ![](docs/preview-en.png) | ![](docs/preview-run.png) | ![](docs/preview-found.png) | ![](docs/preview-mnemonic.png) |

## What you get

| | Private-key mode | Mnemonic mode |
|---|---|---|
| Speed (12-core laptop) | ~20–40k tries/s | ~0.5–1k tries/s |
| Wallet support | import `sk_` / hex seed | import 12 words anywhere |
| Derivation | `sk_ = Base58Check(seed32)` | BIP39 → SLIP-0010 `m/44'/457'/0'/0'/0'` |
| Address | `ak_ + Base58(ed25519_pub ‖ sha256d(pub)[0:4])` | same |

Suffix length vs. expected work (58 symbols, case-sensitive): 3 chars ≈ 195k, 4 ≈ 11.3M, 5 ≈ 656M.

## How it works

- **Mnemonic → address**: BIP39 12 words → PBKDF2-HMAC-SHA512 (2048 rounds) → 64-byte seed → SLIP-0010 fully
  hardened path `m/44'/457'/0'/0'/0'` → Ed25519 keypair → `'ak_' + base58(pubkey32 ‖ sha256d(pubkey)[0:4])`
  (no version byte). Verified character-for-character against `@aeternity/aepp-sdk`'s `AccountMnemonicFactory`.
- **Private key → address**: the 32 random bytes *are* the key; `sk_` is Base58Check of them, HEX is the same bytes.
  Address comes from `ed25519.getPublicKey(seed)`. Verified against `MemoryAccount`.
- **Self-test on load**: two known vectors (mnemonic `abandon … about`, seed `000102…1f`) are recomputed in-page;
  the green pill in the header means both derivation chains match the SDK.
- **Why no GPU**: Ed25519 needs 256-bit modular multiplication; shaders only offer 32-bit integers plus a read-back
  per candidate, so multi-threaded CPU wins. The GPU pill says so instead of pretending.

## Development

```bash
npm install
npm run build      # src/* → index.html (one self-contained file)
```

```
src/core.js        derivation, base58, search loop, self-test
src/worker.js      Web Worker wrapper (one per thread)
src/ui.js          UI logic, zh/en dictionaries, canvas celebration
src/template.html  markup + all CSS
build.mjs          esbuild → inlined single-file HTML
docs/              screenshots used by this README
```

The build inlines everything (JS, CSS, worker source as a Blob), so the output makes **zero external requests** —
the only URLs inside are the SVG namespace string and the author's GitHub links.

## ⚠️ 免责声明 / Disclaimer

**中文** — 本项目仅用于密码学与前端技术的**学习、研究与交流**，不构成钱包服务、托管服务、投资建议或任何
形式的担保。请勿将其用于洗钱、诈骗、规避监管等任何违法用途。工具按「现状」（as-is）提供，因使用、误用、
设备被入侵或密钥泄露造成的任何资产损失，作者不承担任何责任。请在你完全理解私钥与助记词机制、并确认运行
环境可信之后，再处理真实资产。页脚与「说明 / 记录」面板中始终展示该声明。

**English** — This project is provided for **learning, research and discussion** of cryptography and front-end
engineering only. It is not a wallet service, a custody service, investment advice, or any kind of warranty. Do not
use it for money laundering, fraud, sanctions evasion or any other illegal purpose. The software is provided
“as is”; the author accepts no liability for any loss of funds caused by use, misuse, a compromised device or a
leaked key. Handle real funds only after you fully understand how keys and mnemonics work and trust the machine
you are running on. The same notice is always visible in the page footer and the *About* panel.

## ⚠️ 商标与非官方声明 / Trademark & non-affiliation

**中文** — 本项目为个人独立作品，与 **æternity 基金会无任何隶属、赞助、授权或背书关系**，也不是官方钱包或
官方工具。项目标识为自绘字标：衬线体的拉丁字母 **Æ**（U+00C6）+ 本项目自己的粉橙渐变，**未复制** æternity
官方 logo 或其商标图形的任何部分；文中出现的 “æternity” 仅用于说明本工具生成的是该公钥体系的地址。若权利人
认为本项目的命名或标识造成混淆，作者将在收到通知后立即调整。代码以 MIT 许可发布；项目名称与字标不在该授权
范围内。

**English** — This is an independent personal project. It is **not affiliated with, sponsored, authorized or
endorsed by the æternity Foundation**, and it is neither an official wallet nor an official tool. The identity is a
plain wordmark: the Latin letter **Æ** (U+00C6) set in a serif face and filled with the project's own gradient — no
piece of the foundation's logo or trademark artwork is reproduced. “æternity” appears only to state which
key/address format the tool produces. If the rights holder believes the name or the wordmark causes confusion, it
will be changed promptly on request. The code is MIT-licensed; the project name and wordmark are not part of that
grant.

## ⚠️ Security

Whoever holds the private key or the mnemonic owns the funds.

- Write it on paper / metal, offline. Never screenshot it, never paste it into a chat, never store it in the cloud.
- A vanity address is no less safe than a random one — but a **short** suffix (3–4 chars) is cheap to generate,
  so treat every key as a hot wallet until you move the funds.
- This tool is provided as-is, without warranty. Review the source (it is short) before trusting it with real value.

## License

MIT © [@aeternityfox](https://github.com/aeternityfox)
