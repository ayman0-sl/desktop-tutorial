'use strict';
/* Screens: home, placement test, flashcards, shadowing, DET hub, mock test, stories, stats, settings. */
(function () {
  const App = (window.App = window.App || {});
  const D = window.APPDATA;
  const U = App.U;
  const esc = U.esc;
  const S = (App.Screens = {});
  const view = () => document.getElementById('view');

  /* setTimeout that is cancelled automatically when the user leaves the screen. */
  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    App.onCleanup(() => clearTimeout(id));
    return id;
  }

  /* Blank a word (and its inflected forms: applied, identifies…) inside an example sentence. */
  function blankWord(exampleEsc, w) {
    const stem = w.length > 4 ? w.replace(/(e|y)$/, '') : w;
    const re = new RegExp('\\b' + stem + '\\w*', 'i');
    return re.test(exampleEsc) ? exampleEsc.replace(re, '<span class="blank">_____</span>') : null;
  }

  function goalFor(k) {
    return { shadow: 10, det: 4, story: 1 }[k];
  }

  /* ================= HOME ================= */
  S.home = function () {
    const st = App.state;
    const t = App.today();
    const est = App.Score.estimate();
    const due = App.SRS.due().length;
    const newLeft = Math.max(0, st.settings.newPerDay - App.SRS.introducedToday());
    const li = App.levelInfo();
    const streak = App.streak();
    const tip = D.TIPS[new Date().getDate() % D.TIPS.length];
    const minPct = U.clamp(t.min / st.settings.goalMin, 0, 1);

    const plan = [
      { icon: '🔁', en: 'Review cards', fr: 'Réviser les cartes', done: due === 0 && t.reviews > 0, info: due ? due + ' due' : (t.reviews ? '✓ ' + t.reviews + ' reviewed' : 'nothing due'), href: '#/cards' },
      { icon: '🆕', en: 'Learn new words', fr: 'Apprendre des mots', done: newLeft === 0, info: (st.settings.newPerDay - newLeft) + ' / ' + st.settings.newPerDay, href: '#/cards' },
      { icon: '🎙️', en: 'Shadowing', fr: 'Répéter à voix haute', done: t.shadow >= goalFor('shadow'), info: Math.min(t.shadow, 10) + ' / 10 sentences', href: '#/speak' },
      { icon: '🎯', en: 'DET practice', fr: 'Exercices DET', done: t.det >= goalFor('det'), info: Math.min(t.det, 4) + ' / 4 tasks', href: '#/det' },
      { icon: '📖', en: 'Read a story', fr: 'Lire une histoire', done: t.story >= 1, info: Math.min(t.story, 1) + ' / 1', href: '#/stories' }
    ];
    const doneCount = plan.filter((p) => p.done).length;

    view().innerHTML =
      (!st.placement ? '<div class="card hero">' +
        '<div class="hero-emoji">🚀</div><h2>' + U.tr('Welcome to DET Booster!', 'Bienvenue !') + '</h2>' +
        '<p>' + U.tr('Start with a 5-minute level test. The app will then adapt everything to your level.', "Commence par un test de niveau de 5 minutes. L'app s'adaptera ensuite à ton niveau.") + '</p>' +
        '<a class="btn primary big" href="#/placement">🧭 ' + U.tr('Start the level test', 'Commencer le test') + '</a></div>' : '') +

      '<div class="grid-3">' +
      '<div class="card stat-card score-card"><div class="stat-label">' + U.tr('Estimated DET score', 'Score DET estimé') + '</div>' +
      '<div class="big-num">' + (est ? est.score : '—') + '</div><div class="small">' + (est ? 'CEFR ' + est.cefr + ' · /160' : U.tr('Take the level test', 'Fais le test')) + '</div></div>' +
      '<div class="card stat-card"><div class="stat-label">' + U.tr('Streak', 'Série') + '</div><div class="big-num">🔥 ' + streak + '</div><div class="small">' + (streak === 1 ? 'day' : 'days') + '</div></div>' +
      '<div class="card stat-card"><div class="stat-label">' + U.tr('Level', 'Niveau') + ' ' + li.lvl + '</div><div class="big-num">⭐ ' + st.xp + '</div>' +
      '<div class="bar"><i style="width:' + U.pct(li.progress) + '"></i></div><div class="small">' + (li.next - st.xp) + ' XP to next level</div></div>' +
      '</div>' +

      '<div class="card"><div class="row between"><h3>' + U.tr("Today's plan", 'Programme du jour') + ' (' + doneCount + '/5)</h3>' +
      '<div class="ring" style="--p:' + Math.round(minPct * 100) + '"><span>' + Math.floor(Number(t.min) || 0) + '<small>/' + Number(st.settings.goalMin) + ' min</small></span></div></div>' +
      '<div class="plan">' + plan.map((p) => '<a class="plan-item' + (p.done ? ' done' : '') + '" href="' + p.href + '">' +
        '<span class="plan-icon">' + (p.done ? '✅' : p.icon) + '</span><span class="grow">' + U.tr(p.en, p.fr) + '</span><span class="small muted">' + esc(p.info) + '</span><span class="chev">›</span></a>').join('') +
      '</div></div>' +

      '<div class="card tip"><b>💡 ' + U.tr('Learning tip', 'Conseil') + '</b><p>' + U.tr(esc(tip.en), esc(tip.fr)) + '</p></div>' +

      '<div class="grid-2">' +
      '<a class="card action-card" href="#/mock"><span class="action-emoji">🏁</span><b>' + U.tr('Mini mock test', 'Mini test blanc') + '</b><span class="small muted">~35 min</span></a>' +
      '<a class="card action-card" href="#/stats"><span class="action-emoji">📊</span><b>' + U.tr('My progress', 'Ma progression') + '</b><span class="small muted">' + App.SRS.stats().learned + ' words</span></a>' +
      '</div>' +
      (App.installPrompt ? '<button class="btn wide" data-install>📲 ' + U.tr('Install the app', "Installer l'app") + '</button>' : '');

    const ib = view().querySelector('[data-install]');
    if (ib) ib.addEventListener('click', App.install);
  };

  /* ================= PLACEMENT TEST (adaptive) ================= */
  S.placement = function () {
    const TOTAL = 15;
    let lv = 2; // start at B1
    let qn = 0;
    const log = [];
    const usedWords = new Set();

    function wordAt(level) {
      const pool = D.VOCAB.filter((v) => v.l === level && !usedWords.has(v.w));
      const w = U.pick(pool.length ? pool : D.VOCAB.filter((v) => v.l === level));
      usedWords.add(w.w);
      return w;
    }
    function distractors(target, n) {
      const parts = (fr) => fr.toLowerCase().split(/\s*\/\s*/);
      const tp = parts(target.fr);
      return U.sample(D.VOCAB.filter((v) => v.w !== target.w && Math.abs(v.l - target.l) <= 1 &&
        !parts(v.fr).some((f) => tp.indexOf(f) >= 0)), n);
    }
    function makeQ() {
      const type = ['meaning', 'gap', 'real', 'listen'][qn % 4];
      const w = wordAt(lv);
      if (type === 'meaning') {
        const opts = U.shuffle([w].concat(distractors(w, 3)));
        return { type, prompt: U.tr('What does <b>' + esc(w.w) + '</b> mean?', 'Que signifie ce mot ?'), opts: opts.map((o) => o.fr), answer: opts.indexOf(w), w };
      }
      if (type === 'gap') {
        const re = new RegExp('\\b' + (w.w.length > 4 ? w.w.replace(/(e|y)$/, '') : w.w) + '\\w*', 'i');
        const sentence = re.test(w.ex) ? w.ex.replace(re, '_____') : '_____ — ' + w.fr;
        const opts = U.shuffle([w].concat(distractors(w, 3)));
        return { type, prompt: U.tr('Complete the sentence:', 'Complète la phrase :') + '<p class="big-sentence">' + esc(sentence) + '</p>', opts: opts.map((o) => o.w), answer: opts.indexOf(w), w };
      }
      if (type === 'real') {
        const isReal = Math.random() < 0.5;
        const shown = isReal ? w.w : U.pick(D.FAKE);
        return { type, prompt: U.tr('Is this a real English word?', 'Est-ce un vrai mot anglais ?') + '<p class="big-sentence center">' + esc(shown) + '</p>', opts: ['✅ Yes, real', '❌ No, fake'], answer: isReal ? 0 : 1, w };
      }
      const opts = U.shuffle([w].concat(distractors(w, 3)));
      return { type, prompt: U.tr('Listen and choose the word you hear.', 'Écoute et choisis le mot entendu.') + '<div class="row center"><button class="btn big" data-play>🔊 Play</button></div>', opts: opts.map((o) => o.w), answer: opts.indexOf(w), w, audio: w.w };
    }

    function render() {
      if (qn >= TOTAL) return finish();
      const q = makeQ();
      view().innerHTML = '<div class="card">' +
        '<div class="row between"><h2>🧭 ' + U.tr('Level test', 'Test de niveau') + '</h2><span class="pill">' + (qn + 1) + ' / ' + TOTAL + '</span></div>' +
        '<div class="bar"><i style="width:' + U.pct(qn / TOTAL) + '"></i></div>' +
        '<div class="q-prompt">' + q.prompt + '</div>' +
        '<div class="opts">' + q.opts.map((o, i) => '<button class="btn opt-btn" data-o="' + i + '">' + esc(o) + '</button>').join('') + '</div>' +
        '<p class="small muted center">' + U.tr("Don't guess randomly — it makes the result less accurate.", 'Ne réponds pas au hasard.') + '</p></div>';
      const pb = view().querySelector('[data-play]');
      if (pb) { pb.addEventListener('click', () => App.Speech.speak(q.audio, { rate: 0.9 })); later(() => App.Speech.speak(q.audio, { rate: 0.9, silent: true }), 300); }
      let answered = false;
      view().querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const ok = +b.getAttribute('data-o') === q.answer;
        b.classList.add(ok ? 'opt-ok' : 'opt-bad');
        if (!ok) view().querySelector('[data-o="' + q.answer + '"]').classList.add('opt-ok');
        log.push({ l: lv, ok, type: q.type });
        // Adaptive staircase: up after a correct answer, down after a mistake.
        lv = U.clamp(lv + (ok ? 1 : -1), 0, 4);
        qn++;
        later(render, ok ? 450 : 1100);
      }));
    }

    function finish() {
      // Ability = mean implied ability of the last 10 answers (after the staircase has converged).
      const tail = log.slice(-10);
      const ability = tail.reduce((s, r) => s + App.Score.implied(r.l, r.ok ? 1 : 0), 0) / tail.length;
      const score = App.Score.toScore(ability);
      App.state.placement = { ability, score, cefr: App.Score.cefr(score), date: Date.now() };
      App.Score.record(['reading', 'listening'], U.clamp(Math.round(ability), 0, 4), log.filter((r) => r.ok).length / log.length, 'placement');
      App.addXP(30);
      App.save(true);
      view().innerHTML = '<div class="card hero"><div class="hero-emoji">🎉</div><h2>' + U.tr('Your starting level', 'Ton niveau de départ') + '</h2>' +
        '<div class="big-num">' + score + '</div><p class="pill">CEFR ' + App.state.placement.cefr + '</p>' +
        '<p>' + U.tr('Estimated DET score based on vocabulary and listening. It becomes more precise as you practice writing and speaking.', 'Score DET estimé sur le vocabulaire et l’écoute. Il deviendra plus précis avec la pratique écrite et orale.') + '</p>' +
        '<a class="btn primary big" href="#/home">' + U.tr("See today's plan", 'Voir mon programme') + ' ➜</a></div>';
    }
    render();
  };

  /* ================= FLASHCARDS (spaced repetition + active recall) ================= */
  S.cards = function () {
    const st = App.state;
    const dueWords = App.SRS.due().slice(0, 100).map((v) => ({ v, kind: 'review' }));
    const newLeft = Math.max(0, st.settings.newPerDay - App.SRS.introducedToday());
    const fresh = App.SRS.fresh(newLeft).map((v) => ({ v, kind: 'new' }));
    // Interleave: a new card after every 3 reviews.
    const queue = [];
    let ni = 0;
    dueWords.forEach((c, i) => { queue.push(c); if (i % 3 === 2 && ni < fresh.length) queue.push(fresh[ni++]); });
    while (ni < fresh.length) queue.push(fresh[ni++]);
    let done = 0;
    const startTotal = queue.length;

    if (!queue.length) {
      const s = App.SRS.stats();
      view().innerHTML = '<div class="card hero"><div class="hero-emoji">🏆</div><h2>' + U.tr('All done for today!', 'Tout est fait pour aujourd’hui !') + '</h2>' +
        '<p>' + U.tr('Come back tomorrow: spaced repetition works best with daily reviews.', 'Reviens demain : la répétition espacée marche mieux chaque jour.') + '</p>' +
        '<p class="small muted">' + s.learned + ' words learned · ' + s.mature + ' mastered</p>' +
        '<div class="row center wrap"><button class="btn" data-more>➕ ' + U.tr('Learn 5 more words', 'Apprendre 5 mots de plus') + '</button><a class="btn" href="#/words">📚 ' + U.tr('Word list', 'Liste des mots') + '</a></div></div>';
      view().querySelector('[data-more]').addEventListener('click', () => {
        const extra = App.SRS.fresh(5);
        if (!extra.length) { App.toast('You have seen all the words! 🎉'); return; }
        extra.forEach((v) => App.SRS.introduce(v.w));
        S.cards();
      });
      return;
    }

    function next() {
      if (!queue.length) return S.cards();
      const item = queue.shift();
      const v = item.v;
      const card = st.cards[v.w];
      const header = '<div class="row between"><span class="pill">' + U.tr(item.kind === 'new' ? '🆕 New word' : '🔁 Review', item.kind === 'new' ? 'Nouveau mot' : 'Révision') + '</span>' +
        '<span class="small muted">' + done + ' / ' + startTotal + ' · ' + App.LEVELS[v.l] + '</span></div>' +
        '<div class="bar"><i style="width:' + U.pct(startTotal ? done / startTotal : 0) + '"></i></div>';

      if (item.kind === 'new' && !card) {
        // Presentation of a new word with image, audio, translation and example.
        view().innerHTML = '<div class="card flash">' + header +
          '<div class="flash-emoji">' + v.e + '</div><div class="flash-word">' + esc(v.w) + ' <button class="icon-btn" data-say>🔊</button></div>' +
          '<div class="flash-fr">' + esc(v.fr) + '</div>' +
          '<p class="example">“' + esc(v.ex) + '” <button class="icon-btn" data-ex>🔊</button></p>' +
          '<p class="small muted center">' + U.tr('Say the word and the sentence out loud.', 'Répète le mot et la phrase à voix haute.') + '</p>' +
          '<button class="btn primary big wide" data-got>' + U.tr('Got it!', "J'ai compris !") + ' ➜</button></div>';
        App.Speech.speak(v.w, { silent: true });
        view().querySelector('[data-say]').addEventListener('click', () => App.Speech.speak(v.w));
        view().querySelector('[data-ex]').addEventListener('click', () => App.Speech.speak(v.ex));
        view().querySelector('[data-got]').addEventListener('click', () => {
          App.SRS.introduce(v.w);
          App.addXP(3, 'newWords');
          // Test it again a few cards later (retrieval practice within the session).
          queue.splice(Math.min(3, queue.length), 0, { v, kind: 'review' });
          next();
        });
        return;
      }

      const c = st.cards[v.w] || { reps: 0 };
      const recallMode = c.reps >= 2; // after 2 successful reviews: type the word (harder = better memory)
      if (recallMode) {
        const blanked = blankWord(esc(v.ex), v.w) || '<span class="muted">(' + U.tr('type the word that matches the picture and translation', 'tape le mot qui correspond') + ')</span>';
        view().innerHTML = '<div class="card flash">' + header +
          '<div class="flash-emoji">' + v.e + '</div><div class="flash-fr">' + esc(v.fr) + '</div>' +
          '<p class="example">' + blanked + '</p>' +
          '<input class="answer-line center" type="text" placeholder="Type the English word…" autocomplete="off" autocapitalize="off" spellcheck="false">' +
          '<div class="row center"><button class="btn primary" data-check>' + U.tr('Check', 'Vérifier') + '</button><button class="btn" data-idk>' + U.tr("I don't know", 'Je ne sais pas') + '</button></div><div data-res></div></div>';
        const input = view().querySelector('input');
        const t0 = Date.now();
        setTimeout(() => input.focus({ preventScroll: true }), 50);
        let checked = false;
        const check = (giveUp) => {
          if (checked) return;
          checked = true;
          const ans = input.value.trim().toLowerCase();
          const ok = !giveUp && ans === v.w.toLowerCase();
          const close = !giveUp && !ok && ans.length > 2 && levenshtein(ans, v.w.toLowerCase()) <= 1;
          const q = ok ? (Date.now() - t0 < 6000 ? 5 : 4) : close ? 3 : 1;
          input.readOnly = true;
          input.classList.add(ok ? 'in-ok' : close ? 'in-mid' : 'in-bad');
          App.SRS.rate(v.w, q);
          App.addXP(ok ? 10 : close ? 6 : 2, 'reviews');
          App.Speech.speak(v.w, { silent: true });
          if (q < 3) queue.splice(Math.min(4, queue.length), 0, { v, kind: 'review' });
          else done++;
          view().querySelector('[data-res]').innerHTML = '<p class="center ' + (ok ? 'good-text' : 'bad-text') + '">' +
            (ok ? '✅ Correct!' : close ? '🟡 Almost: <b>' + esc(v.w) + '</b>' : '❌ ' + esc(v.w)) + '</p>' +
            '<p class="example center">“' + esc(v.ex) + '”</p><button class="btn primary wide" data-next>' + U.tr('Next', 'Suivant') + ' ➜</button>';
          view().querySelector('[data-next]').addEventListener('click', next);
          view().querySelector('[data-next]').focus({ preventScroll: true });
        };
        view().querySelector('[data-check]').addEventListener('click', () => check(false));
        view().querySelector('[data-idk]').addEventListener('click', () => check(true));
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); check(false); } });
        return;
      }

      // Recognition mode: see the word, recall the meaning, then reveal and self-rate.
      view().innerHTML = '<div class="card flash">' + header +
        '<div class="flash-word">' + esc(v.w) + ' <button class="icon-btn" data-say>🔊</button></div>' +
        '<p class="small muted center">' + U.tr('Think of the meaning, then reveal.', 'Pense à la traduction, puis révèle.') + '</p>' +
        '<div data-back hidden><div class="flash-emoji">' + v.e + '</div><div class="flash-fr">' + esc(v.fr) + '</div><p class="example">“' + esc(v.ex) + '”</p></div>' +
        '<button class="btn primary big wide" data-reveal>' + U.tr('Show answer', 'Voir la réponse') + '</button>' +
        '<div class="rate-row" data-rate hidden>' +
        [[1, '😵 Again', 'Encore'], [3, '😓 Hard', 'Difficile'], [4, '🙂 Good', 'Bien'], [5, '😎 Easy', 'Facile']].map(([q, en, fr]) =>
          '<button class="btn rate rate-' + q + '" data-q="' + q + '">' + U.tr(en, fr) + '<small>' + App.SRS.preview(v.w, q) + '</small></button>').join('') +
        '</div></div>';
      App.Speech.speak(v.w, { silent: true });
      view().querySelector('[data-say]').addEventListener('click', () => App.Speech.speak(v.w));
      view().querySelector('[data-reveal]').addEventListener('click', (e) => {
        e.target.hidden = true;
        view().querySelector('[data-back]').hidden = false;
        view().querySelector('[data-rate]').hidden = false;
      });
      view().querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
        const q = +b.getAttribute('data-q');
        App.SRS.rate(v.w, q);
        App.addXP(q >= 3 ? 8 : 2, 'reviews');
        if (q < 3) queue.splice(Math.min(4, queue.length), 0, { v, kind: 'review' });
        else done++;
        next();
      }));
    }
    next();
  };

  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    const d = [];
    for (let i = 0; i <= m; i++) { d.push([i]); }
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return d[m][n];
  }

  /* Word list */
  S.words = function () {
    const st = App.state;
    view().innerHTML = '<div class="card"><h2>📚 ' + U.tr('Word list', 'Liste des mots') + ' (' + D.VOCAB.length + ')</h2>' +
      '<input class="answer-line" type="search" placeholder="Search / Rechercher…" data-search>' +
      '<div class="word-list" data-list></div></div>';
    const list = view().querySelector('[data-list]');
    const draw = (f) => {
      f = (f || '').toLowerCase();
      list.innerHTML = D.VOCAB.filter((v) => !f || v.w.indexOf(f) >= 0 || v.fr.toLowerCase().indexOf(f) >= 0).map((v) => {
        const c = st.cards[v.w];
        const status = !c ? '⚪' : c.interval >= 21 ? '🟢' : c.reps >= 1 ? '🟡' : '🟠';
        return '<button class="word-row" data-w="' + esc(v.w) + '"><span>' + v.e + '</span><b>' + esc(v.w) + '</b><span class="muted grow">' + esc(v.fr) + '</span><span class="pill">' + App.LEVELS[v.l] + '</span><span>' + status + '</span></button>';
      }).join('');
    };
    draw('');
    view().querySelector('[data-search]').addEventListener('input', (e) => draw(e.target.value));
    list.addEventListener('click', (e) => {
      const b = e.target.closest('[data-w]');
      if (b) App.Speech.speak(b.getAttribute('data-w'));
    });
  };

  /* ================= SHADOWING ================= */
  S.speak = function () {
    let lv = App.contentLevel();
    let hideText = false;
    let s = null;
    let ctl = null;
    App.onCleanup(() => { if (ctl) ctl.abort(); });

    function render() {
      s = App.pickLevel('shadow', D.SENTENCES, lv);
      view().innerHTML = '<div class="card"><div class="row between wrap"><h2>🎙️ ' + U.tr('Shadowing', 'Répétition (shadowing)') + '</h2>' +
        '<div class="seg">' + App.LEVELS.map((L, i) => '<button class="' + (i === lv ? 'on' : '') + '" data-lv="' + i + '">' + L + '</button>').join('') + '</div></div>' +
        '<p class="small muted">' + U.tr('1) Listen  2) Repeat immediately, copying the rhythm and intonation  3) Check your pronunciation.', '1) Écoute 2) Répète tout de suite en copiant le rythme 3) Vérifie ta prononciation.') + '</p>' +
        '<div class="shadow-box"><p class="big-sentence' + (hideText ? ' blurred' : '') + '" data-sent>' + esc(s.t) + '</p><p class="fr center">' + esc(s.fr) + '</p></div>' +
        '<div class="row center wrap">' +
        '<button class="btn primary" data-play>▶️ ' + U.tr('Listen', 'Écouter') + '</button>' +
        '<button class="btn" data-slow>🐢 ' + U.tr('Slow', 'Lent') + '</button>' +
        '<button class="btn primary mic" data-mic>🎙️ ' + U.tr('Repeat', 'Répéter') + '</button></div>' +
        '<div class="transcript" data-tr hidden></div><div data-alt></div><div data-res></div>' +
        '<div class="row between wrap"><label class="toggle"><input type="checkbox" data-hide' + (hideText ? ' checked' : '') + '> ' + U.tr('Blind mode (hide text)', 'Mode aveugle (cacher le texte)') + '</label>' +
        '<button class="btn" data-next>' + U.tr('Next sentence', 'Phrase suivante') + ' ➜</button></div>' +
        '<p class="small muted">' + U.tr('Today', "Aujourd'hui") + ': ' + App.today().shadow + ' / 10</p></div>';

      const $ = (q) => view().querySelector(q);
      $('[data-play]').addEventListener('click', () => App.Speech.speak(s.t));
      $('[data-slow]').addEventListener('click', () => App.Speech.speak(s.t, { rate: 0.7 }));
      $('[data-next]').addEventListener('click', () => { if (ctl) ctl.abort(); ctl = null; render(); });
      $('[data-hide]').addEventListener('change', (e) => { hideText = e.target.checked; $('[data-sent]').classList.toggle('blurred', hideText); });
      view().querySelectorAll('[data-lv]').forEach((b) => b.addEventListener('click', () => { lv = +b.getAttribute('data-lv'); if (ctl) ctl.abort(); ctl = null; render(); }));
      later(() => App.Speech.speak(s.t, { silent: true }), 250);

      const mic = $('[data-mic]');
      if (!App.Speech.hasSR) {
        mic.hidden = true;
        const alt = $('[data-alt]');
        const p = document.createElement('p');
        p.className = 'small muted center';
        p.innerHTML = U.tr('Record yourself and compare with the model. (Automatic checking needs Chrome or Edge.)', 'Enregistre-toi et compare avec le modèle. (La vérification automatique nécessite Chrome ou Edge.)');
        alt.appendChild(p);
        const rw = document.createElement('div');
        alt.appendChild(rw);
        recorder(rw);
        const sb = document.createElement('div');
        sb.className = 'row center';
        sb.innerHTML = '<button class="btn" data-selfdone>✅ ' + U.tr('I repeated it', "Je l'ai répétée") + '</button>';
        alt.appendChild(sb);
        sb.querySelector('[data-selfdone]').addEventListener('click', (e) => {
          e.target.disabled = true;
          App.addXP(4, 'shadow');
          App.Score.record(['speaking', 'listening'], s.l, 0.6, 'shadow:self');
        });
        return;
      }
      mic.addEventListener('click', () => {
        if (ctl) { ctl.stop(); return; }
        const trEl = $('[data-tr]');
        trEl.hidden = false;
        trEl.textContent = '…';
        mic.innerHTML = '⏹ ' + U.tr('Stop', 'Arrêter');
        mic.classList.add('rec-on');
        let text = '';
        ctl = App.Speech.listen({
          continuous: false,
          onInterim: (t) => { text = t; trEl.textContent = t; },
          onEnd: (t) => {
            ctl = null;
            if (!view().contains(mic)) return;
            mic.innerHTML = '🎙️ ' + U.tr('Try again', 'Réessayer');
            mic.classList.remove('rec-on');
            text = t || text;
            const r = U.align(s.t, text, false);
            $('[data-sent]').classList.remove('blurred');
            $('[data-sent]').innerHTML = r.tokens.map((x) => '<span class="' + (x.ok ? 'w-ok' : 'w-bad') + '">' + esc(x.w) + '</span>').join(' ');
            trEl.textContent = '🎙️ ' + (text || '(nothing recognised — rien reconnu)');
            const cls = r.acc >= 0.85 ? 'good' : r.acc >= 0.6 ? 'mid' : 'bad';
            $('[data-res]').innerHTML = '<div class="row center"><div class="result-pill ' + cls + '">' + (r.acc >= 0.85 ? '🌟 Excellent' : r.acc >= 0.6 ? '👍 Good' : '💪 Try again') + ' · ' + U.pct(r.acc) + '</div></div>' +
              (r.acc < 1 ? '<p class="small muted center">' + U.tr('Red words were not recognised. Listen again and focus on them.', 'Les mots en rouge n’ont pas été reconnus. Réécoute-les.') + '</p>' : '');
            if (text) {
              App.addXP(Math.round(3 + r.acc * 5), 'shadow');
              App.Score.record(['speaking', 'listening'], s.l, r.acc, 'shadow');
            }
          }
        });
        if (!ctl) { mic.innerHTML = '🎙️ ' + U.tr('Repeat', 'Répéter'); mic.classList.remove('rec-on'); }
      });
    }
    render();
  };

  function recorder(container) {
    if (!App.Speech.hasRecorder) return;
    container.innerHTML = '<div class="row center"><button class="btn" data-rec>⏺ ' + U.tr('Record', 'Enregistrer') + '</button></div><audio controls hidden></audio>';
    const btn = container.querySelector('[data-rec]');
    const audio = container.querySelector('audio');
    let rec = null, pending = false, cancelled = false;
    App.onCleanup(() => { cancelled = true; if (rec) rec.stop(); rec = null; });
    btn.addEventListener('click', async () => {
      if (pending) return;
      if (rec) {
        const r = rec; rec = null;
        const url = await r.stop();
        if (cancelled) return;
        btn.innerHTML = '⏺ ' + U.tr('Record', 'Enregistrer');
        btn.classList.remove('rec-on');
        if (url) { audio.src = url; audio.hidden = false; }
        return;
      }
      pending = true;
      try {
        const r = await App.Speech.record();
        if (cancelled || !btn.isConnected) { r.stop(); return; }
        rec = r;
        btn.innerHTML = '⏹ Stop';
        btn.classList.add('rec-on');
      } catch (e) { App.toast('🎙️ Microphone not available — micro indisponible.', 'warn'); }
      finally { pending = false; }
    });
  }

  /* ================= DET HUB & SINGLE TASK ================= */
  S.det = function () {
    const lv = App.contentLevel();
    view().innerHTML = '<div class="card"><h2>🎯 ' + U.tr('Duolingo English Test practice', 'Entraînement au DET') + '</h2>' +
      '<p class="small muted">' + U.tr('Real DET task formats with timers. Your level: ', 'Formats réels du DET avec chronomètre. Ton niveau : ') + '<b>' + App.LEVELS[lv] + '</b></p>' +
      '<a class="btn primary big wide" href="#/mock">🏁 ' + U.tr('Mini mock test (adaptive, ~35 min)', 'Mini test blanc (adaptatif, ~35 min)') + '</a>' +
      '<p class="small muted">' + U.tr('The real DET lasts about 1 hour and also has Interactive Listening and other formats. Formats here are close to the real ones.', 'Le vrai DET dure environ 1 heure et contient aussi d’autres formats (écoute interactive…). Les formats ici sont proches des vrais.') + '</p></div>' +
      '<div class="task-grid">' + App.TASK_ORDER.map((id) => {
        const t = App.Tasks[id];
        return '<a class="card task-tile" href="#/det/' + id + '"><span class="task-icon">' + t.icon + '</span><b>' + U.tr(t.name, t.fr) + '</b>' +
          '<span class="small muted">' + U.tr(t.desc, t.descFr) + '</span><span class="pill">⏱ ' + t.time + '</span></a>';
      }).join('') + '</div>';
  };

  S.task = function (id) {
    const t = App.Tasks[id];
    if (!t) { location.hash = '#/det'; return; }
    const holder = document.createElement('div');
    view().innerHTML = '';
    view().appendChild(holder);
    t.run(holder, {
      level: App.contentLevel(),
      mock: false,
      next() {
        view().innerHTML = '<div class="card hero"><div class="hero-emoji">' + t.icon + '</div><h2>' + U.tr('Well done!', 'Bravo !') + '</h2>' +
          '<div class="row center wrap"><button class="btn primary" data-again>🔁 ' + U.tr('Another one', 'Encore un') + '</button><a class="btn" href="#/det">🎯 ' + U.tr('All tasks', 'Tous les exercices') + '</a></div></div>';
        view().querySelector('[data-again]').addEventListener('click', () => { App.runCleanups(); S.task(id); });
      }
    });
  };

  /* ================= MOCK TEST (adaptive) ================= */
  S.mock = function () {
    const seq = ['rs', 'fib', 'lt', 'ra', 'rs', 'lt', 'wp', 'sp', 'ir', 'ra', 'rw', 'rsp', 'ws', 'ssp'];
    let lv = App.contentLevel();
    let i = 0;
    const results = [];

    view().innerHTML = '<div class="card hero"><div class="hero-emoji">🏁</div><h2>' + U.tr('Mini mock test', 'Mini test blanc') + '</h2>' +
      '<p>' + U.tr(seq.length + ' tasks · about 35 minutes · adaptive difficulty. (The real DET lasts about 1 hour.)', seq.length + ' exercices · environ 35 minutes · difficulté adaptative. (Le vrai DET dure environ 1 heure.)') + '</p>' +
      '<ul class="left small"><li>' + U.tr('Find a quiet place and use headphones.', 'Trouve un endroit calme, utilise des écouteurs.') + '</li><li>' +
      U.tr('Allow the microphone when asked.', 'Autorise le micro quand demandé.') + '</li><li>' + U.tr('Do not leave the page during the test.', 'Ne quitte pas la page pendant le test.') + '</li></ul>' +
      '<button class="btn primary big" data-start>' + U.tr('Start', 'Commencer') + ' ➜</button></div>';
    view().querySelector('[data-start]').addEventListener('click', intro);

    function intro() {
      if (i >= seq.length) return end();
      const t = App.Tasks[seq[i]];
      view().innerHTML = '<div class="card hero"><div class="row between"><span class="pill">' + (i + 1) + ' / ' + seq.length + '</span><span class="pill">' + App.LEVELS[lv] + '</span></div>' +
        '<div class="bar"><i style="width:' + U.pct(i / seq.length) + '"></i></div>' +
        '<div class="hero-emoji">' + t.icon + '</div><h2>' + U.tr(t.name, t.fr) + '</h2><p>' + U.tr(t.desc, t.descFr) + '</p><p class="pill">⏱ ' + t.time + '</p>' +
        '<button class="btn primary big" data-go>' + U.tr('Begin', 'Commencer') + ' ➜</button></div>';
      view().querySelector('[data-go]').addEventListener('click', () => {
        App.runCleanups();
        const holder = document.createElement('div');
        view().innerHTML = '';
        view().appendChild(holder);
        t.run(holder, {
          level: lv,
          mock: true,
          next(res) {
            App.runCleanups();
            results.push(res);
            if (res.acc >= 0.8) lv = Math.min(4, lv + 1);
            else if (res.acc < 0.45) lv = Math.max(0, lv - 1);
            i++;
            window.scrollTo(0, 0);
            intro();
          }
        });
      });
    }

    function end() {
      const ab = (skills) => {
        const rs = results.filter((r) => !skills || r.skills.some((s) => skills.indexOf(s) >= 0));
        if (!rs.length) return null;
        return rs.reduce((s, r) => s + App.Score.implied(r.level, r.acc), 0) / rs.length;
      };
      const overall = App.Score.toScore(ab());
      const subs = {};
      Object.keys(App.Score.SUBS).forEach((k) => {
        const a = ab(App.Score.SUBS[k].skills);
        subs[k] = a == null ? null : App.Score.toScore(a);
      });
      App.state.mocks.push({ date: Date.now(), score: overall, subs });
      App.addXP(50);
      App.save(true);
      view().innerHTML = '<div class="card hero"><div class="hero-emoji">🏆</div><h2>' + U.tr('Mock test result', 'Résultat du test blanc') + '</h2>' +
        '<div class="big-num">' + overall + '</div><p class="pill">CEFR ' + App.Score.cefr(overall) + ' · /160</p>' +
        '<div class="subs">' + Object.keys(subs).map((k) => '<div class="sub"><span>' + U.tr(App.Score.SUBS[k].en, App.Score.SUBS[k].fr) + '</span><b>' + (subs[k] == null ? '—' : subs[k]) + '</b>' +
          '<div class="bar"><i style="width:' + U.pct(((subs[k] || 10) - 10) / 150) + '"></i></div></div>').join('') + '</div>' +
        '<p class="small muted">' + U.tr('This is an estimate to track your progress, not an official score.', 'Ceci est une estimation pour suivre tes progrès, pas un score officiel.') + '</p>' +
        '<a class="btn primary" href="#/stats">📊 ' + U.tr('See my progress', 'Voir ma progression') + '</a></div>';
    }
  };

  /* ================= STORIES (comprehensible input) ================= */
  S.stories = function () {
    view().innerHTML = '<div class="card"><h2>📖 ' + U.tr('Stories', 'Histoires') + '</h2><p class="small muted">' +
      U.tr('Read and listen. Tap any word to see its translation.', 'Lis et écoute. Touche un mot pour voir sa traduction.') + '</p></div>' +
      '<div class="story-grid">' + D.STORIES.map((s) => {
        const r = App.state.stories[s.id];
        return '<a class="card story-tile" href="#/story/' + s.id + '"><span class="story-emoji">' + s.e + '</span><b>' + U.tr(esc(s.title), esc(s.fr)) + '</b>' +
          '<span class="row between"><span class="pill">' + App.LEVELS[s.l] + '</span><span>' + (r != null ? '✅ ' + U.pct(r) : '') + '</span></span></a>';
      }).join('') + '</div>';
  };

  S.story = function (id) {
    const s = D.STORIES.find((x) => x.id === id);
    if (!s) { location.hash = '#/stories'; return; }
    const sentences = s.text.match(/[^.!?]+[.!?]+["”’]?\s*/g) || [s.text];
    let reading = false;
    App.onCleanup(() => { reading = false; App.Speech.stop(); });

    view().innerHTML = '<div class="card story"><a class="small" href="#/stories">‹ ' + U.tr('All stories', 'Toutes les histoires') + '</a>' +
      '<div class="story-hero">' + s.e + '</div><h2>' + U.tr(esc(s.title), esc(s.fr)) + ' <span class="pill">' + App.LEVELS[s.l] + '</span></h2>' +
      '<div class="row wrap"><button class="btn primary" data-read>▶️ ' + U.tr('Read aloud', 'Lire à voix haute') + '</button><button class="btn" data-slow>🐢 ' + U.tr('Slow', 'Lent') + '</button></div>' +
      '<div class="story-text">' + sentences.map((sen, i) => '<span class="sen" data-s="' + i + '">' +
        sen.split(/(\s+)/).map((tok) => /[A-Za-z]/.test(tok) ? '<span class="w">' + esc(tok) + '</span>' : esc(tok)).join('') + '</span>').join('') + '</div>' +
      '<h3>' + U.tr('Questions', 'Questions') + '</h3>' +
      s.qs.map((q, i) => '<div class="mcq" data-q="' + i + '"><p><b>' + (i + 1) + '. ' + esc(q.q) + '</b></p>' +
        q.o.map((o, j) => '<label class="opt"><input type="radio" name="sq' + i + '" value="' + j + '"> <span>' + esc(o) + '</span></label>').join('') + '</div>').join('') +
      '<div class="row end"><button class="btn primary" data-submit>' + U.tr('Check answers', 'Vérifier') + '</button></div><div data-res></div></div>';

    const root = view();
    const readFrom = (start, rate) => {
      reading = true;
      const step = (k) => {
        root.querySelectorAll('.sen').forEach((x) => x.classList.remove('reading'));
        if (!reading || k >= sentences.length || !root.isConnected) { reading = false; return; }
        const el = root.querySelector('[data-s="' + k + '"]');
        if (el) el.classList.add('reading');
        App.Speech.speak(sentences[k].trim(), { rate, onend: () => { if (reading) step(k + 1); } });
      };
      step(start);
    };
    root.querySelector('[data-read]').addEventListener('click', () => { if (reading) { reading = false; App.Speech.stop(); } else readFrom(0, 1); });
    root.querySelector('[data-slow]').addEventListener('click', () => { reading = false; App.Speech.stop(); setTimeout(() => readFrom(0, 0.75), 50); });
    root.querySelector('.story-text').addEventListener('click', (e) => {
      const w = e.target.closest('.w');
      if (!w) return;
      reading = false;
      const raw = w.textContent;
      const clean = raw.toLowerCase().replace(/[’']s$/, '').replace(/[^a-z'-]/g, '');
      App.wordPopup(clean, s.gloss);
    });
    let done = false;
    root.querySelector('[data-submit]').addEventListener('click', () => {
      if (done) return;
      const unanswered = s.qs.some((q, i) => !root.querySelector('[data-q="' + i + '"] input:checked'));
      if (unanswered) { App.toast('Answer all the questions — réponds à toutes les questions.', 'warn'); return; }
      done = true;
      let ok = 0;
      s.qs.forEach((q, i) => {
        const box = root.querySelector('[data-q="' + i + '"]');
        const chosen = box.querySelector('input:checked');
        box.querySelectorAll('input').forEach((x) => { x.disabled = true; });
        box.querySelectorAll('.opt')[q.a].classList.add('opt-ok');
        if (+chosen.value === q.a) ok++; else chosen.parentNode.classList.add('opt-bad');
      });
      const acc = ok / s.qs.length;
      const first = App.state.stories[s.id] == null;
      App.state.stories[s.id] = Math.max(acc, App.state.stories[s.id] || 0);
      App.Score.record(['reading', 'listening'], s.l, acc, 'story');
      App.addXP(first ? 25 : 10, 'story');
      root.querySelector('[data-submit]').hidden = true;
      root.querySelector('[data-res]').innerHTML = '<div class="row center"><div class="result-pill ' + (acc >= 0.8 ? 'good' : acc >= 0.5 ? 'mid' : 'bad') + '">' + ok + ' / ' + s.qs.length + '</div>' +
        '<a class="btn" href="#/stories">' + U.tr('More stories', "Plus d'histoires") + ' ➜</a></div>';
    });
  };

  /* Bottom-sheet translation popup for a word. */
  App.wordPopup = function (word, gloss) {
    const D2 = D.DICT;
    const stems = [word, word.replace(/ies$/, 'y'), word.replace(/es$/, ''), word.replace(/s$/, ''), word.replace(/ed$/, ''), word.replace(/ed$/, 'e'),
      word.replace(/d$/, ''), word.replace(/ing$/, ''), word.replace(/ing$/, 'e'), word.replace(/ly$/, ''), word.replace(/(.)\1ed$/, '$1'), word.replace(/(.)\1ing$/, '$1')];
    let entry = null, fr = gloss && gloss[word];
    for (const st of stems) { if (st && D2[st]) { entry = D2[st]; break; } }
    if (!fr && entry) fr = entry.fr;
    const inCards = entry && App.state.cards[entry.w];
    App.modal('<div class="popup-word">' + (entry ? entry.e + ' ' : '') + '<b>' + esc(word) + '</b> <button class="icon-btn" data-say>🔊</button></div>' +
      '<p class="popup-fr">' + (fr ? '🇫🇷 ' + esc(fr) : '<span class="muted">' + U.tr('No translation available.', 'Pas de traduction disponible.') + '</span>') + '</p>' +
      (entry ? '<p class="example">“' + esc(entry.ex) + '”</p>' : '') +
      (entry && !inCards ? '<button class="btn primary wide" data-add>➕ ' + U.tr('Add to my cards', 'Ajouter à mes cartes') + '</button>' : '') +
      (entry && inCards ? '<p class="small muted center">✅ ' + U.tr('Already in your cards', 'Déjà dans tes cartes') + '</p>' : ''),
    (box) => {
      box.querySelector('[data-say]').addEventListener('click', () => App.Speech.speak(word));
      const add = box.querySelector('[data-add]');
      if (add) add.addEventListener('click', () => { App.SRS.introduce(entry.w); App.toast('➕ “' + entry.w + '” added — ajouté !', 'good'); App.closeModal(); });
    });
    App.Speech.speak(word, { silent: true });
  };

  /* ================= STATS ================= */
  S.stats = function () {
    const st = App.state;
    const est = App.Score.estimate();
    const srs = App.SRS.stats();
    const li = App.levelInfo();
    const days = [];
    for (let k = 13; k >= 0; k--) {
      const t = U.addDays(Date.now(), -k);
      const d = st.days[U.dateKey(t)];
      days.push({ label: new Date(t).toLocaleDateString(undefined, { weekday: 'narrow' }), min: d ? d.min : 0, xp: d ? d.xp : 0 });
    }
    const maxMin = Math.max(st.settings.goalMin, ...days.map((d) => d.min));
    const totalMin = Object.values(st.days).reduce((s, d) => s + (d.min || 0), 0);

    view().innerHTML = '<div class="card hero"><div class="stat-label">' + U.tr('Estimated DET score', 'Score DET estimé') + '</div>' +
      '<div class="big-num">' + (est ? est.score : '—') + '</div>' +
      (est ? '<p class="pill">CEFR ' + est.cefr + ' · ' + est.n + ' results</p>' : '<a class="btn primary" href="#/placement">🧭 ' + U.tr('Take the level test', 'Faire le test') + '</a>') +
      '<div class="subs">' + Object.keys(App.Score.SUBS).map((k) => {
        const e = App.Score.estimate(App.Score.SUBS[k].skills);
        return '<div class="sub"><span>' + U.tr(App.Score.SUBS[k].en, App.Score.SUBS[k].fr) + '</span><b>' + (e ? e.score : '—') + '</b>' +
          '<div class="bar"><i style="width:' + U.pct(e ? (e.score - 10) / 150 : 0) + '"></i></div></div>';
      }).join('') + '</div>' +
      '<p class="small muted">' + U.tr('Estimate only — not an official Duolingo score. Practice writing & speaking for a precise estimate.', 'Estimation uniquement, pas un score officiel.') + '</p></div>' +

      '<div class="grid-3">' +
      '<div class="card stat-card"><div class="stat-label">🔥 ' + U.tr('Streak', 'Série') + '</div><div class="big-num">' + App.streak() + '</div></div>' +
      '<div class="card stat-card"><div class="stat-label">⭐ ' + U.tr('Level', 'Niveau') + '</div><div class="big-num">' + li.lvl + '</div><div class="small">' + st.xp + ' XP</div></div>' +
      '<div class="card stat-card"><div class="stat-label">⏱ ' + U.tr('Total time', 'Temps total') + '</div><div class="big-num">' + Math.round(totalMin / 60 * 10) / 10 + 'h</div></div>' +
      '</div>' +

      '<div class="card"><h3>📅 ' + U.tr('Last 14 days (minutes)', '14 derniers jours (minutes)') + '</h3><div class="chart">' +
      days.map((d) => '<div class="col" title="' + Math.round(d.min) + ' min"><div class="colbar' + (d.min >= st.settings.goalMin ? ' full' : '') + '" style="height:' + Math.round((d.min / maxMin) * 100) + '%"></div><span>' + esc(d.label) + '</span></div>').join('') +
      '</div></div>' +

      '<div class="card"><h3>🃏 ' + U.tr('Vocabulary', 'Vocabulaire') + '</h3><div class="stat-row">' +
      '<div class="mini-stat"><b>' + srs.learned + '</b><span>learned</span></div><div class="mini-stat"><b>' + srs.mature + '</b><span>mastered (21d+)</span></div>' +
      '<div class="mini-stat"><b>' + srs.due + '</b><span>due now</span></div><div class="mini-stat"><b>' + (D.VOCAB.length - srs.seen) + '</b><span>to discover</span></div></div></div>' +

      '<div class="card"><h3>🏁 ' + U.tr('Mock tests', 'Tests blancs') + '</h3>' +
      (st.mocks.length ? '<div class="mock-list">' + st.mocks.slice(-10).reverse().map((m) => '<div class="row between"><span>' + esc(new Date(m.date).toLocaleDateString()) + '</span><b>' + Number(m.score) + '</b></div>').join('') + '</div>'
        : '<p class="muted">' + U.tr('No mock test yet.', 'Pas encore de test blanc.') + '</p>') +
      '<a class="btn" href="#/mock">🏁 ' + U.tr('Take a mock test', 'Faire un test blanc') + '</a></div>';
  };

  /* ================= SETTINGS ================= */
  S.settings = function () {
    const st = App.state;
    const s = st.settings;
    const voiceOptions = () => {
      const vs = App.Speech.voices;
      if (!vs.length) return '<option value="">Default</option>';
      return '<option value="">Auto (American)</option>' + vs.map((v) => '<option value="' + esc(v.voiceURI) + '"' + (v.voiceURI === s.voiceURI ? ' selected' : '') + '>' + esc(v.name + ' (' + v.lang + ')') + '</option>').join('');
    };
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

    view().innerHTML = '<div class="card"><h2>⚙️ ' + U.tr('Settings', 'Réglages') + '</h2>' +
      '<label class="setting"><span>' + U.tr('Show French translations', 'Afficher les traductions') + '</span><input type="checkbox" data-k="showFR"' + (s.showFR ? ' checked' : '') + '></label>' +
      '<label class="setting"><span>' + U.tr('Voice', 'Voix') + '</span><select data-k="voiceURI">' + voiceOptions() + '</select></label>' +
      '<label class="setting"><span>' + U.tr('Speech speed', 'Vitesse') + ' <b data-rate-v>' + Number(s.rate) + '</b></span><input type="range" min="0.6" max="1.3" step="0.05" value="' + Number(s.rate) + '" data-k="rate"></label>' +
      '<div class="row"><button class="btn" data-test-voice>🔊 ' + U.tr('Test voice', 'Tester la voix') + '</button></div>' +
      '<label class="setting"><span>' + U.tr('New words per day', 'Nouveaux mots par jour') + '</span><input type="number" min="0" max="50" value="' + Number(s.newPerDay) + '" data-k="newPerDay"></label>' +
      '<label class="setting"><span>' + U.tr('Daily goal (minutes)', 'Objectif quotidien (minutes)') + '</span><input type="number" min="10" max="240" step="5" value="' + Number(s.goalMin) + '" data-k="goalMin"></label>' +
      '</div>' +

      '<div class="card"><h3>🔔 ' + U.tr('Reminders', 'Rappels') + '</h3>' +
      '<label class="setting"><span>' + U.tr('Reminder time', 'Heure du rappel') + '</span><input type="time" value="' + esc(s.reminder) + '" data-k="reminder"></label>' +
      '<div class="row wrap"><button class="btn" data-notif>🔔 ' + U.tr(s.notif ? 'Notifications enabled ✓' : 'Enable notifications', 'Activer les notifications') + '</button>' +
      '<button class="btn" data-ics>📅 ' + U.tr('Add daily reminder to my calendar', 'Ajouter un rappel quotidien au calendrier') + '</button></div>' +
      '<p class="small muted">' + U.tr('Notifications work while the app is open. The calendar reminder works even when the app is closed (recommended on phones).', "Les notifications marchent quand l'app est ouverte. Le rappel calendrier marche même app fermée (recommandé sur téléphone).") + '</p></div>' +

      '<div class="card"><h3>📲 ' + U.tr('Install on phone / PC', 'Installer sur téléphone / PC') + '</h3>' +
      (App.installPrompt ? '<button class="btn primary" data-install>📲 ' + U.tr('Install the app', "Installer l'app") + '</button>' : '') +
      '<p class="small">' + (isIOS ? U.tr('iPhone: tap Share ⬆️ then “Add to Home Screen”.', 'iPhone : touche Partager ⬆️ puis « Sur l’écran d’accueil ».')
        : U.tr('Android/PC (Chrome or Edge): menu ⋮ → “Install app” or “Add to Home screen”.', 'Android/PC : menu ⋮ → « Installer l’application ».')) + '</p></div>' +

      '<div class="card"><h3>💾 ' + U.tr('My data', 'Mes données') + '</h3>' +
      '<p class="small muted">' + U.tr('Your progress is saved on this device. Export it to move it to another device (phone ⇄ PC).', 'Ta progression est enregistrée sur cet appareil. Exporte-la pour la transférer (téléphone ⇄ PC).') + '</p>' +
      '<div class="row wrap"><button class="btn" data-export>⬇️ ' + U.tr('Export progress', 'Exporter') + '</button>' +
      '<button class="btn" data-import-btn>⬆️ ' + U.tr('Import progress', 'Importer') + '</button><input type="file" accept="application/json,.json" data-import hidden>' +
      '<a class="btn" href="#/placement">🧭 ' + U.tr('Redo level test', 'Refaire le test de niveau') + '</a>' +
      '<button class="btn danger" data-reset>🗑️ ' + U.tr('Reset everything', 'Tout réinitialiser') + '</button></div></div>' +

      '<div class="card small muted"><b>DET Booster</b> · ' + U.tr('Offline-first learning app. Not affiliated with Duolingo, IELTS or ETS.', 'App indépendante, non affiliée à Duolingo, IELTS ou ETS.') + '</div>';

    const root = view();
    App.onVoices = () => { const sel = root.querySelector('[data-k="voiceURI"]'); if (sel && root.isConnected) sel.innerHTML = voiceOptions(); };
    App.onCleanup(() => { App.onVoices = null; });

    root.querySelectorAll('[data-k]').forEach((inp) => {
      const k = inp.getAttribute('data-k');
      inp.addEventListener(inp.type === 'range' ? 'input' : 'change', () => {
        let val;
        if (inp.type === 'checkbox') val = inp.checked;
        else if (inp.type === 'range') val = parseFloat(inp.value);
        else if (inp.type === 'number') {
          const n = parseInt(inp.value, 10);
          const min = +inp.min, max = +inp.max;
          val = U.clamp(isNaN(n) ? (k === 'goalMin' ? 60 : 10) : n, min, max);
          inp.value = val;
        } else val = inp.value;
        if (k === 'reminder' && !/^\d{2}:\d{2}$/.test(val)) return;
        s[k] = val;
        if (k === 'reminder') st.lastNotified = '';
        if (k === 'rate') root.querySelector('[data-rate-v]').textContent = val;
        if (k === 'showFR') document.body.classList.toggle('no-fr', !val);
        App.save();
      });
    });
    root.querySelector('[data-test-voice]').addEventListener('click', () => App.Speech.speak('Hello! This is your English voice. Let us practice together.'));
    root.querySelector('[data-notif]').addEventListener('click', async () => { await App.Reminders.enable(); if (root.isConnected) { App.runCleanups(); S.settings(); } });
    root.querySelector('[data-ics]').addEventListener('click', () => App.Reminders.ics());
    const ib = root.querySelector('[data-install]');
    if (ib) ib.addEventListener('click', App.install);
    root.querySelector('[data-export]').addEventListener('click', () => {
      U.download('det-booster-progress-' + U.dateKey() + '.json', JSON.stringify(App.state), 'application/json');
    });
    root.querySelector('[data-import-btn]').addEventListener('click', () => root.querySelector('[data-import]').click());
    root.querySelector('[data-import]').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (!data || data.v !== 1 || typeof data.cards !== 'object') throw new Error('bad file');
          const clean = App.sanitizeState(data);
          // Dry run on the cleaned state before replacing anything.
          const prev = App.state;
          App.state = clean;
          try { App.Score.estimate(); App.SRS.stats(); App.streak(); } finally { App.state = prev; }
          if (!confirm('Replace your current progress with this file? — Remplacer ta progression actuelle ?')) return;
          App.state = clean;
          App.save(true);
          App.applySettings();
          App.toast('✅ Progress imported — progression importée !', 'good');
          location.hash = '#/home';
        } catch (err) { App.toast('❌ Invalid file — fichier invalide.', 'warn'); }
      };
      reader.readAsText(f);
      e.target.value = '';
    });
    root.querySelector('[data-reset]').addEventListener('click', () => {
      if (!confirm('Delete ALL your progress? This cannot be undone. — Supprimer TOUTE ta progression ?')) return;
      localStorage.removeItem('detbooster.v1');
      App.load();
      App.save(true);
      App.applySettings();
      location.hash = '#/home';
      App.toast('Progress reset — progression réinitialisée.');
    });
  };
})();
