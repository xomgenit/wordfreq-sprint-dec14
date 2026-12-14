// Fastest top-10 word frequency in Node (stdlib only).
//
// Idea: a word of up to 11 letters packs exactly into one double in base 27
// with digits 1..26 (k = k*27 + (c-96)). The largest 11-letter key is
// 27^11 - 1 < 2^53, so every key is an exact integer, and the digit ranges
// for different lengths never overlap, so the key alone identifies the word
// (no string is ever allocated for short words). Keys live in a custom
// open-addressing table (Float64Array keys, Int32Array counts) indexed by
// Fibonacci hashing of the key's low 32 bits, with exact key comparison on
// every probe, so hash collisions can only cost time, never correctness.
// Words of 12+ letters (rare) fall back to a Map keyed by the sliced string,
// which also handles the 3,000-letter edge cases exactly.
//
// The top 10 is picked with a count histogram: find the 10th-place count
// threshold first, then decode only the handful of candidate words instead
// of sorting every distinct word.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const name = readdirSync('/input')[0];
const buf = readFileSync('/input/' + name);
const n = buf.length;

// Hash table sized from the input length; grows at 70% load.
let cap = 1 << 15;
while (cap < (n >> 4) && cap < (1 << 20)) cap <<= 1;
let mask = cap - 1;
let shift = 32 - Math.log2(cap);
let keys = new Float64Array(cap); // 0 = empty slot; real keys are >= 1
let counts = new Int32Array(cap);
let slots = new Int32Array(cap); // indices of occupied slots, for the finale
let used = 0;
const longWords = new Map();

function grow() {
  const oldKeys = keys, oldCounts = counts, oldSlots = slots;
  cap <<= 1;
  mask = cap - 1;
  shift--; // doubling cap moves the Fibonacci window one bit down
  keys = new Float64Array(cap);
  counts = new Int32Array(cap);
  slots = new Int32Array(cap);
  for (let s = 0; s < used; s++) {
    const oi = oldSlots[s];
    const k = oldKeys[oi];
    let idx = (Math.imul(k | 0, 2654435761) >>> 0) >>> shift;
    while (keys[idx] !== 0) idx = (idx + 1) & mask;
    keys[idx] = k;
    counts[idx] = oldCounts[oi];
    slots[s] = idx;
  }
}

// Single byte scan: skip whitespace runs, then pack each word.
let i = 0;
while (i < n) {
  let c = buf[i];
  if (c < 97 || c > 122) { i++; continue; }
  const start = i;
  let k = 0;
  while (i < n) {
    c = buf[i];
    const d = c - 97;
    if (d < 0 || d > 25) break;
    k = k * 27 + d + 1;
    i++;
  }
  const len = i - start;
  if (len <= 11) {
    let idx = (Math.imul(k | 0, 2654435761) >>> 0) >>> shift;
    for (;;) {
      const ek = keys[idx];
      if (ek === k) { counts[idx]++; break; }
      if (ek === 0) {
        keys[idx] = k;
        counts[idx] = 1;
        slots[used++] = idx;
        if (used * 10 > cap * 7) grow();
        break;
      }
      idx = (idx + 1) & mask;
    }
  } else {
    const w = buf.toString('latin1', start, i);
    longWords.set(w, (longWords.get(w) || 0) + 1);
  }
}

function decode(k) {
  const a = [];
  while (k > 0) {
    const d = k % 27;
    a.push(96 + d);
    k = (k - d) / 27;
  }
  a.reverse();
  return String.fromCharCode(...a);
}

// Histogram of counts -> 10th-place threshold T and how many tie slots remain.
let max = 0;
for (let s = 0; s < used; s++) {
  const v = counts[slots[s]];
  if (v > max) max = v;
}
for (const v of longWords.values()) if (v > max) max = v;
const hist = new Int32Array(max + 1);
for (let s = 0; s < used; s++) hist[counts[slots[s]]]++;
for (const v of longWords.values()) hist[v]++;

let above = 0;
let T = max;
while (T > 0 && above + hist[T] < 10) { above += hist[T]; T--; }
const need = 10 - above;

// Decode only candidates: strictly above T, plus the tie group at T.
const top = [];
const tie = [];
for (let s = 0; s < used; s++) {
  const idx = slots[s];
  const v = counts[idx];
  if (v > T) top.push([decode(keys[idx]), v]);
  else if (v === T) tie.push(decode(keys[idx]));
}
for (const [w, v] of longWords) {
  if (v > T) top.push([w, v]);
  else if (v === T) tie.push(w);
}

// From the tie group keep the lexicographically smallest `need` words.
// A huge tie group (e.g. everything counted once) uses bounded selection
// instead of sorting the whole group.
let chosen;
if (tie.length <= 8192) {
  tie.sort();
  chosen = tie.slice(0, need);
} else {
  const best = [];
  let mi = 0;
  for (const w of tie) {
    if (best.length < need) {
      best.push(w);
      if (w > best[mi]) mi = best.length - 1;
    } else if (w < best[mi]) {
      best[mi] = w;
      mi = 0;
      for (let j = 1; j < best.length; j++) if (best[j] > best[mi]) mi = j;
    }
  }
  best.sort();
  chosen = best;
}
for (const w of chosen) top.push([w, T]);

top.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
const out = top.slice(0, 10).map((e) => e[0] + ' ' + e[1]).join('\n');
writeFileSync('/output/' + name.replace(/\.in$/, '.out'), out ? out + '\n' : '');
