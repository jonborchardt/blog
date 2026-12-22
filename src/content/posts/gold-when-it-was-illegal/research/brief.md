# Domain brief: gold-when-it-was-illegal

Authority: the retire-sim repository (private). Investigated read-only on 2026-12-21 by the drafting
agent itself, working inside the authority repo: source, tests, the repo's lessons file and its
theory scoreboard. Where the repo's docs and code could disagree, the code was read. Nothing here is
a household figure.

## Author's framing (binding)

The post carries the idea only: the backtest held gold bullion in years when Americans could not
legally own it; how that could have changed things; how easy it was to test; and that the plan held,
in general terms. No percentages, no ages, no statement of how far any result moved. It is not a
correction of earlier posts. One sentence must survive: same plan, different reason for the gold.

## The strongest story

A friend asked whether the household in the backtest could legally have held the gold the backtest
gave it. It could not, from 1933 through 1974. The simulator's gold column is a price series, and a
price series is not a return a person could earn if owning the asset was against the law. The
surprising part is which years mattered. The familiar objection to gold backtests is the fixed price
before 1971, and those pegged years were harmless: gold lost ground to inflation the whole time. The
flattery was the rise off the peg from 1971 through 1974, which happened while ownership was still
banned. That rise is exactly what the backtest had credited for rescuing the retirements that began
in the 1960s.

## What the repo did (verified in code)

- `history.ts` gained a small table, `UNHOLDABLE`, of inclusive calendar-year spans in which an
  asset could not be privately owned by a compliant US household: gold 1933 to 1974, silver 1934 to
  1937.
- One function, `holdableAlloc(alloc, year, redirect?)`, about thirty lines. For a given year it
  removes the weight of any banned asset from that year's allocation and spreads it pro rata over
  the assets the household could hold. An optional redirect sends the banned weight to a single
  asset instead; Treasury bills are the conservative bound.
- Both engines (the fast historical replay and the account-level plan engine) pass each year's
  allocation through that function before growth is applied. In the plan engine it runs before
  asset-location placement.
- The price history is not edited. The rule is on the investor, not on the series, so the data can
  still be refreshed from its source.
- Tests cover the rule and both engine paths: legal years return the allocation untouched, banned
  years redirect, the redirect knob works, and the edge case where nothing holdable is left falls
  back to bills.
- The same table drives a forward stress: a forced sale of the gold position the first time gold
  doubles after inflation over three years, followed by a multi-year ban on buying it back. The
  repo's commit records that at a fair payout this stress changed nothing. (Jon's ruling,
  2026-12-21: not in the post.)

## What happened, in general terms (from the repo's lessons file and scoreboard)

- The gold window's whole rescue of the retirements that started from the late 1950s to the early
  1970s was the 1971 to 1974 rise. On legal history that rescue is gone. The legal years right
  after 1974 arrive too late to save those start years on their own.
- The 1933 to 1934 revaluation mattered very little.
- No other legal asset the simulator holds (bonds, bills, inflation-linked bonds, real estate)
  rescues those start years either.
- Gold still earns its place on fully legal history: the run in the 2000s helps the retirements that
  began around the dot-com crash. In the household's runs the plan with gold was never worse than
  the same plan without it.
- On legal history the dose curve is flat across a wide range, so there was nothing to re-tune. The
  plan of record was not edited: same window, same dose, same landing share.
- The two engines agreed closely with each other on the result.
- The repo's own rule of thumb: when a backtest's rescue comes from one asset in one decade, check
  who was legally allowed to own it. Its lesson title: historical asset returns are not historical
  investor returns.

## Terminology and caveats

- "Bullion" is deliberate. The rule models bullion-price exposure for a law-abiding US household,
  which is what the plan buys. The 1933 order had exceptions (a small personal allowance of gold
  coin, coins with recognized collector value, gold used in industry, the professions and art). The
  simulator models none of them.
- "Held" is the right word for the plan. "Re-confirmed as the best dose" would overclaim: a flat
  dose curve is a reason to keep a plan, not evidence the dose is optimal.
- "Never worse than no gold" is a statement about the household's runs, not a general law.
- The earlier post in this series quotes its own rule, "Backtests you can't actually purchase don't
  count." It was written about a micro-cap tilt; it applies here too.

## Outside facts and sources (the repo's scoreboard cites these)

- Executive Order 6102, April 1933, required delivery of gold coin, bullion and certificates to the
  Federal Reserve: https://www.presidency.ucsb.edu/documents/executive-order-6102-forbidding-the-hoarding-gold-coin-gold-bullion-and-gold-certificates
- Roosevelt's gold program, including the 1934 revaluation to 35 dollars an ounce:
  https://www.federalreservehistory.org/essays/roosevelts-gold-program
- Executive Order 11825, effective December 31, 1974, removed the restrictions:
  https://www.archives.gov/federal-register/codification/executive-order/11825.html

## Review validation pass (2026-12-21)

A second expert pass inside the authority repo checked the finished draft against source, tests, the
lessons file and the scoreboard. Confirmed: the table snippet (signature and rows verbatim, comment
condensed), the function's length and behavior, both engines calling it before growth, the eight
chart values, the quoted rule of thumb, and each results bullet except as corrected here.

- **Silver is the exception to "nothing else rescues the 1960s".** The lessons file's wording is
  "no legal alternative we hold (bonds, bills, TIPS, real estate)". The scoreboard adds that silver,
  legal from 1938, does rescue those start years, with a third of that rescue coming from the single
  squeeze year 1979. The post's bullet was narrowed to the plan's other holdings; it must not say
  "nothing I could legally have bought".
- **The index peaks in 2012, not 2011** (6.08 against 5.85) before falling in 2013. The figure
  summary and data table now say 2012.
- **Tests:** the function's edges are pinned, and the fast engine has an engine-level holdability
  test. The account-level engine has no test of its own for the rule, so "tests cover both engine
  paths" above overstates it. The post only claims the function's edges, which holds.
- **"The two engines agreed"** is close agreement, not identical output.
- **The reported results use the default setting** (banned share spread over the rest). The
  Treasury-bill redirect is the stricter bound.
- **Whole calendar years.** The table bans all of 1933 and all of 1934 for silver although the
  orders came in April and August.
- **Synthetic columns.** The simulator's inflation-linked bond is a perfect inflation tracker, not a
  historical series, and its real estate is a price-only home index.
- **End of 1974 is a local top.** The index was higher in 1979 and 1980.
- The repo also records one headline result moving on legal history. By the author's ruling the post
  carries no such figure.

## Follow-up rewordings (2026-12-22)

The author's decisions after review, applied to the post:

- The results bullet now names silver: it rescues the 1960s start years on paper, and a third of
  that comes from one squeeze year, 1979. Re-checked against the scoreboard, which says silver
  (legal from 1938) is the only asset that rescues the 1960s on honest data, with a third of that
  rescue being the single 1979 squeeze year.
- The closing line no longer says nothing else does the job better; it is narrowed to the plan's
  other holdings, so it does not contradict the silver sentence.
- "The ban lifted at a peak" (end of 1974 is a local top, not the top).
- "In forty-two calendar years, 1933 through 1974, it couldn't hold it for the year" (the table
  bans whole calendar years).
- "The two engines agreed closely" (close agreement, not identical output).

## Legal history checked against the linked pages (2026-12-21)

- Executive Order 6102 is dated April 5, 1933. It required delivery of gold coin, gold bullion and
  gold certificates to a Federal Reserve Bank, branch or agency, or a member bank, by May 1, 1933.
  Its exceptions: gold for legitimate and customary use in industry, profession or art; gold coin
  and certificates up to 100 dollars per person; coins with recognized special value to collectors;
  gold held for foreign governments and central banks; licensed transactions. Holders were paid "an
  equivalent amount of any other form of coin or currency"; the order names no price per ounce (the
  statutory price was 20.67 dollars).
- The "Roosevelt's Gold Program" essay gives the 20.67 dollar price and dates the third phase to
  the Gold Reserve Act of January 1934, but never states 35 dollars. The 35 dollar rate, and the
  1974 act that let citizens own gold again, are on the same site's Gold Reserve Act essay:
  https://www.federalreservehistory.org/essays/gold-reserve-act (the post's link now points there).
- Executive Order 11825 is dated and effective December 31, 1974. It revokes the later 1933 order
  (6260) and its amendments, which had carried the restrictions forward, and cites Public Law
  93-373, the act of Congress that re-legalized ownership.
- Silver's dates (an August 1934 order, revoked in 1938) come from the repo's source comment; none
  of the three linked pages covers them.

## Proposed visuals

1. **Gold's price against the years it could be owned (chart, real data).** Gold's year-end price
   after inflation, 1927 = 1, log scale, 1928 through 2025, computed from the simulator's public
   yearly gold and inflation factors (the Damodaran series). Shade 1933 to 1974 as the banned span;
   draw the line dashed inside it and solid outside. Mark the 1971 to 1974 rise. Key year-end
   values of the index: 1932 1.32, 1934 2.17, 1970 0.79, 1974 3.01, 1980 5.73, 2001 1.31, 2011 5.85,
   2025 11.22. Reproduction: multiply each year's gold factor divided by its inflation factor,
   cumulatively from 1928.
2. **The holdability rule as a gate (conceptual).** Two years side by side. In a banned year the
   plan's allocation (stock plus a gold slice) passes the gate and comes out as stock only, the gold
   share spread over the rest. In a legal year it comes out unchanged. No numbers on the bars: the
   picture is the mechanism, not the dose.

Hero: a price line crossing a shaded band; inside the band the line is dashed and a padlocked gold
bar sits out of reach; the line turns solid after the band.
