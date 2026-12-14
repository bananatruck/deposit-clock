# Deposit Clock - Devpost text

## Title

Deposit Clock

## Tagline

The deadlines of a California deposit return, yours and your landlord's, each next to the exact sentence of law it comes from.

## The story

Scenario: Ana Reyes is a third-year student in Long Beach, written for this project; she is not a real person.
Her lease ends May 31, 2027, and she hands back the keys on Saturday, May 29.
She does not know when her deposit is due back.
The obvious fix is to search, or ask a friend, who says the landlord has about three weeks.
That is one date, and the law has several: an inspection she must ask for, 48 hours' written notice of it, 21 days for the deposit, and 14 days to ask for receipts once the statement arrives, even when the deductions are $125 or less.
Deposit Clock does: she enters her dates and gets May 17, May 18, June 19, June 28 and June 30.
Each date opens the exact sentence of Civil Code section 1950.5 that sets it, and a test checks every quote against the official text.
It is not legal advice, and it does not cover local ordinances or disputes.
Ana moves out with her dates in hand.

## Try it out

Open https://bananatruck.github.io/deposit-clock/.
The hero runs the real planner on Ana's sample dates and steps through them; press any date to stop and read its sentence.
Press **Work out my dates**, change "The day you move out" to yours, and pick a date in the checklist.
Press **Show in the full section** to see the sentence highlighted in the whole of section 1950.5.
Fill in the letter fields and press **Print the letter**.
Ana and every name and address in the sample are written for this project and labelled as a sample wherever they appear.

## What it does

- Takes a move-out day and a lease end date, and optionally an inspection date and time, the day the itemized statement arrived, the day the landlord received a request for documents, and the deductions on the statement.
- Builds a dated checklist:
  - earliest day for the initial inspection: lease end minus 14 calendar days, from (f)(1);
  - latest time for the landlord's written notice of the inspection: 48 hours before it, in California time, from (f)(1);
  - the time to fix what the inspection lists, from (f)(3);
  - deposit back with an itemized statement: move-out plus 21 calendar days, from (h)(1);
  - last day to ask for receipts: statement received plus 14 calendar days, from (h)(5);
  - documents due from the landlord: request received plus 14 calendar days, from (h)(5).
- Shows, for every date, the date, how it was counted, the whole sentence of law with the words that set it highlighted, its subdivision, and a summary in plain words marked as a summary.
- Opens the full text of section 1950.5 at any quoted sentence.
- Says which receipts rule applies for the deductions entered, from (h)(4)(A) and (h)(5), and quotes what the landlord may deduct for, from (b) and (e).
- Fills in a request letter for the initial inspection, and optionally a second one for the documents, which the renter edits, prints and sends themselves.
- Recomputes the SHA-256 of the bundled statute in the browser and shows whether it matches the record made when it was retrieved.

## How we built it

- React, TypeScript and Vite, deployed to GitHub Pages; no server, no account, no storage.
- The statute text was copied from the official California Legislative Information page on the night the event opened, December 13, 2026, and checked against the page with whitespace collapsed (same length, same SHA-256); `law/SOURCE.md` records the URL, the time, the version (effective January 1, 2026) and a SHA-256.
- A small parser files every paragraph of the section under its citation, down to `(h)(1)(A)(ii)(I)`.
- Every sentence the app quotes lives in one file, and a test checks that each is a whole sentence of the bundled text inside the subdivision it is labelled with.
- Calendar dates have no time zone and go through a day number, so month ends, leap days and year ends follow one formula.
- The 48 hours are elapsed hours in America/Los_Angeles, so a notice before a daylight saving change comes out one clock hour different, and a time that clocks skip is reported, not computed.
- Vitest and Testing Library for the engine and the page, and a Playwright Core smoke test of the built site in Chromium at 1440 and 390 pixels wide.

## How it meets the judging criteria

- **Real problem.** One person, a California renter moving out, and one problem: not knowing the dates.
  The demo shows her actual dates, May 17, May 18, June 19, June 28 and June 30, 2027, computed from her move-out and lease end.
- **The build.** The hard parts are real: a parser for the section's citations, a date engine tested across month ends, leap years and the story's May 2027 move-out, 48 hours counted through clock changes, and a check that every quote on screen is the law.
  `pnpm test` runs 104 tests in 7 files; `pnpm smoke` prints 56 checks of the built site at two widths and with reduced motion.
- **Originality.** The dates are not the point by themselves; each one carries the sentence of law that produced it, with its subdivision, inside the full text, so a renter can show a landlord exactly where a date comes from.
- **The demo.** One link, no sign-in: the first screen is Ana's answer, June 19, 2027, next to the words "No later than 21 calendar days after the tenant has vacated the premises".

## Challenges we ran into

- Quoting without paraphrasing: sentences in this section run to more than 100 words, and the app shows them whole, highlighting the few words that set the date instead of shortening them.
- Telling subdivision (i) from clause (i): the parser treats a lower-case letter as a new subdivision only when it opens a line and follows the current subdivision, and a test checks that it finds (a) to (r) once each, in order.
- "48 hours" is not "two days earlier at the same time" when clocks change; the engine counts real hours in California time.

## What we learned

- A date is only useful to a renter if they can show where it comes from.
- Saying what the app does not cover is as much a part of the product as the dates.

## What's next

- Translations of the interface, with the law still quoted in English as enacted.
- A calendar file export of the dates.
- A check, when the page is opened, for a newer version of the section on the official site, if that can be done without a server.

## Limits

- Not legal advice.
- It quotes the version of section 1950.5 effective January 1, 2026, and does not know about later changes.
- It does not cover local ordinances, commercial leases, disputes, small claims court, the service member rules in (c)(4) and (c)(5)(B), electronic return rules in (h)(1)(A)(ii) beyond saying they exist, several adult tenants, waivers, a sale of the building, or how much deposit may be charged.
- It counts calendar days and does not decide whether a deadline moves for a weekend or holiday.

## Third-party software and content

- California Civil Code section 1950.5, from the official California Legislative Information website: bundled unchanged so the app can quote it.
- React and React DOM (MIT): the interface.
- React Bits SpotlightCard by David Haz (MIT + Commons Clause): the light that follows the pointer over the product window in the hero.
- Space Grotesk, DM Sans and JetBrains Mono (SIL Open Font License 1.1), self-hosted through Fontsource: type.
- Vite, TypeScript, Vitest, Testing Library, jsdom, ESLint and Playwright Core: build and tests.
- AI coding agents, directed by the author: wrote the code, tests and text in this repository during the event.

## Built with

react, typescript, vite, vitest, testing-library, playwright, github-pages, github-actions

## Links

- Live site: https://bananatruck.github.io/deposit-clock/
- Code: https://github.com/bananatruck/deposit-clock
