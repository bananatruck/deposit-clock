# Deposit Clock

The dates of a California security deposit return, each next to the sentence of law it comes from.
A renter enters a move-out date and a few lease facts, and gets a dated checklist of their own deadlines and their landlord's.
Every date opens the exact sentence of California Civil Code section 1950.5 that sets it, highlighted in the full text of the section, which ships with the app.
It also fills in a printable request letter that the renter edits and sends themselves.

Live site: https://bananatruck.github.io/deposit-clock/ (served by GitHub Pages once `main` is deployed).

It is not legal advice.
See [Limits](#limits) for what it does not cover.

## Who it is for

A California renter moving out, for example a student whose lease ends in May, who does not know when the deposit is due back, what may be deducted, or that they can ask for an inspection before they leave.

## Try it in one minute

1. Open the live site.
   The hero already runs the real planner on a sample: Ana, a scenario written for this app, moves out on Saturday, May 29, 2027, with her lease ending May 31.
   It steps through her dates; "Pause the walkthrough" holds it.
2. Press **Work out my dates**.
   The tool opens with Ana's sample values, and a banner counts how many fields still hold them.
3. Change "The day you move out" to your date, then pick any date in the checklist.
   The detail shows the date, how it was counted, the sentence of law with the operative words highlighted, and a summary in plain words that is marked as our summary, not the law.
4. Press **Show in the full section** to see that sentence in place in the whole of section 1950.5.
5. Fill in the letter fields and press **Print the letter**; printing prints only the letter, as you edited it.

## What it computes

Each rule is one sentence of section 1950.5, quoted word for word in the app.

| Date | Counted as | Subdivision | The words that set it |
|---|---|---|---|
| Earliest day for the initial inspection | lease end minus 14 calendar days | (f)(1) | "no earlier than two weeks before the termination or the end of lease date" |
| Latest time for the landlord's written notice of the inspection | the inspection time you want minus 48 hours, in California time | (f)(1) | "at least 48 hours’ prior written notice of the date and time of the inspection" |
| Time to fix what the inspection lists | from the inspection until the lease end | (f)(3) | "during the period following the initial inspection until termination of the tenancy" |
| Deposit back, with an itemized statement | move-out plus 21 calendar days | (h)(1) | "No later than 21 calendar days after the tenant has vacated the premises" |
| Last day to ask for receipts and other documents | statement received plus 14 calendar days | (h)(5) | "within 14 calendar days after receiving the itemized statement" |
| Documents due from the landlord | request received plus 14 calendar days | (h)(5) | "within 14 calendar days after receiving the request from the tenant" |

And one rule that is not a date: deductions for repairs and cleaning of $125 or less, from (h)(4)(A), "do not exceed one hundred twenty-five dollars ($125)", next to (h)(5), which lets the renter ask for the documents anyway.

The full sentences are in [`src/law/quotes.ts`](src/law/quotes.ts).

Details that the tests pin down:

- Dates are calendar dates with no time zone, counted through a day number, so month ends, leap days and year ends follow one formula (`src/core/civil.ts`).
- 48 hours is elapsed time in America/Los_Angeles, so across a clock change it is not "same time two days earlier": 48 hours before 10:00 am on March 15, 2027 is 9:00 am on March 13 (`src/core/pacific.ts`).
  A time that clocks skip is reported instead of computed; a time that happens twice uses the first.
- Weekends and holidays are counted like any other day, as the sentences say "calendar days"; the app does not apply any other rule that might move a deadline.

## How the law is kept word for word

- `law/civ-1950.5.txt` is the text of section 1950.5 copied from the official page, https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=1950.5, on 2026-12-13 at about 9:20 pm Pacific time.
  It is the version "(Amended by Stats. 2025, Ch. 340, Sec. 1. (AB 414) Effective January 1, 2026.)", as the page's history note says.
  `law/SOURCE.md` records the retrieval and a check: with whitespace collapsed, the text from "1950.5." to the end of the history note is 26,194 characters with SHA-256 `6cb82bf45c581a224a9d9d447d9fcf268ad54ac080886e6050116d5791aa65db`.
  The file is bundled unchanged; the app imports it as raw text.
- The app recomputes that SHA-256 in the browser on every visit, on the same whitespace-collapsed text, and shows whether it matches.
- `src/law/parse.ts` splits the section into paragraphs and files each under its citation, such as `(h)(1)(A)(ii)(I)`.
- `tests/law.test.ts` checks, for every quote the app can show, that it is a whole sentence of the bundled file and that it lies inside the subdivision it is labelled with.
- `tests/app.test.tsx` renders the page, opens every date in the tool and both receipts rules, and checks that every quote on screen is a sentence of the bundled file with its own citation next to it.
- Summaries in plain words appear only next to a quote, and each starts "In plain words (our summary, not the law):".

## Run it

Needs Node.js 22.18 or later and pnpm.

```sh
pnpm install
pnpm dev        # http://localhost:5173/deposit-clock/
```

Checks, the same as CI:

```sh
pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm smoke
```

- `pnpm test` runs 106 Vitest tests in 7 files: date arithmetic, California time, the rules engine (including the story's May 29, 2027 move-out, month ends, February 2028 and year ends), the letter, the statute and every quote, the page, and colour contrast.
- `pnpm smoke` drives the production build in Chromium at 1440 and 390 pixels wide and with reduced motion, and prints 56 checks: the hash check matches, the hero’s sample label and its June 19, 2027 answer, the walkthrough moving after exactly one interval and holding when paused (on a page clock the test controls), a still hero at phone width and under reduced motion, layout shift, the skip link and visible focus, a keyboard-only date change with a leap-year answer, the full section opening at the highlighted sentence and focus returning after Escape, the receipts rule above $125, the letter and print showing only the letter, no horizontal scroll, and no page errors.
  It writes screenshots of each state to `.cache/smoke/`.
  Set `CHROMIUM_PATH` if Chromium is not found.
- `pnpm build` prints the bundle size; at the time of writing the JavaScript is about 92 kB gzip and the CSS about 13 kB gzip.

## What is real and what is sample

- Real: the text of the law, the date rules, the arithmetic, the letter template and the hash check.
- Sample: Ana Reyes, her dates, her $120 of deductions and every name and address in the sample letter are written for this app.
  She is a scenario, not a real renter, and the page says so wherever her data appears.
- Nothing is sent anywhere: there is no server, no account, no analytics and no storage; the dates live in the tab until it is closed.

## Limits

- It is not legal advice and does not tell anyone what to do.
- It quotes the version of section 1950.5 effective January 1, 2026; if the Legislature changes it, the app does not know.
- It does not cover city or county rules such as local rent ordinances, commercial leases, disputes, bad faith damages under (m), small claims court, the service member rules in (c)(4) and (c)(5)(B), returning a deposit electronically under (h)(1)(A)(ii) beyond saying the rules exist, several adult tenants under (h)(1)(C), waivers under (h)(4)(B), a sale of the building under (i) to (l), tenancies ended under Code of Civil Procedure section 1161, or how much deposit a landlord may ask for.
- It counts calendar days only and does not decide whether a deadline moves for a weekend or holiday.
- It does not know when a request was made, only when it was received, so it never says whether a request was in time.
- One known ceiling of the parser is marked in `src/law/parse.ts`: a paragraph with no marker continues the one before it, which files the closing sentence of (j) under (j)(3); no quote uses it.

## Design

The page follows the house design language shared by the author's projects: a floating header, a split hero with the real product in a window on a painted panel, facts, how it works, proofs, a worked example, the tool, limits and a closing band.
This site's accent is brass `#e0a526` with ink `#151413` on it, `#7a5300` for accent text on light backgrounds, and `#f6e3b4` behind the selected date; `tests/contrast.test.ts` checks every pair in use against WCAG AA.
Fonts are self-hosted: Space Grotesk, DM Sans and JetBrains Mono.

## Layout of the code

```
law/            the statute text, unchanged, and SOURCE.md, the record of where it came from
src/law/        the parser, the quoted sentences, the provenance and hash check
src/core/       calendar dates, California time, the rules engine, the letter, the sample
src/ui/         the page: hero, planner, quote, full-section dialog, tool, letter
src/vendor/     React Bits SpotlightCard (see THIRD_PARTY_NOTICES.md)
scripts/        static server and browser smoke test
tests/          Vitest suites
```

## Third-party notices

React and React DOM (MIT), the three fonts (SIL Open Font License 1.1) and one React Bits component, SpotlightCard (MIT + Commons Clause, used inside this app only, not redistributable on its own), used for the light that follows the pointer over the hero's product window.
Details and licence texts are in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
The statute text is California law, bundled so it can be quoted; it is not covered by this repository's MIT licence.

## How it was made

Deposit Clock was built for Syntax Hacks 2026 during the event, which opened at 9:00 pm Pacific time on December 13, 2026; the first commit is after that.
It was built by AI coding agents directed by the author, Keshav Jindal, who chose the problem, the scope and the design direction.
The statute text was copied from the official page the same night and checked against it after collapsing whitespace: the two had the same length and SHA-256, as `law/SOURCE.md` records.

## Licence

MIT, see `LICENSE`, except the items in `THIRD_PARTY_NOTICES.md`.
