// Game rules with no screen code, so they can be tested on their own.
var Engine = (function () {
  // Rounds to wait before a word comes back, by how well she knows it.
  var WAIT = [1, 2, 4, 8, 16, 32];
  var KNOWN = 1; // read without a mistake in her latest round with it = counts as progress
  var ROUND_SIZE = 5, TEST_SIZE = 10, TEST_PASS = 8, MUGGU_PARTS = 24, PART_WORDS = 5;

  function parse(level, text) {
    var items = [], group = null;
    text.split('\n').forEach(function (line) {
      line = line.trim();
      if (!line) return;
      if (line.indexOf('##') === 0) {
        var title = line.slice(2).trim();
        group = title ? { title: title } : null;
        return;
      }
      if (line[0] === '#') {
        var g = line.slice(1).split('|');
        group = { letters: g[0].trim(), sound: (g[1] || '').trim() };
        return;
      }
      var p = line.split('|').map(function (s) { return s.trim(); });
      var item = level === 1
        ? { text: p[0], sound: p[1], name: p[2], example: p[3], exampleSound: p[4], pic: p[5], tip: p[6] || '' }
        : { text: p[0], sound: p[1], meaning: p[2], pic: p[3] || '', group: group };
      item.level = level;
      item.id = level + ':' + p[0];
      items.push(item);
    });
    return items;
  }

  // Boards, bills and screens: see data/real.js for the format.
  function parseScenes(text) {
    var scenes = [], sc;
    text.split('\n').forEach(function (line) {
      line = line.trim();
      if (!line) return;
      var mark = line.indexOf('##') === 0 ? '##' : line[0] === '>' || line[0] === '?' ? line[0] : '';
      var p = line.slice(mark.length).split('|').map(function (s) { return s.trim(); });
      if (mark === '##') scenes.push(sc = { id: p[0], title: p[1], pic: p[2], tip: p[3], rows: [], words: {}, asks: [] });
      else if (mark === '>') {
        sc.rows.push({ look: p[0], sides: p[1].split('~').map(function (side) {
          return side.trim().split(/(\[[^\]]+\])/).filter(Boolean).map(function (bit) {
            return bit[0] === '[' ? { word: bit.slice(1, -1) } : { plain: bit };
          });
        }) });
      } else if (mark === '?') sc.asks.push({ ask: p[0], answer: p[1] });
      else sc.words[p[0]] = { text: p[0], sound: p[1], meaning: p[2] };
    });
    return scenes;
  }

  // Spell a word in Telugu from its plain letter sounds: cat -> క్యాట్
  var CONS = { b: 'బ', c: 'క', d: 'డ', f: 'ఫ', g: 'గ', h: 'హ', j: 'జ', k: 'క', l: 'ల', m: 'మ', n: 'న',
    p: 'ప', r: 'ర', s: 'స', t: 'ట', v: 'వ', w: 'వ', x: 'క్స', y: 'య', z: 'జ' };
  var FIRST = { a: 'యా', e: 'ఎ', i: 'ఇ', o: 'ఆ', u: 'అ' };
  var AFTER = { a: '్యా', e: 'ె', i: 'ి', o: 'ా', u: '' };
  function spell(word) {
    var w = word.toLowerCase().replace(/([a-z])\1/g, '$1'), out = '';
    for (var i = 0; i < w.length; i++) {
      var ch = w[i], next = w[i + 1];
      if (FIRST[ch]) { if (i === 0) out += FIRST[ch]; continue; }
      if (!CONS[ch]) return null;
      if ((ch === 'n' || ch === 'm') && i > 0 && next && !FIRST[next]) { out += 'ం'; continue; }
      out += CONS[ch] + (next && FIRST[next] ? AFTER[next] : '్');
    }
    return out;
  }

  function newState() {
    return { v: 1, round: 0, level: 1, open: 1, items: {}, parts: 0, fill: 0, muggus: 0, lastDay: '', daysPlayed: 0 };
  }

  function shuffle(list, rand) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // One old word from an earlier level, up to three due words, the rest new.
  function pickRound(all, level, state) {
    var due = function (it) { var s = state.items[it.id]; return s && s[1] <= state.round; };
    var weakest = function (a, b) {
      var x = state.items[a.id], y = state.items[b.id];
      return x[0] - y[0] || x[1] - y[1];
    };
    var mine = all.filter(function (it) { return it.level === level; });
    var old = all.filter(function (it) { return it.level < level && due(it); }).sort(weakest).slice(0, 1);
    var again = mine.filter(due).sort(weakest).slice(0, 3);
    var picked = old.concat(again);
    var fresh = mine.filter(function (it) { return !state.items[it.id]; });
    picked = picked.concat(fresh.slice(0, ROUND_SIZE - picked.length));
    if (picked.length < ROUND_SIZE) {
      var rest = mine.filter(function (it) { return picked.indexOf(it) < 0; }).sort(function (a, b) {
        return state.items[a.id][1] - state.items[b.id][1];
      });
      picked = picked.concat(rest.slice(0, ROUND_SIZE - picked.length));
    }
    return picked;
  }

  function mark(state, id, ok) {
    var s = state.items[id];
    var box = ok ? Math.min((s ? s[0] : 0) + 1, WAIT.length - 1) : 0;
    state.items[id] = [box, state.round + (ok ? WAIT[box] : 1)];
  }

  // She missed it, then got it right before the round ended:
  // it counts as progress, but still comes back next round.
  function recover(state, id) { state.items[id] = [1, state.round + 1]; }

  function learned(all, level, state) {
    return all.filter(function (it) {
      return it.level === level && state.items[it.id] && state.items[it.id][0] >= KNOWN;
    }).length;
  }

  // Wrong choices must sound different from the answer (c/k, sea/see, son/sun).
  function choices(all, item, count, rand) {
    var pool = all.filter(function (it) {
      return it.level === item.level && it.sound !== item.sound && it.text.toLowerCase() !== item.text.toLowerCase();
    });
    var size = function (it) { return it.text.split(' ').length; };
    var score = function (it) {
      var n = Math.abs(it.text.length - item.text.length) + Math.abs(size(it) - size(item)) * 2;
      if (it.text[0].toLowerCase() === item.text[0].toLowerCase()) n -= 2;
      if (it.text.slice(-1) === item.text.slice(-1)) n -= 1;
      return n + rand() * 4;
    };
    var ranked = pool.map(function (it) { return [score(it), it]; }).sort(function (a, b) { return a[0] - b[0]; });
    var out = [item], sounds = {};
    sounds[item.sound] = 1;
    for (var i = 0; i < ranked.length && out.length < count; i++) {
      var it = ranked[i][1];
      if (sounds[it.sound]) continue;
      sounds[it.sound] = 1;
      out.push(it);
    }
    return shuffle(out, rand);
  }

  function pickTest(all, level, rand) {
    return shuffle(all.filter(function (it) { return it.level === level; }), rand).slice(0, TEST_SIZE);
  }

  // Returns true when the next level opens. Missed words come back in the next round.
  function finishTest(state, level, missedIds, lastLevel) {
    missedIds.forEach(function (id) { state.items[id] = [0, state.round]; });
    var pass = TEST_SIZE - missedIds.length >= TEST_PASS;
    if (pass && level < lastLevel) {
      state.open = Math.max(state.open, level + 1);
      state.level = level + 1;
    }
    return pass;
  }

  // Counted at the start, so leaving halfway still brings missed words back next time.
  function startRound(state) { state.round++; }

  // Every word she completes fills a fifth of one muggu part. One part a day.
  // A half-filled part waits for her, so missed days cost nothing.
  // Returns true when the word finishes today's part.
  function addWord(state, day) {
    if (state.lastDay === day) return false;
    if (state.parts >= MUGGU_PARTS) state.parts = 0;
    state.fill = (state.fill || 0) + 1;
    if (state.fill < PART_WORDS) return false;
    state.fill = 0;
    state.lastDay = day;
    state.daysPlayed++;
    state.parts++;
    if (state.parts === MUGGU_PARTS) state.muggus++;
    return true;
  }

  return { parse: parse, parseScenes: parseScenes, spell: spell, newState: newState, shuffle: shuffle, pickRound: pickRound, mark: mark,
    learned: learned, choices: choices, pickTest: pickTest, finishTest: finishTest, startRound: startRound, recover: recover, addWord: addWord,
    ROUND_SIZE: ROUND_SIZE, TEST_SIZE: TEST_SIZE, TEST_PASS: TEST_PASS, MUGGU_PARTS: MUGGU_PARTS, PART_WORDS: PART_WORDS };
})();
if (typeof module !== 'undefined') module.exports = Engine;
