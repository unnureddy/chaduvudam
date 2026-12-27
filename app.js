(function () {
  var LEVELS = [null,
    { name: 'అక్షరాల శబ్దాలు', sample: 's  a  t' },
    { name: 'రెండు అక్షరాల పదాలు', sample: 'go  up' },
    { name: 'మూడు అక్షరాల పదాలు', sample: 'cat  sun' },
    { name: 'నాలుగు అక్షరాల పదాలు', sample: 'fish  milk' },
    { name: 'పెద్ద పదాలు', sample: 'kitchen' },
    { name: 'పదాలు కలిపి చదవడం', sample: 'red bus' },
    { name: 'బయట మాట్లాడటం', sample: 'How much?' }
  ];
  var LAST = 7;
  var PRAISE = ['భలే!', 'సూపర్!', 'బాగుంది!', 'అదిరింది!'];
  var KEY = 'chaduvudam';
  var app = document.getElementById('app'), live = document.getElementById('say');
  var openAll = /[?&]open=all/.test(location.search); // for checking every level
  var all = [];
  for (var n = 1; n <= LAST; n++) all = all.concat(Engine.parse(n, LESSONS[n]));

  // ---------- saved progress (stays on this phone) ----------
  var state = load();
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1) return s;
    } catch (e) { /* storage blocked: play without saving */ }
    return Engine.newState();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* same */ } }
  function isOpen(level) { return openAll || level <= state.open; }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  // ---------- small helpers ----------
  function h(tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'onclick') el.addEventListener('click', attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) el.setAttribute(k, attrs[k]);
    });
    for (var i = 2; i < arguments.length; i++) {
      [].concat(arguments[i]).forEach(function (c) {
        if (c === null || c === undefined || c === false) return;
        el.appendChild(typeof c === 'object' ? c : document.createTextNode(c));
      });
    }
    return el;
  }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function announce(text) { live.textContent = text; }
  function isPhrase(item) { return item.level >= 6; }
  function spoken(item) { return item.level === 1 ? item.example : item.text; }
  function say(item, slow) { Voice.english(spoken(item), slow); }
  function show() {
    app.textContent = '';
    for (var i = 0; i < arguments.length; i++) if (arguments[i]) app.appendChild(arguments[i]);
    window.scrollTo(0, 0);
  }

  function word(item, extra) {
    var cls = 'word' + (isPhrase(item) ? ' phrase' : item.text.length > 7 ? ' long' : item.text.length > 5 ? ' mid' : '') + (extra ? ' ' + extra : '');
    if (item.level === 1) return h('div', { class: cls, lang: 'en' }, item.text.toUpperCase() + ' ' + item.text);
    var g = item.group, at = g && g.letters && g.letters.indexOf('_') < 0 ? item.text.toLowerCase().lastIndexOf(g.letters) : -1;
    if (at < 0 || isPhrase(item)) return h('div', { class: cls, lang: 'en' }, item.text);
    return h('div', { class: cls, lang: 'en' }, item.text.slice(0, at),
      h('b', {}, item.text.substr(at, g.letters.length)), item.text.slice(at + g.letters.length));
  }
  function hearButtons(item) {
    if (!Voice.hasEnglish()) return null;
    return h('div', { class: 'hear' },
      h('button', { class: 'round', 'aria-label': 'వినండి', onclick: function () { say(item); } }, '🔊'),
      h('button', { class: 'round slow', 'aria-label': 'నెమ్మదిగా వినండి', onclick: function () { say(item, true); } }, '🐢'));
  }
  function ask(text) {
    return h('div', { class: 'ask' }, h('p', {}, text),
      Voice.hasTelugu() ? h('button', { class: 'mini', 'aria-label': 'సూచన వినండి', onclick: function () { Voice.telugu(text); } }, '🔈') : null);
  }

  // ---------- muggu ----------
  function muggu(parts, popLast) {
    var NS = 'http://www.w3.org/2000/svg', colors = ['#f7b916', '#e8397f', '#2fa4e0'];
    function s(tag, a, parent) {
      var el = document.createElementNS(NS, tag);
      Object.keys(a).forEach(function (k) { el.setAttribute(k, a[k]); });
      if (parent) parent.appendChild(el);
      return el;
    }
    var svg = s('svg', { viewBox: '-110 -110 220 220', class: 'muggu', role: 'img',
      'aria-label': 'ముగ్గు: ' + Engine.MUGGU_PARTS + ' లో ' + parts + ' రంగులు' });
    var shapes = [
      { turn: 0, d: 'M0 -12 C14 -22 14 -36 0 -48 C-14 -36 -14 -22 0 -12Z' },
      { turn: 22.5, d: 'M0 -42 L13 -58 L0 -76 L-13 -58Z' },
      { turn: 0, d: 'M0 -58 C22 -66 20 -88 0 -102 C-20 -88 -22 -66 0 -58Z' }
    ];
    var fill = state.fill || 0;
    if (fill) { // today's part, filled as far as she has read
      var grad = s('linearGradient', { id: 'partly', x1: 0, y1: 1, x2: 0, y2: 0 }, s('defs', {}, svg));
      var share = fill / Engine.PART_WORDS, tint = colors[Math.floor(parts % Engine.MUGGU_PARTS / 8)];
      s('stop', { offset: share, 'stop-color': tint }, grad);
      s('stop', { offset: share, 'stop-color': tint, 'stop-opacity': 0 }, grad);
    }
    for (var ring = 2; ring >= 0; ring--) for (var i = 0; i < 8; i++) {
      var index = ring * 8 + i, on = index < parts;
      var g = s('g', { transform: 'rotate(' + (i * 45 + shapes[ring].turn) + ')' }, svg);
      s('path', { d: shapes[ring].d, fill: on ? colors[ring] : fill && index === parts ? 'url(#partly)' : 'none', stroke: '#fff',
        'stroke-width': 2.4, 'stroke-linejoin': 'round', class: popLast && index === parts - 1 ? 'pop' : '' }, g);
      if (ring === 1) s('circle', { cx: 0, cy: -90, r: 2.6, fill: '#fff' }, g);
    }
    s('circle', { r: 7, fill: '#fff' }, svg);
    return svg;
  }

  // ---------- home ----------
  function home() {
    session++;
    Voice.stop();
    var level = state.level, cards = [];
    for (var n = 1; n <= LAST; n++) cards.push(card(n));
    function card(n) {
      var total = levelItems(n).length;
      var got = Engine.learned(all, n, state), open = isOpen(n);
      return h('li', {}, h('button', { class: 'level' + (n === level ? ' now' : ''), disabled: open ? null : '',
        'aria-pressed': n === level ? 'true' : 'false',
        onclick: function () { state.level = n; save(); home(); } },
        h('span', { class: 'num' }, open ? String(n) : '🔒'),
        h('span', { class: 'what' }, h('strong', {}, LEVELS[n].name), h('span', { class: 'sample', lang: 'en' }, LEVELS[n].sample)),
        h('span', { class: 'got' }, got + '/' + total),
        h('span', { class: 'bar' }, h('i', { style: 'width:' + Math.round(got / total * 100) + '%' }))));
    }
    show(
      h('header', { class: 'yard' },
        h('h1', {}, 'చదువుదాం'),
        muggu(state.parts),
        h('p', {}, state.lastDay === today() ? 'ఈరోజు రంగు నిండింది!'
          : 'ఆటలో ' + (state.fill ? 'ఇంకో ' : '') + (Engine.PART_WORDS - (state.fill || 0)) + ' చదవండి. ముగ్గులో రంగు నింపండి.'),
        state.muggus ? h('p', { class: 'done' }, 'పూర్తయిన ముగ్గులు: ' + state.muggus) : null),
      h('div', { class: 'go' },
        h('button', { class: 'big', onclick: function () { enter(playRound); } }, '▶ ఆడదాం'),
        h('button', { class: 'big read', onclick: function () { enter(function () { readList(state.level); }); } }, '📖 నేరుగా చదువుతా'),
        h('button', { class: 'big real', onclick: function () { enter(realList, 'real'); } }, '🚌 బోర్డులు, బిల్లులు'),
        h('button', { class: 'big second', onclick: function () { enter(testIntro); } }, 'నేను రెడీ')),
      h('ol', { class: 'levels' }, cards),
      h('button', { class: 'reset', onclick: function () {
        if (confirm('మొత్తం చెరిపేసి మొదటి నుండి మొదలుపెట్టాలా?')) { state = Engine.newState(); save(); home(); }
      } }, 'మొదటి నుండి మొదలుపెట్టు'));
  }

  // The phone's back button leaves a game and returns home.
  var session = 0;
  function enter(screen, view) { history.pushState({ view: view || 'game' }, ''); screen(); }
  function leave() { history.back(); }
  window.addEventListener('popstate', function (e) {
    if (e.state && e.state.view === 'real') realList(); else home();
  });

  function topBar(done, total) {
    return h('div', { class: 'top' },
      h('button', { class: 'mini', 'aria-label': 'హోమ్', onclick: leave }, '🏠'),
      h('div', { class: 'track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': done },
        h('i', { style: 'width:' + Math.round(done / total * 100) + '%' })),
      h('span', { class: 'count' }, '⭐ ' + Engine.learned(all, state.level, state) + '/' + levelItems(state.level).length));
  }
  function levelItems(n) { return all.filter(function (i) { return i.level === n; }); }

  // ---------- a round ----------
  // Each word is saved as soon as she has read it, so leaving early loses nothing.
  function playRound() {
    Engine.startRound(state);
    var mine = ++session, items = Engine.pickRound(all, state.level, state), missed = {}, steps = [], coloured = false;
    var isNew = function (it) { return !state.items[it.id]; };
    // Meet a word, meet the next one, then come back and read the first.
    items.forEach(function (it, i) {
      if (isNew(it)) steps.push([learn, it]);
      steps.push([spotGame(it), it]);
      if (i > 0) readBack(items[i - 1]);
    });
    readBack(items[items.length - 1]);
    function readBack(it) {
      if (isNew(it) || state.items[it.id][0] < 2) {
        if (it.level === 1) steps.push([capsGame, it]);
        else if (canBuild(it)) steps.push([build, it]);
      }
      steps.push([readAloud, it, 'read']);
    }

    var at = 0;
    (function next() {
      if (mine !== session) return;
      if (at >= steps.length) return finish();
      var game = steps[at][0], it = steps[at][1], kind = steps[at][2];
      game(it, topBar(at, steps.length), function (ok) {
        if (mine !== session) return;
        if (!ok) missed[it.id] = 1;
        if (kind === 'read') {
          Engine.mark(state, it.id, !missed[it.id]);
          if (Engine.addWord(state, today())) coloured = true;
          if (missed[it.id]) steps.push([soundGame, it, 'retry']); // one more try before the round ends
          save();
        } else if (kind === 'retry' && ok) {
          Engine.recover(state, it.id);
          save();
        }
        at++;
        next();
      });
    })();

    function finish() {
      announce('ఆట పూర్తయింది');
      show(
        h('header', { class: 'yard' }, h('h1', {}, pick(PRAISE)), muggu(state.parts, coloured),
          h('p', {}, state.parts === Engine.MUGGU_PARTS && coloured ? 'ముగ్గు మొత్తం పూర్తయింది!'
            : coloured ? 'ఈరోజు రంగు నిండింది!' : 'ఇంకో ఆట పూర్తి!')),
        h('ul', { class: 'review' }, items.map(function (it) {
          return h('li', {}, h('button', { onclick: function () { say(it); } },
            h('span', { lang: 'en', class: 'en' }, it.level === 1 ? it.text.toUpperCase() + ' ' + it.text : it.text),
            h('span', {}, it.sound), h('span', { 'aria-hidden': 'true' }, missed[it.id] ? '🔁' : '⭐')));
        })),
        h('div', { class: 'go' },
          h('button', { class: 'big', onclick: playRound }, 'ఇంకో ఆట'),
          h('button', { class: 'big second', onclick: leave }, 'హోమ్')));
    }
  }
  function mix(list) { return Engine.shuffle(list, Math.random); }
  function spotGame(it) {
    var games = [listen, soundGame];
    if (!isPhrase(it)) games.push(balloons);
    if (it.pic && it.level > 1 && !isPhrase(it)) games.push(picture);
    return pick(games);
  }

  // ---------- learn card ----------
  function learn(item, bar, done) {
    var parts = null;
    if (item.level > 1 && !isPhrase(item) && Engine.spell(item.text) === item.sound) {
      parts = h('div', { class: 'letters', 'aria-hidden': 'true' }, item.text.split('').map(function (ch, i) {
        var l = all.filter(function (x) { return x.level === 1 && x.text === ch.toLowerCase(); })[0];
        return h('span', { style: 'animation-delay:' + i * 0.6 + 's' }, h('b', { lang: 'en' }, ch), h('small', {}, l.sound));
      }));
    }
    var g = item.group;
    show(bar, ask(item.level === 1 ? 'ఈ అక్షరం చూడండి' : 'ఇది చూడండి, చదవండి'),
      h('section', { class: 'card' },
        item.pic && item.level > 1 ? h('div', { class: 'pic', 'aria-hidden': 'true' }, item.pic) : null,
        word(item),
        h('div', { class: 'sound' }, item.sound),
        parts,
        g && g.letters && !parts ? h('p', { class: 'rule' }, h('b', { lang: 'en' }, g.letters.replace('_', '–')), ' = ' + g.sound) : null,
        g && g.title ? h('p', { class: 'rule' }, g.title) : null,
        item.level === 1 ? h('p', { class: 'example' }, item.pic + ' ', h('b', { lang: 'en' }, item.example), ' ' + item.exampleSound) : h('p', { class: 'meaning' }, item.meaning),
        item.level === 1 ? h('p', { class: 'rule' }, 'అక్షరం పేరు: ' + item.name) : null,
        item.tip ? h('p', { class: 'tip' }, item.tip) : null,
        hearButtons(item)),
      h('button', { class: 'big', onclick: function () { done(true); } }, 'తర్వాత'));
    say(item);
  }

  // ---------- choose-one games ----------
  function chooser(o) {
    var over = false, box = h('div', { class: o.cls || 'options' });
    var foot = h('div', { class: 'foot' }), buttons = [];
    Engine.choices(all, o.item, 4, Math.random).forEach(function (c) {
      var b = h('button', { class: 'opt', lang: o.lang || null, onclick: function () {
        if (over) return;
        over = true;
        var ok = c === o.item;
        buttons.forEach(function (x) { x[0].disabled = true; if (x[1] === o.item) x[0].classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        say(o.item);
        result(foot, o.item, ok, o.done);
      } }, o.label(c));
      buttons.push([b, c]);
      box.appendChild(b);
    });
    show(o.bar, ask(o.ask), o.prompt, box, foot);
  }
  function result(foot, item, ok, done) {
    foot.textContent = '';
    var mine = session;
    if (ok) {
      var p = pick(PRAISE);
      foot.appendChild(h('p', { class: 'yay' }, p));
      announce(p);
      setTimeout(function () { if (mine === session) done(true); }, 1300);
      return;
    }
    announce('పర్లేదు. ' + item.sound);
    var next = h('button', { class: 'big', onclick: function () { done(false); } }, 'తర్వాత');
    foot.appendChild(h('div', { class: 'help' }, h('p', {}, 'పర్లేదు, ఇలా చదవాలి:'),
      h('p', { class: 'answer' }, h('b', { lang: 'en' }, item.text), ' = ' + item.sound), next));
    next.focus({ preventScroll: true });
    foot.scrollIntoView({ block: 'nearest' });
  }
  function label(c) { return c.text; }

  // Hear it, find it. Letters have no recorded sound, so those show Telugu script.
  function heard(item) {
    if (item.level === 1 || !Voice.hasEnglish()) return h('section', { class: 'card small' }, h('div', { class: 'sound' }, item.sound));
    var hint = h('button', { class: 'hint', onclick: function () { hint.replaceWith(h('div', { class: 'sound' }, item.sound)); } }, 'తెలుగులో చూపించు');
    return h('section', { class: 'card small' }, hearButtons(item), hint);
  }
  function listen(item, bar, done) {
    chooser({ item: item, bar: bar, done: done, label: label, lang: 'en', prompt: heard(item),
      cls: isPhrase(item) ? 'options wide' : 'options',
      ask: item.level === 1 || !Voice.hasEnglish() ? 'ఈ శబ్దం ఏది?' : 'వినండి. సరైనది నొక్కండి.' });
    if (item.level > 1) say(item);
  }
  function balloons(item, bar, done) {
    chooser({ item: item, bar: bar, done: done, label: label, lang: 'en', prompt: heard(item), cls: 'options balloons',
      ask: 'సరైన బుడగ పగలగొట్టండి' });
    if (item.level > 1) say(item);
  }
  function picture(item, bar, done) {
    chooser({ item: item, bar: bar, done: done, label: label, lang: 'en', ask: 'ఈ బొమ్మకి సరైన పదం ఏది?',
      prompt: h('section', { class: 'card small' }, h('div', { class: 'pic', 'aria-hidden': 'true' }, item.pic), h('p', { class: 'meaning' }, item.meaning)) });
  }
  function soundGame(item, bar, done) {
    chooser({ item: item, bar: bar, done: done, label: function (c) { return c.sound; }, ask: 'ఇది ఎలా చదవాలి?',
      cls: isPhrase(item) ? 'options wide' : 'options', prompt: h('section', { class: 'card small' }, word(item)) });
  }
  function capsGame(item, bar, done) {
    chooser({ item: item, bar: bar, done: done, label: label, lang: 'en', ask: 'దీని చిన్న అక్షరం ఏది?',
      prompt: h('section', { class: 'card small' }, h('div', { class: 'word', lang: 'en' }, item.text.toUpperCase())) });
  }

  // ---------- build the word ----------
  function canBuild(it) { return isPhrase(it) ? it.text.split(' ').length <= 7 : it.text.length <= 8; }
  function build(item, bar, done) {
    var phrase = isPhrase(item), parts = phrase ? item.text.split(' ') : item.text.split('');
    var tiles = parts.slice(), at = 0, slips = 0;
    if (!phrase && parts.length < 4) {
      mix('aeioustnmpbdgrl'.split('').filter(function (c) { return item.text.toLowerCase().indexOf(c) < 0; }))
        .slice(0, 2).forEach(function (c) { tiles.push(c); });
    }
    var slots = parts.map(function () { return h('span', { class: 'slot' }); });
    var foot = h('div', { class: 'foot' });
    var row = h('div', { class: 'tiles' }, mix(tiles).map(function (t) {
      var b = h('button', { class: 'tile', lang: 'en', onclick: function () {
        if (at >= parts.length) return;
        if (t !== parts[at]) {
          slips++;
          b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          if (slips >= 3) [].forEach.call(row.children, function (x) { // show the way after three slips
            x.classList.toggle('glow', !x.disabled && x.textContent === parts[at]);
          });
          return;
        }
        slots[at].textContent = t; slots[at].classList.add('in');
        b.disabled = true;
        [].forEach.call(row.children, function (x) { x.classList.remove('glow'); });
        if (++at === parts.length) {
          say(item);
          if (slips < 3) result(foot, item, true, done);
          else { var mine = session; setTimeout(function () { if (mine === session) done(false); }, 1300); }
        }
      } }, t);
      return b;
    }));
    show(bar, ask(phrase ? 'పదాలు వరుసగా నొక్కండి' : 'అక్షరాలు వరుసగా నొక్కండి'),
      h('section', { class: 'card small' },
        item.pic ? h('div', { class: 'pic', 'aria-hidden': 'true' }, item.pic) : null,
        h('div', { class: 'sound' }, item.sound), h('p', { class: 'meaning' }, item.meaning), hearButtons(item)),
      h('div', { class: 'slots' + (phrase ? ' phrase' : ''), lang: 'en' }, slots), row, foot);
    say(item);
  }

  // ---------- read it herself, then check ----------
  function readAloud(item, bar, done) {
    var under = h('div', { class: 'under' }, h('button', { class: 'big', onclick: function () {
      under.textContent = '';
      under.appendChild(h('div', { class: 'sound' }, item.sound));
      if (item.level === 1) under.appendChild(h('p', { class: 'example' }, item.pic + ' ' + item.exampleSound));
      else under.appendChild(h('p', { class: 'meaning' }, item.meaning));
      var hear = hearButtons(item);
      if (hear) under.appendChild(hear);
      under.appendChild(h('div', { class: 'two' },
        h('button', { class: 'big', onclick: function () { done(true); } }, '👍 సరిగ్గా చదివాను'),
        h('button', { class: 'big second', onclick: function () { done(false); } }, '🔁 మళ్ళీ చూడాలి')));
      say(item);
    } }, 'చదివాను, చూపించు'));
    show(bar, ask('మీరే పైకి చదవండి'), h('section', { class: 'card' }, word(item)), under);
  }

  // ---------- "I'm ready" challenge ----------
  function testIntro() {
    session++;
    show(topBar(0, 1),
      h('section', { class: 'card' }, h('div', { class: 'pic', 'aria-hidden': 'true' }, '🌟'),
        h('h2', {}, LEVELS[state.level].name),
        h('p', {}, Engine.TEST_SIZE + ' చదవండి. ' + Engine.TEST_PASS + ' సరిగ్గా చదివితే ' +
          (state.level < LAST ? 'తర్వాతి మెట్టు తెరుచుకుంటుంది.' : 'మీరు గెలిచినట్టే!'))),
      h('button', { class: 'big', onclick: playTest }, 'మొదలుపెడదాం'));
  }
  function playTest() {
    var mine = ++session, level = state.level, items = Engine.pickTest(all, level, Math.random), missed = [], at = 0;
    (function next() {
      if (mine !== session) return;
      if (at >= items.length) return finish();
      soundGame(items[at], topBar(at, items.length), function (ok) {
        if (mine !== session) return;
        if (ok) { Engine.mark(state, items[at].id, true); Engine.addWord(state, today()); save(); }
        else missed.push(items[at]);
        at++;
        next();
      });
    })();
    function finish() {
      var pass = Engine.finishTest(state, level, missed.map(function (i) { return i.id; }), LAST);
      save();
      var got = items.length - missed.length;
      var text = !pass ? 'ఇంకొంచెం ఆడదాం!' : level < LAST ? (level + 1) + 'వ మెట్టు తెరుచుకుంది!' : 'మీరు ఇంగ్లీషు చదవగలరు!';
      announce(text);
      show(
        h('header', { class: 'yard' }, h('div', { class: 'pic', 'aria-hidden': 'true' }, pass ? '🏆' : '💪'),
          h('h1', {}, text), h('p', {}, Engine.TEST_SIZE + ' లో ' + got + ' సరిగ్గా చదివారు')),
        missed.length ? h('p', { class: 'lead' }, 'వీటిని మళ్ళీ చూద్దాం:') : null,
        h('ul', { class: 'review' }, missed.map(function (it) {
          return h('li', {}, h('button', { onclick: function () { say(it); } },
            h('span', { lang: 'en', class: 'en' }, it.text), h('span', {}, it.sound), h('span', { 'aria-hidden': 'true' }, '🔁')));
        })),
        h('div', { class: 'go' },
          h('button', { class: 'big', onclick: playRound }, 'ఆడదాం'),
          h('button', { class: 'big second', onclick: pass ? leave : testIntro }, pass ? 'హోమ్' : 'మళ్ళీ ప్రయత్నిస్తా')));
    }
  }

  // ---------- direct reading: every letter and word, no game, nothing locked ----------
  var TABS = [null, 'A B C', '2 అక్షరాలు', '3 అక్షరాలు', '4 అక్షరాలు', 'పెద్ద పదాలు', 'వాక్యాలు', 'బయట మాటలు'];
  function readList(level) {
    session++;
    Voice.stop();
    var now, tabs = h('nav', { class: 'tabs', 'aria-label': 'పాఠాలు' }, TABS.slice(1).map(function (name, i) {
      var b = h('button', { class: 'tab', 'aria-current': i + 1 === level ? 'true' : null, onclick: function () { readList(i + 1); } }, name);
      if (i + 1 === level) now = b;
      return b;
    }));
    show(h('div', { class: 'listtop' }, h('button', { class: 'mini', 'aria-label': 'హోమ్', onclick: leave }, '🏠'), tabs),
      h('p', { class: 'needs-voice' }, '🔊 నొక్కితే వినిపిస్తుంది'),
      level === 1 ? letterList() : wordList(level));
    tabs.scrollLeft = now.offsetLeft - (tabs.clientWidth - now.offsetWidth) / 2;
  }
  function letterList() {
    var az = levelItems(1).sort(function (a, b) { return a.text < b.text ? -1 : 1; });
    return h('ul', { class: 'az' }, az.map(function (it) {
      return h('li', {}, h('button', { onclick: function () { Voice.english(it.text.toUpperCase() + '. ' + it.example); } },
        h('b', { class: 'big-letter', lang: 'en' }, it.text.toUpperCase() + ' ' + it.text),
        h('span', { class: 'pair' }, 'పేరు ', h('b', {}, it.name)),
        h('span', { class: 'pair' }, 'శబ్దం ', h('b', {}, it.sound)),
        h('span', { class: 'eg' }, it.pic + ' ', h('span', { lang: 'en' }, it.example), h('br'), it.exampleSound)));
    }));
  }
  function wordList(level) {
    var box = h('div', { class: 'groups' }), group, list;
    levelItems(level).forEach(function (it) {
      if (!list || it.group !== group) {
        group = it.group;
        box.appendChild(h('h2', {}, !group ? 'ఇతర పదాలు' : group.title ? group.title
          : [h('b', { lang: 'en' }, group.letters.replace('_', '–')), ' = ' + group.sound]));
        list = box.appendChild(h('ul', { class: level >= 6 ? 'rows phrases' : 'rows' }));
      }
      list.appendChild(h('li', {}, h('button', { onclick: function () { say(it); } },
        h('b', { lang: 'en' }, it.text), h('span', { class: 'how' }, it.sound),
        h('span', { class: 'mean' }, it.meaning + (it.pic ? ' ' + it.pic : '')))));
    });
    return box;
  }

  // ---------- real things: boards, bills and screens ----------
  var scenes = Engine.parseScenes(SCENES);
  function realList() {
    session++;
    Voice.stop();
    var seen = state.real || {};
    show(h('div', { class: 'top' }, h('button', { class: 'mini', 'aria-label': 'హోమ్', onclick: leave }, '🏠'),
        h('h2', {}, 'బోర్డులు, బిల్లులు')),
      h('ul', { class: 'az' }, scenes.map(function (sc) {
        return h('li', {}, h('button', { class: 'pickreal', onclick: function () { enter(function () { scene(sc); }); } },
          h('span', { class: 'pic', 'aria-hidden': 'true' }, sc.pic), h('strong', {}, sc.title),
          h('span', { class: 'star' }, seen[sc.id] ? '⭐ చదివారు' : '')));
      })));
  }
  function sayReal(w, slow) {
    // Capitals can be read out letter by letter, and long numbers as lakhs.
    var text = w.text === 'OTP' ? w.text : w.text.toLowerCase();
    Voice.english(text.replace(/\d{5,}/, function (d) { return d.split('').join(' '); }), slow);
  }
  function scene(sc) {
    session++;
    Voice.stop();
    var at = -1, slips = 0, solved = false; // at -1: she is still looking around
    var bar = h('div', { class: 'top' }), askBox = h('div', {}), info = h('div', { class: 'info' });
    var buttons = [];
    var thing = h('section', { class: 'thing ' + sc.id }, sc.rows.map(function (row) {
      return h('div', { class: 'line ' + row.look }, row.sides.map(function (side) {
        return h('span', { class: 'side' }, side.map(function (bit) {
          if (!bit.word) return bit.plain;
          var b = h('button', { class: 'printed', lang: 'en', onclick: function () { tap(b, sc.words[bit.word]); } }, bit.word);
          buttons.push(b);
          return b;
        }));
      }));
    }));
    function setTop() {
      bar.textContent = '';
      var done = Math.max(at, 0), total = sc.asks.length;
      bar.appendChild(h('button', { class: 'mini', 'aria-label': 'వెనక్కి', onclick: leave }, '⬅️'));
      bar.appendChild(h('div', { class: 'track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': done },
        h('i', { style: 'width:' + Math.round(done / total * 100) + '%' })));
      askBox.textContent = '';
      askBox.appendChild(ask(at < 0 ? 'పదాలు నొక్కి చూడండి' : sc.asks[at].ask));
    }
    function tell(w, extra) {
      info.textContent = '';
      var small = w.text.toLowerCase();
      info.appendChild(h('p', { class: 'answer' }, h('b', { lang: 'en' }, w.text === small || w.text === 'OTP' ? w.text : w.text + ' ' + small)));
      info.appendChild(h('p', { class: 'sound' }, w.sound));
      info.appendChild(h('p', { class: 'meaning' }, w.meaning));
      if (extra) info.appendChild(extra);
      sayReal(w);
    }
    function mark(cls, test) { buttons.forEach(function (b) { b.classList.toggle(cls, test(b)); }); }
    function tap(b, w) {
      if (at < 0) { mark('on', function (x) { return x === b; }); tell(w, startButton()); return; }
      if (solved) { tell(w, nextButton()); return; }
      var answer = sc.asks[at].answer;
      if (w.text === answer) {
        solved = true;
        mark('glow', function () { return false; });
        mark('right', function (x) { return x === b; });
        if (!slips && Engine.addWord(state, today())) announce('ఈరోజు రంగు నిండింది!'); else announce('భలే!');
        save();
        tell(w, nextButton());
        info.insertBefore(h('p', { class: 'yay' }, pick(PRAISE)), info.firstChild);
        return;
      }
      slips++;
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      tell(w); // a wrong tap still teaches that word
      announce('ఇది ' + w.meaning + '. ఇంకోసారి చూడండి.');
      if (slips >= 3) mark('glow', function (x) { return x.textContent === answer; });
    }
    function startButton() { return h('button', { class: 'big', onclick: step }, 'ఇప్పుడు వెతుకుదాం'); }
    function nextButton() { return h('button', { class: 'big', onclick: step }, 'తర్వాత'); }
    function step() {
      if (at + 1 >= sc.asks.length) return finish();
      at++; slips = 0; solved = false;
      ['on', 'right', 'glow'].forEach(function (c) { mark(c, function () { return false; }); });
      info.textContent = '';
      setTop();
      window.scrollTo(0, 0);
    }
    function finish() {
      state.real = state.real || {};
      state.real[sc.id] = 1;
      save();
      var next = scenes[(scenes.indexOf(sc) + 1) % scenes.length];
      announce('మీరు చదివేశారు!');
      show(h('header', { class: 'yard' }, h('div', { class: 'pic', 'aria-hidden': 'true' }, sc.pic), h('h1', {}, 'మీరే చదివేశారు!'), muggu(state.parts)),
        h('p', { class: 'help' }, sc.tip),
        h('div', { class: 'go' },
          h('button', { class: 'big', onclick: function () { scene(next); } }, 'తర్వాతిది'),
          h('button', { class: 'big second', onclick: leave }, 'అన్నీ చూడండి')));
    }
    setTop();
    info.appendChild(startButton());
    show(bar, askBox, thing, info);
  }

  // Voices can load a moment after the page does.
  function voiceReady() { document.body.classList.toggle('voice', Voice.hasEnglish()); }
  Voice.onChange(voiceReady);
  voiceReady();

  if (!isOpen(state.level)) state.level = state.open;
  home();
  if ('serviceWorker' in navigator && /^http/.test(location.protocol)) navigator.serviceWorker.register('sw.js');
})();
