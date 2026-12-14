# Third-party notices

Deposit Clock's own code is MIT licensed (see `LICENSE`).
The items below are by others and keep their own licences.
The MIT licence of this repository does not apply to them.

## California Civil Code section 1950.5

File: `law/civ-1950.5.txt`, the text of a California statute, copied unchanged from the official California Legislative Information website.
Where and when it was retrieved, which version it is, and its SHA-256 are recorded in `law/SOURCE.md`.
It is the text of the law, bundled so the app can quote it; it is not covered by this repository's licence.

## React Bits: SpotlightCard

Files: `src/vendor/react-bits/SpotlightCard.tsx` and `src/vendor/react-bits/SpotlightCard.css`, copied from https://github.com/DavidHDev/react-bits (`src/ts-default/Components/SpotlightCard/`, commit `c58b18c20c0ef0e22a22b01fec3ae2ff59f5d5e3`) on 2026-12-14.
It is used inside this application for the light that follows the pointer over the product window in the hero.
Changes: a header comment naming the source and licence, and the `'use client'` line removed.
The component itself is not offered for reuse from this repository; under its licence it may not be redistributed on its own.
Its licence, as published in that repository's `LICENSE.md` on 2026-12-14:

```
MIT + Commons Clause License Condition v1.0

Copyright (c) 2026 David Haz

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, and distribute the Software **as part of an application, website, or product**, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

## Commons Clause Restriction

You may use this Software, including for any commercial purpose, **so long as you do not sell, sublicense, or redistribute the components themselves-whether alone, in a bundle, or as a ported version.**

The same restriction covers the React Bits tools (Background Studio, Texture Lab, Shape Magic, Center Stage, Sound Lab and any tools added later) and the sounds in the sound library. **You may not sell, sublicense, or redistribute the tools or the sounds themselves, or offer the tools or a substantially similar copy of them as a hosted service-whether alone, in a bundle, or as a ported version.**

What you make with the tools is yours to use. You can use exported code, images, videos, and audio files in any personal or commercial application, website, or product, including paid ones. **You may not sell or redistribute the exports on their own, either individually or as the product itself, such as a sound, texture, background, or template pack.**

## No Warranty

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Fonts

Self-hosted through the `@fontsource` packages, each under the SIL Open Font License 1.1:

- Space Grotesk, copyright 2020 The Space Grotesk Project Authors (`@fontsource/space-grotesk`).
- DM Sans, copyright 2014 The DM Sans Project Authors (`@fontsource/dm-sans`).
- JetBrains Mono, copyright 2020 The JetBrains Mono Project Authors (`@fontsource/jetbrains-mono`).

## Runtime libraries

- React and React DOM, MIT licence, Meta Platforms, Inc. and affiliates.

Build and test tools (Vite, TypeScript, Vitest, Testing Library, jsdom, ESLint, Playwright Core) are development dependencies listed in `package.json` with their own licences; none of their code ships in the built site except what Vite emits for React.
