// Run with: node test/run.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const E = require('../js/engine.js');
const ctx = { LESSONS: {} };
vm.createContext(ctx);
for (let n = 1; n <= 7; n++) vm.runInContext(fs.readFileSync(path.join(__dirname, `../data/level${n}.js`), 'utf8'), ctx);
let all = [];
for (let n = 1; n <= 7; n++) all = all.concat(E.parse(n, ctx.LESSONS[n]));
const problems = [];
const TE = /^[\u0C00-\u0C7F\u200C\s]+$/;

// Word files
const seen = {};
for (const it of all) {
  const where = `level ${it.level} "${it.text}"`;
  if (it.level === 1 ? !(it.name && it.example && it.exampleSound && it.pic) : !it.meaning) problems.push(where + ': missing part');
  if (!it.sound || !TE.test(it.sound)) problems.push(where + ': sound is not plain Telugu: ' + it.sound);
  const key = (it.level === 1 ? 'L' : '') + it.text;
  if (seen[key]) problems.push(where + ': also in level ' + seen[key]);
  seen[key] = it.level;
  if (it.level === 2 && it.text.length !== 2) problems.push(where + ': not 2 letters');
  if (it.level === 3 && it.text.length !== 3) problems.push(where + ': not 3 letters');
  if (it.level === 4 && it.text.length !== 4) problems.push(where + ': not 4 letters');
  if (it.level > 1 && it.pic && /[\u0C00-\u0C7Fa-z]/i.test(it.pic)) problems.push(where + ': picture is text');
  const g = it.group;
  if (g && g.letters) {
    const re = new RegExp(g.letters.replace('_', '.'), 'i');
    if (!re.test(it.text)) problems.push(`${where}: does not contain "${g.letters}"`);
    // Short-vowel families in level 3 must match the plain letter sounds.
    if (it.level === 3 && /^[aeiou][bcdfghjklmnpqrstvwxz]?$/.test(g.letters) && /^[యఎఇఆఅ]/.test(g.sound) && g.letters !== 'ar' && E.spell(it.text) !== it.sound)
      problems.push(`${where}: written ${it.sound}, letters give ${E.spell(it.text)}`);
  }
}

// Seeded random so failures repeat
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Every item has 4 choices that all sound different
for (const it of all) for (let k = 0; k < 5; k++) {
  const c = E.choices(all, it, 4, rand);
  assert.strictEqual(c.length, 4, it.id);
  assert(c.includes(it));
  assert.strictEqual(new Set(c.map(x => x.sound)).size, 4, it.id);
}

// Perfect player: every word in every level is met
for (let lv = 1; lv <= 7; lv++) {
  const s = E.newState(), mine = all.filter(i => i.level === lv);
  let rounds = 0;
  while (mine.some(i => !s.items[i.id])) {
    E.startRound(s);
    const r = E.pickRound(all, lv, s);
    assert.strictEqual(r.length, 5);
    assert.strictEqual(new Set(r).size, 5);
    r.forEach(i => E.mark(s, i.id, true));
    assert(++rounds < 1000, 'level ' + lv + ' never finishes');
  }
}

// Progress counts a word after one clean round, and drops it after a miss
{
  const s = E.newState(), r = E.pickRound(all, 1, s);
  r.forEach(i => E.mark(s, i.id, true));
  assert.strictEqual(E.learned(all, 1, s), 5);
  E.mark(s, r[0].id, false);
  assert.strictEqual(E.learned(all, 1, s), 4);
}

// A missed word comes back next round
{
  const s = E.newState(), r = E.pickRound(all, 1, s);
  r.forEach((i, n) => E.mark(s, i.id, n !== 2));
  E.recover(s, r[3].id); // missed, then right on the second try
  E.startRound(s);
  assert(E.pickRound(all, 1, s).includes(r[2]));
  assert(E.pickRound(all, 1, s).includes(r[3]));
}

// Challenge: 8 of 10 opens the next level, 7 does not
{
  const s = E.newState(), t = E.pickTest(all, 1, rand).map(i => i.id);
  assert.strictEqual(E.finishTest(s, 1, t.slice(0, 3), 7), false);
  assert.strictEqual(s.open, 1);
  assert(t.slice(0, 3).every(id => E.pickRound(all, 1, s).some(i => i.id === id)));
  assert.strictEqual(E.finishTest(s, 1, t.slice(0, 2), 7), true);
  assert.strictEqual(s.open, 2);
  s.level = 7; s.open = 7;
  assert.strictEqual(E.finishTest(s, 7, [], 7), true);
  assert.strictEqual(s.open, 7);
}

// Muggu: 5 words fill one part, one part a day, half-filled parts wait, a new one starts after 24
{
  const s = E.newState(), five = day => { let n = 0; for (let i = 0; i < 5; i++) n += E.addWord(s, day); return n; };
  E.addWord(s, 'd1'); E.addWord(s, 'd1');
  assert.deepStrictEqual([s.parts, s.fill], [0, 2]);
  E.addWord(s, 'd9'); E.addWord(s, 'd9');
  assert.deepStrictEqual([s.parts, s.fill], [0, 4]);
  assert(E.addWord(s, 'd9'));
  assert.deepStrictEqual([s.parts, s.fill], [1, 0]);
  assert.strictEqual(five('d9'), 0);
  assert.deepStrictEqual([s.parts, s.fill], [1, 0]);
  for (let i = 0; i < 23; i++) assert.strictEqual(five('x' + i), 1);
  assert.deepStrictEqual([s.parts, s.muggus], [24, 1]);
  five('next');
  assert.deepStrictEqual([s.parts, s.muggus], [1, 1]);
  const old = E.newState(); delete old.fill; // progress saved before this version
  E.addWord(old, 'd');
  assert.strictEqual(old.fill, 1);
}

// Real things: every printed word is explained, every answer is printed
vm.runInContext(fs.readFileSync(path.join(__dirname, '../data/real.js'), 'utf8'), ctx);
const scenes = E.parseScenes(ctx.SCENES);
assert.strictEqual(new Set(scenes.map(s => s.id)).size, scenes.length);
for (const sc of scenes) {
  const printed = new Set(sc.rows.flatMap(r => r.sides.flat()).filter(b => b.word).map(b => b.word));
  for (const w of printed) if (!sc.words[w]) problems.push(`${sc.id}: "${w}" is not explained`);
  for (const r of sc.rows) for (const b of r.sides.flat()) if (b.plain && /[A-Za-z0-9]/.test(b.plain)) problems.push(`${sc.id}: "${b.plain}" cannot be tapped`);
  for (const w of Object.values(sc.words)) {
    if (!printed.has(w.text)) problems.push(`${sc.id}: "${w.text}" is not printed`);
    if (!w.meaning || !TE.test(w.sound || '')) problems.push(`${sc.id}: "${w.text}" has a missing or non-Telugu sound`);
  }
  for (const a of sc.asks) if (!printed.has(a.answer)) problems.push(`${sc.id}: answer "${a.answer}" is not printed`);
  if (!sc.title || !sc.pic || !sc.tip || sc.asks.length < 4) problems.push(sc.id + ': incomplete');
}
{ // the shop bill adds up
  const n = Object.keys(scenes.find(s => s.id === 'bill').words).filter(w => w[0] === '₹').map(w => +w.slice(1));
  assert.strictEqual(n.reduce((a, b) => a + b, 0), 2 * Math.max(...n));
}
console.log('Real things:', scenes.length, 'with', scenes.reduce((n, s) => n + s.asks.length, 0), 'questions');

const counts = {};
all.forEach(i => counts[i.level] = (counts[i.level] || 0) + 1);
console.log('Items per level:', counts, 'total', all.length);
if (problems.length) { console.log(problems.join('\n')); console.log(problems.length + ' problems'); process.exit(1); }
console.log('All checks passed');
