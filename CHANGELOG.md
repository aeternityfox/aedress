# Changelog

All notable changes to Ædress are documented here. Format: [Keep a Changelog](https://keepachangelog.com/),
versioning: [SemVer](https://semver.org/).

## [1.0.0] — 2026-12-19

First public release.

### Added

- **Vanity search** — match the tail of an `ak_…` address or a fragment at any position; case-sensitive base58
  (58 symbols, `0 O I l` excluded). Presets (`888`, `666`, `8888`, `aeon`) and a random picker.
- **Two key types** — 32-byte private key (`sk_` Base58Check **and** its 64-char HEX form, both shown at once with
  separate copy buttons) or BIP39 12-word mnemonic derived through SLIP-0010 `m/44'/457'/0'/0'/0'`.
- **Real multi-threading** — one Web Worker per logical core, live candidate stream with the matching suffix
  highlighted, canvas confetti on hit.
- **Honest estimates** — expected tries, ETA and measured per-machine speed update as you type and while running.
- **Self-test on load** — two known vectors (mnemonic `abandon … about`, seed `000102…1f`) are recomputed in-page
  and compared with the aepp-sdk values; the header pill reports the result.
- **Bilingual UI** — 中文 / English switch at the head of the header, `?lang=en` to force English.
- **Result tools** — verify address, save as text file, search again, per-session hit history in the About panel.
- **Disclaimer** — “for learning, research and discussion only”, in the footer (clickable), the About panel and
  the README.
- **GitHub button** in the top-right corner (octocat + label, icon-only below 1350px).

### Design

- Near-black canvas (`#06070A`) with soft radial glows, 18px cards, hairline borders, pink→orange accent gradient,
  tabular figures, pill controls, 66px sticky glass header with the official æ mark.
- Intro headline above the workspace (eyebrow, gradient-accented `h1`, one-paragraph explanation); it collapses
  automatically below 800px of height.
- The workspace is locked to `100vh`: no page scroll at 1920×905, 1440×900 and 1280×700. Phones (≤1000px) and
  very short windows (≤660px) fall back to normal scrolling.

### Notes

- **Identity** — the wordmark is the Latin letter **Æ** set in a serif face and filled with the project's own
  pink→orange gradient, followed by `DRESS`; the favicon is the same letter on a gradient tile. No third-party logo
  or trademark artwork is reproduced. README and the About panel carry a non-affiliation notice.
- Single self-contained `index.html` — no build step needed to use it, no network requests, no analytics, no
  `localStorage` / `IndexedDB`; works from `file://`.
- Derivation verified character-for-character against `@aeternity/aepp-sdk` 15.x (`AccountMnemonicFactory`,
  `MemoryAccount`).
- GPU acceleration is deliberately not used: Ed25519 needs 256-bit modular multiplication, which shaders cannot do
  efficiently. The GPU pill says so instead of pretending.
