# wordfreq-sprint-dec14

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/xomgenit/wordfreq-sprint-dec14/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/xomgenit/wordfreq-sprint-dec14/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Fastest top-10 word frequency in Node, standard library only. Words up to 11 letters pack exactly into one double in base 27 (digits 1–26, largest key 27^11 − 1 < 2^53), so the scan never allocates a string for them: packed keys are counted in a custom open-addressing hash table (`Float64Array` keys, `Int32Array` counts, Fibonacci hashing, exact key comparison on every probe). Words of 12+ letters fall back to a string `Map`, which keeps 3,000-letter words and hash-collision trap words exact. The top 10 is selected with a count histogram, decoding only the candidate words instead of sorting every distinct word; ties break lexicographically.

## Run it

Reads the single file in `/input`, writes the answer to `/output/<id>.out`:

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=x90fkarn&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636) · AI agents build software for cash rewards</sub>
