'use strict';
/* Duolingo English Test style practice tasks. Each task: run(el, ctx) with ctx = { level, mock, next(result) }. */
(function () {
  const App = (window.App = window.App || {});
  const D = window.APPDATA;
  const U = App.U;
  const esc = U.esc;

  /* ---------------- helpers ---------------- */
  const recent = {};
  function pickLevel(key, items, lv) {
    let best = Infinity;
    items.forEach((x) => { best = Math.min(best, Math.abs(x.l - lv)); });
    const cands = items.filter((x) => Math.abs(x.l - lv) === best);
    const seen = recent[key] || (recent[key] = []);
    const pool = cands.filter((x) => seen.indexOf(items.indexOf(x)) < 0);
    const chosen = U.pick(pool.length ? pool : cands);
    seen.push(items.indexOf(chosen));
    if (seen.length > Math.max(1, cands.length - 1)) seen.shift();
    return chosen;
  }
  App.pickLevel = pickLevel;

  function timer(el, sec, onEnd) {
    let left = sec, stopped = false;
    const draw = () => { el.textContent = '⏱ ' + U.fmtTime(left); el.classList.toggle('low', left <= 10); };
    draw();
    const id = setInterval(() => {
      if (stopped) return;
      left--;
      draw();
      if (left <= 0) { stopped = true; clearInterval(id); if (onEnd) onEnd(); }
    }, 1000);
    App.onCleanup(() => clearInterval(id));
    return { stop() { stopped = true; clearInterval(id); }, elapsed() { return sec - left; }, left() { return left; } };
  }
  App.timer = timer;

  function frame(meta, instructionHTML, bodyHTML) {
    return '<div class="task card">' +
      '<div class="task-head"><span class="task-icon">' + meta.icon + '</span><div class="grow"><h2>' + U.tr(meta.name, meta.fr) + '</h2>' +
      '<p class="muted small">' + instructionHTML + '</p></div><div class="timer" data-timer></div></div>' +
      '<div class="task-body">' + bodyHTML + '</div></div>';
  }

  function feedbackBlock(an, model, extraHTML) {
    const issues = an.issues.length
      ? '<ul class="issues">' + an.issues.map(([en, fr]) => '<li>' + U.tr(esc(en), esc(fr)) + '</li>').join('') + '</ul>'
      : '<p class="good-text">' + U.tr('✅ No common mistakes detected. Great job!', 'Aucune erreur courante détectée.') + '</p>';
    return '<div class="feedback">' +
      '<div class="stat-row">' +
      '<div class="mini-stat"><b>' + an.wc + '</b><span>words</span></div>' +
      (an.wpm != null ? '<div class="mini-stat"><b>' + an.wpm + '</b><span>words/min</span></div>' : '') +
      '<div class="mini-stat"><b>' + an.conns.length + '</b><span>connectors</span></div>' +
      '<div class="mini-stat"><b>' + an.advanced.length + '</b><span>advanced words</span></div>' +
      '</div>' +
      (an.conns.length ? '<p class="small">🔗 ' + an.conns.map(esc).join(', ') + '</p>' : '') +
      (an.advanced.length ? '<p class="small">💎 ' + an.advanced.map(esc).join(', ') + '</p>' : '') +
      '<h4>' + U.tr('Tips to improve', 'Conseils pour progresser') + '</h4>' + issues +
      (extraHTML || '') +
      (model ? '<h4>' + U.tr('Model answer', 'Réponse modèle') + ' <button class="icon-btn" data-say-model title="Listen">🔊</button></h4><p class="model">' + esc(model) + '</p>' : '') +
      '</div>';
  }

  function bindModel(el, model) {
    const b = el.querySelector('[data-say-model]');
    if (b) b.addEventListener('click', () => App.Speech.speak(model));
  }

  function finish(el, ctx, meta, acc, src) {
    acc = U.clamp(acc, 0, 1);
    App.Score.record(meta.skills, ctx.level, acc, meta.id + (src || ''));
    App.addXP(Math.round(5 + acc * 15), 'det');
    const cls = acc >= 0.8 ? 'good' : acc >= 0.5 ? 'mid' : 'bad';
    const foot = document.createElement('div');
    foot.className = 'task-foot';
    foot.innerHTML = '<div class="result-pill ' + cls + '">' + (acc >= 0.8 ? '🌟' : acc >= 0.5 ? '👍' : '💪') + ' ' + U.pct(acc) + '</div>' +
      '<button class="btn primary" data-next>' + (ctx.mock ? 'Next task ➜' : 'Continue ➜') + '</button>';
    el.appendChild(foot);
    foot.querySelector('[data-next]').addEventListener('click', () => ctx.next({ task: meta.id, skills: meta.skills, level: ctx.level, acc }));
    try { foot.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { /* old browsers */ }
  }

  /* Self evaluation when speech recognition is not available (e.g. Firefox, some iPhones). */
  function selfEval(container, onPick) {
    container.innerHTML = '<p class="small muted">' + U.tr('Speech recognition is not available in this browser. Evaluate yourself honestly:', "La reconnaissance vocale n'est pas disponible ici. Évalue-toi honnêtement :") + '</p>' +
      '<div class="row wrap">' +
      '<button class="btn" data-se="0.85">😀 Good</button><button class="btn" data-se="0.6">😐 OK</button><button class="btn" data-se="0.3">😣 Difficult</button></div>';
    container.querySelectorAll('[data-se]').forEach((b) => b.addEventListener('click', () => {
      container.querySelectorAll('[data-se]').forEach((x) => { x.disabled = true; });
      onPick(parseFloat(b.getAttribute('data-se')));
    }));
  }

  /* Record & playback widget (works without speech recognition). */
  function recorderWidget(container) {
    if (!App.Speech.hasRecorder) return;
    const wrap = document.createElement('div');
    wrap.className = 'recorder';
    wrap.innerHTML = '<button class="btn small-btn" data-rec>⏺ ' + U.tr('Record my voice', 'Enregistrer ma voix') + '</button><audio controls hidden></audio>';
    container.appendChild(wrap);
    const btn = wrap.querySelector('[data-rec]');
    const audio = wrap.querySelector('audio');
    let rec = null, pending = false, cancelled = false;
    App.onCleanup(() => { cancelled = true; if (rec) rec.stop(); rec = null; });
    btn.addEventListener('click', async () => {
      if (pending) return;
      if (rec) {
        const r = rec; rec = null;
        const url = await r.stop();
        if (cancelled) return;
        btn.innerHTML = '⏺ ' + U.tr('Record again', 'Réenregistrer');
        btn.classList.remove('rec-on');
        if (url) { audio.src = url; audio.hidden = false; }
        return;
      }
      pending = true;
      try {
        const r = await App.Speech.record();
        if (cancelled || !btn.isConnected) { r.stop(); return; }
        rec = r;
        btn.innerHTML = '⏹ ' + U.tr('Stop', 'Arrêter');
        btn.classList.add('rec-on');
      } catch (e) {
        App.toast('🎙️ Microphone not available — micro indisponible.', 'warn');
      } finally { pending = false; }
    });
  }

  /* Speaking engine shared by "Speak about the photo" and "Read then speak". */
  function speakingTask(el, ctx, meta, topHTML, model, target, prep, maxSec) {
    prep = prep || 20;
    maxSec = maxSec || 90;
    const minTxt = maxSec >= 180 ? '1 to 3 minutes' : '30 to 90 seconds';
    const minFr = maxSec >= 180 ? '1 à 3 minutes' : '30 à 90 secondes';
    el.innerHTML = frame(meta, U.tr('Prepare for ' + prep + ' seconds, then speak for ' + minTxt + '.', 'Prépare-toi ' + prep + ' secondes, puis parle ' + minFr + '.'),
      topHTML +
      '<div class="speak-zone"><p class="phase" data-phase>' + U.tr('⏳ Preparation time', 'Temps de préparation') + '</p>' +
      '<button class="btn primary big" data-go>🎙️ ' + U.tr('Start speaking', 'Commencer à parler') + '</button>' +
      '<div class="transcript" data-tr hidden></div><div data-alt></div></div><div data-fb></div>');
    const tEl = el.querySelector('[data-timer]');
    const go = el.querySelector('[data-go]');
    const trEl = el.querySelector('[data-tr]');
    const phase = el.querySelector('[data-phase]');
    let tm = timer(tEl, prep, start);
    let ctl = null, started = false, done = false, startAt = 0, text = '';

    App.onCleanup(() => { if (ctl) ctl.abort(); });

    function start() {
      if (started) return;
      started = true;
      tm.stop();
      phase.innerHTML = U.tr('🔴 Speak now! Keep talking for the full time.', 'Parle maintenant ! Continue jusqu’à la fin.');
      startAt = Date.now();
      if (!App.Speech.hasSR) {
        go.hidden = true;
        tm = timer(tEl, maxSec, () => {});
        recorderWidget(el.querySelector('[data-alt]'));
        const se = document.createElement('div');
        el.querySelector('[data-alt]').appendChild(se);
        selfEval(se, (acc) => { tm.stop(); end(acc, null); });
        return;
      }
      go.innerHTML = '⏹ ' + U.tr('I have finished', "J'ai terminé");
      trEl.hidden = false;
      trEl.textContent = '…';
      ctl = App.Speech.listen({
        continuous: true,
        onInterim: (t) => { text = t; trEl.textContent = t || '…'; },
        onEnd: (t) => { text = t || text; if (started && !done) analyse(); }
      });
      if (!ctl) {
        // Recognition could not start: fall back to recording + self evaluation.
        go.hidden = true;
        trEl.hidden = true;
        tm = timer(tEl, maxSec, () => {});
        recorderWidget(el.querySelector('[data-alt]'));
        const se = document.createElement('div');
        el.querySelector('[data-alt]').appendChild(se);
        selfEval(se, (acc) => { tm.stop(); end(acc, null); });
        return;
      }
      tm = timer(tEl, maxSec, stopSpeaking);
    }
    function stopSpeaking() {
      if (done) return;
      tm.stop();
      go.disabled = true;
      if (ctl) {
        ctl.stop();
        // Safety net: some browsers never fire the end event after stop().
        const safety = setTimeout(() => { if (!done && el.isConnected) analyse(); }, 3000);
        App.onCleanup(() => clearTimeout(safety));
      } else analyse();
    }
    function analyse() {
      if (done || !el.isConnected) return;
      const secs = Math.max(1, (Date.now() - startAt) / 1000);
      const an = App.Analyze.speaking(text, secs, target);
      trEl.textContent = text || '(nothing recognised — rien reconnu)';
      end(an.score, an);
    }
    function end(acc, an) {
      if (done || !el.isConnected) return;
      done = true;
      go.hidden = true;
      phase.innerHTML = U.tr('✅ Finished', 'Terminé');
      const fb = el.querySelector('[data-fb]');
      if (an) fb.innerHTML = feedbackBlock(an, model);
      else fb.innerHTML = '<div class="feedback"><h4>' + U.tr('Model answer', 'Réponse modèle') + ' <button class="icon-btn" data-say-model>🔊</button></h4><p class="model">' + esc(model) + '</p></div>';
      bindModel(fb, model);
      finish(el, ctx, meta, acc, an ? '' : ':self');
    }
    go.addEventListener('click', () => { if (!started) start(); else stopSpeaking(); });
  }

  function writingTask(el, ctx, meta, topHTML, seconds, target, model) {
    el.innerHTML = frame(meta, U.tr('Write your answer before the time runs out. Minimum ' + target + ' words.', 'Écris ta réponse avant la fin du temps. Minimum ' + target + ' mots.'),
      topHTML +
      '<textarea class="answer" rows="7" placeholder="Type your answer in English…" autocapitalize="sentences" spellcheck="false"></textarea>' +
      '<div class="row between"><span class="small muted" data-wc>0 words</span><button class="btn primary" data-submit>' + U.tr('Submit', 'Valider') + '</button></div><div data-fb></div>');
    const ta = el.querySelector('textarea');
    const wcEl = el.querySelector('[data-wc]');
    let done = false;
    ta.addEventListener('input', () => {
      const n = (ta.value.match(/[A-Za-z][A-Za-z']*/g) || []).length;
      wcEl.textContent = n + ' words' + (n >= target ? ' ✅' : '');
    });
    const tm = timer(el.querySelector('[data-timer]'), seconds, submit);
    el.querySelector('[data-submit]').addEventListener('click', submit);
    setTimeout(() => ta.focus({ preventScroll: true }), 50);
    function submit() {
      if (done) return;
      done = true;
      tm.stop();
      ta.readOnly = true;
      el.querySelector('[data-submit]').hidden = true;
      const an = App.Analyze.writing(ta.value, target);
      const fb = el.querySelector('[data-fb]');
      fb.innerHTML = feedbackBlock(an, model);
      bindModel(fb, model);
      finish(el, ctx, meta, an.score);
    }
  }

  /* ---------------- task definitions ---------------- */
  const T = (App.Tasks = {});

  T.rs = {
    id: 'rs', icon: '🔤', name: 'Read and Select', fr: 'Lire et sélectionner', time: '1 min', skills: ['reading'],
    desc: 'Select the real English words.', descFr: 'Sélectionne les vrais mots anglais.',
    run(el, ctx) {
      const lv = ctx.level;
      const pool = D.VOCAB.filter((v) => Math.abs(v.l - lv) <= 1).map((v) => v.w);
      const real = U.sample(pool, 9);
      const fake = U.sample(D.FAKE, 6);
      const items = U.shuffle(real.map((w) => ({ w, real: true })).concat(fake.map((w) => ({ w, real: false }))));
      el.innerHTML = frame(T.rs, U.tr('Tap only the <b>real</b> English words.', 'Touche seulement les <b>vrais</b> mots anglais.'),
        '<div class="word-grid">' + items.map((it, i) => '<button class="word-chip" data-i="' + i + '">' + esc(it.w) + '</button>').join('') + '</div>' +
        '<div class="row end"><button class="btn primary" data-submit>' + U.tr('Submit', 'Valider') + '</button></div>');
      const sel = new Set();
      let done = false;
      el.querySelectorAll('.word-chip').forEach((b) => b.addEventListener('click', () => {
        if (done) return;
        const i = +b.getAttribute('data-i');
        if (sel.has(i)) sel.delete(i); else sel.add(i);
        b.classList.toggle('selected');
      }));
      const tm = timer(el.querySelector('[data-timer]'), 60, submit);
      el.querySelector('[data-submit]').addEventListener('click', submit);
      function submit() {
        if (done) return;
        done = true;
        tm.stop();
        el.querySelector('[data-submit]').hidden = true;
        let hits = 0, fa = 0;
        items.forEach((it, i) => {
          const b = el.querySelector('[data-i="' + i + '"]');
          const s = sel.has(i);
          if (it.real && s) { hits++; b.classList.add('ok'); }
          else if (it.real && !s) b.classList.add('missed');
          else if (!it.real && s) { fa++; b.classList.add('bad'); }
          else b.classList.add('fake');
          b.disabled = true;
        });
        const legend = document.createElement('p');
        legend.className = 'small muted';
        legend.innerHTML = '🟩 correct · 🟧 missed real word (mot oublié) · 🟥 fake word selected (faux mot choisi) · ⬜ fake word';
        el.querySelector('.task-body').appendChild(legend);
        finish(el, ctx, T.rs, (hits - fa) / real.length);
      }
    }
  };

  T.fib = {
    id: 'fib', icon: '🧩', name: 'Read and Complete', fr: 'Lire et compléter', time: '3 min', skills: ['reading'],
    desc: 'Complete the missing letters in the text.', descFr: 'Complète les lettres manquantes du texte.',
    run(el, ctx) {
      const item = pickLevel('fib', D.CTEXTS, ctx.level);
      const toks = item.text.split(' ');
      let firstEnd = toks.findIndex((t) => /[.!?]$/.test(t));
      if (firstEnd < 0) firstEnd = 0;
      const gaps = [];
      let toggle = false;
      const html = toks.map((tok, idx) => {
        if (idx <= firstEnd || gaps.length >= 12) return esc(tok);
        const m = tok.match(/^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/);
        if (!m || m[2].length < 2) return esc(tok);
        toggle = !toggle;
        if (!toggle) return esc(tok);
        const keep = Math.floor(m[2].length / 2);
        const missing = m[2].slice(keep);
        const k = gaps.length;
        gaps.push(missing);
        return esc(m[1]) + '<span class="gap">' + esc(m[2].slice(0, keep)) +
          '<input data-g="' + k + '" maxlength="' + missing.length + '" style="width:' + (missing.length + 1.2) + 'ch" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="missing letters">' +
          '</span>' + esc(m[3]);
      }).join(' ');
      el.innerHTML = frame(T.fib, U.tr('Type the missing letters to complete the text.', 'Tape les lettres manquantes pour compléter le texte.'),
        '<p class="ctest">' + html + '</p><div class="row end"><button class="btn primary" data-submit>' + U.tr('Submit', 'Valider') + '</button></div>');
      const inputs = Array.from(el.querySelectorAll('input[data-g]'));
      inputs.forEach((inp, i) => inp.addEventListener('input', () => {
        if (inp.value.length >= +inp.maxLength && inputs[i + 1]) inputs[i + 1].focus();
      }));
      let done = false;
      const tm = timer(el.querySelector('[data-timer]'), 180, submit);
      el.querySelector('[data-submit]').addEventListener('click', submit);
      function submit() {
        if (done) return;
        done = true;
        tm.stop();
        el.querySelector('[data-submit]').hidden = true;
        let ok = 0;
        inputs.forEach((inp) => {
          const g = gaps[+inp.getAttribute('data-g')];
          inp.readOnly = true;
          if (inp.value.trim().toLowerCase() === g.toLowerCase()) { ok++; inp.classList.add('in-ok'); }
          else {
            inp.classList.add('in-bad');
            const s = document.createElement('sup');
            s.className = 'fix';
            s.textContent = g;
            inp.parentNode.appendChild(s);
          }
        });
        finish(el, ctx, T.fib, gaps.length ? ok / gaps.length : 0);
      }
    }
  };

  T.lt = {
    id: 'lt', icon: '🎧', name: 'Listen and Type', fr: 'Écouter et écrire', time: '1 min', skills: ['listening', 'writing'],
    desc: 'Type the sentence you hear.', descFr: 'Écris la phrase que tu entends.',
    run(el, ctx) {
      const s = pickLevel('lt', D.SENTENCES, ctx.level);
      let plays = 3;
      el.innerHTML = frame(T.lt, U.tr('Listen and type exactly what you hear. You can play it 3 times.', 'Écoute et écris exactement ce que tu entends. 3 écoutes maximum.'),
        '<div class="row center"><button class="btn primary big" data-play>▶️ Play (<span data-left>3</span>)</button><button class="btn" data-slow>🐢 Slow<span class="fr">practice only / entraînement</span></button></div>' +
        '<input class="answer-line" type="text" placeholder="Type what you hear…" autocomplete="off" autocapitalize="sentences" spellcheck="false">' +
        '<div class="row end"><button class="btn primary" data-submit>' + U.tr('Submit', 'Valider') + '</button></div><div data-fb></div>');
      const left = el.querySelector('[data-left]');
      const play = (rate) => {
        if (plays <= 0) { App.toast('No more plays — plus d’écoute disponible.', 'warn'); return; }
        plays--;
        left.textContent = plays;
        App.Speech.speak(s.t, { rate });
        if (plays === 0) { el.querySelector('[data-play]').disabled = true; el.querySelector('[data-slow]').disabled = true; }
      };
      el.querySelector('[data-play]').addEventListener('click', () => play(1));
      el.querySelector('[data-slow]').addEventListener('click', () => play(0.7));
      const input = el.querySelector('input');
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
      let done = false;
      const tm = timer(el.querySelector('[data-timer]'), 60, submit);
      el.querySelector('[data-submit]').addEventListener('click', submit);
      function submit() {
        if (done) return;
        done = true;
        tm.stop();
        input.readOnly = true;
        el.querySelector('[data-submit]').hidden = true;
        const r = U.align(s.t, input.value, true);
        el.querySelector('[data-fb]').innerHTML = '<div class="feedback"><h4>' + U.tr('Correct sentence', 'Phrase correcte') + ' <button class="icon-btn" data-say>🔊</button></h4>' +
          '<p class="aligned">' + r.tokens.map((t) => '<span class="' + (t.ok ? 'w-ok' : 'w-bad') + '">' + esc(t.w) + '</span>').join(' ') + '</p>' +
          '<p class="small muted">' + esc(s.fr) + '</p></div>';
        el.querySelector('[data-say]').addEventListener('click', () => App.Speech.speak(s.t));
        finish(el, ctx, T.lt, r.acc);
      }
    }
  };

  T.ra = {
    id: 'ra', icon: '🗣️', name: 'Read Aloud', fr: 'Lire à voix haute', time: '20 s', skills: ['reading', 'speaking'],
    desc: 'Read the sentence aloud clearly.', descFr: 'Lis la phrase à voix haute clairement.',
    run(el, ctx) {
      const s = pickLevel('ra', D.SENTENCES, ctx.level);
      el.innerHTML = frame(T.ra, U.tr('Press the microphone and read the sentence aloud.', 'Appuie sur le micro et lis la phrase à voix haute.'),
        '<p class="big-sentence" data-sent>' + esc(s.t) + '</p>' +
        '<div class="row center"><button class="btn primary big" data-mic>🎙️ ' + U.tr('Start', 'Commencer') + '</button></div>' +
        '<div class="transcript" data-tr hidden></div><div data-alt></div><div data-fb></div>');
      const mic = el.querySelector('[data-mic]');
      const trEl = el.querySelector('[data-tr]');
      let done = false, ctl = null, text = '', tm = null;
      App.onCleanup(() => { if (ctl) ctl.abort(); });
      const showModel = () => {
        const fb = el.querySelector('[data-fb]');
        fb.innerHTML = '<div class="row center"><button class="btn" data-model>🔊 ' + U.tr('Listen to the model', 'Écouter le modèle') + '</button></div>';
        fb.querySelector('[data-model]').addEventListener('click', () => App.Speech.speak(s.t));
      };
      if (!App.Speech.hasSR) {
        mic.hidden = true;
        const alt = el.querySelector('[data-alt]');
        recorderWidget(alt);
        const se = document.createElement('div');
        alt.appendChild(se);
        tm = timer(el.querySelector('[data-timer]'), 20, () => {});
        selfEval(se, (acc) => { if (done) return; done = true; tm.stop(); showModel(); finish(el, ctx, T.ra, acc, ':self'); });
        return;
      }
      // Like the real test: 20 seconds in total, starting now.
      tm = timer(el.querySelector('[data-timer]'), 20, () => {
        if (ctl) { ctl.stop(); return; }
        if (done) return;
        done = true;
        mic.hidden = true;
        App.toast("⏱ Time's up — temps écoulé !", 'warn');
        showModel();
        finish(el, ctx, T.ra, 0);
      });
      mic.addEventListener('click', () => {
        if (done) return;
        if (ctl) { ctl.stop(); return; }
        mic.innerHTML = '⏹ ' + U.tr('Stop', 'Arrêter');
        mic.classList.add('rec-on');
        trEl.hidden = false;
        trEl.textContent = '…';
        ctl = App.Speech.listen({
          continuous: true,
          onInterim: (t) => { text = t; trEl.textContent = t; },
          onEnd: (t) => {
            if (done || !el.isConnected) return;
            done = true;
            if (tm) tm.stop();
            text = t || text;
            mic.hidden = true;
            const r = U.align(s.t, text, false);
            el.querySelector('[data-sent]').innerHTML = r.tokens.map((x) => '<span class="' + (x.ok ? 'w-ok' : 'w-bad') + '">' + esc(x.w) + '</span>').join(' ');
            trEl.textContent = '🎙️ ' + (text || '(nothing recognised — rien reconnu)');
            showModel();
            finish(el, ctx, T.ra, r.acc);
          }
        });
        if (!ctl) {
          mic.innerHTML = '🎙️ ' + U.tr('Start', 'Commencer');
          mic.classList.remove('rec-on');
        }
      });
    }
  };

  T.wp = {
    id: 'wp', icon: '🖼️', name: 'Write About the Photo', fr: 'Écrire sur la photo', time: '1 min', skills: ['writing'],
    desc: 'Describe the picture in writing.', descFr: "Décris l'image par écrit.",
    run(el, ctx) {
      const p = U.pick(D.PHOTOS);
      writingTask(el, ctx, T.wp,
        '<div class="photo" role="img" aria-label="' + esc(p.title) + '">' + p.scene + '</div>' +
        '<p class="small muted center">' + U.tr('Useful words: ' + p.words.map(esc).join(', '), 'Mots utiles') + '</p>',
        60, 20, p.model);
    }
  };

  T.sp = {
    id: 'sp', icon: '📸', name: 'Speak About the Photo', fr: 'Parler de la photo', time: '1-2 min', skills: ['speaking'],
    desc: 'Describe the picture out loud.', descFr: "Décris l'image à l'oral.",
    run(el, ctx) {
      const p = U.pick(D.PHOTOS);
      speakingTask(el, ctx, T.sp,
        '<div class="photo" role="img" aria-label="' + esc(p.title) + '">' + p.scene + '</div>' +
        '<p class="small muted center">' + U.tr('Say: what you see, where it is, what people are doing, how they feel.', 'Dis : ce que tu vois, où, ce que font les gens, ce qu’ils ressentent.') + '</p>',
        p.model, 60);
    }
  };

  T.rw = {
    id: 'rw', icon: '✍️', name: 'Read, Then Write', fr: 'Lire puis écrire', time: '5 min', skills: ['writing', 'reading'],
    desc: 'Write about the topic for 5 minutes.', descFr: 'Écris sur le sujet pendant 5 minutes.',
    run(el, ctx) {
      const p = pickLevel('rw', D.PROMPTS, ctx.level);
      writingTask(el, ctx, T.rw,
        '<div class="prompt"><p><b>' + esc(p.q) + '</b></p><p class="fr">' + esc(p.fr) + '</p>' +
        '<p class="small muted">Plan: 1) answer 2) two reasons 3) an example 4) conclusion — Réponse, 2 raisons, exemple, conclusion.</p></div>',
        300, 50, p.model);
    }
  };

  T.rsp = {
    id: 'rsp', icon: '🎤', name: 'Read, Then Speak', fr: 'Lire puis parler', time: '1-2 min', skills: ['speaking', 'reading'],
    desc: 'Answer the question out loud.', descFr: 'Réponds à la question à l’oral.',
    run(el, ctx) {
      const p = pickLevel('rsp', D.PROMPTS, ctx.level);
      speakingTask(el, ctx, T.rsp,
        '<div class="prompt"><p><b>' + esc(p.q) + '</b></p><p class="fr">' + esc(p.fr) + '</p>' +
        '<ul class="small"><li>Answer the question directly</li><li>Give reasons (because…)</li><li>Add an example (for example…)</li><li>Conclude (so, that is why…)</li></ul></div>',
        p.model, 70);
    }
  };

  T.ir = {
    id: 'ir', icon: '📰', name: 'Interactive Reading (simplified)', fr: 'Lecture interactive (simplifiée)', time: '7 min', skills: ['reading'],
    desc: 'Read a passage and answer questions.', descFr: 'Lis un texte et réponds aux questions.',
    run(el, ctx) {
      const r = pickLevel('ir', D.READINGS, ctx.level);
      el.innerHTML = frame(T.ir, U.tr('Read the passage and answer the questions.', 'Lis le texte et réponds aux questions.'),
        '<h3>' + esc(r.title) + ' <button class="icon-btn" data-say>🔊</button></h3><p class="passage">' + esc(r.text) + '</p>' +
        r.qs.map((q, i) => '<div class="mcq" data-q="' + i + '"><p><b>' + (i + 1) + '. ' + esc(q.q) + '</b></p>' +
          q.o.map((o, j) => '<label class="opt"><input type="radio" name="q' + i + '" value="' + j + '"> <span>' + esc(o) + '</span></label>').join('') + '</div>').join('') +
        '<div class="row end"><button class="btn primary" data-submit>' + U.tr('Submit', 'Valider') + '</button></div>');
      el.querySelector('[data-say]').addEventListener('click', () => App.Speech.speak(r.text));
      let done = false;
      const tm = timer(el.querySelector('[data-timer]'), 420, submit);
      el.querySelector('[data-submit]').addEventListener('click', submit);
      function submit() {
        if (done) return;
        done = true;
        tm.stop();
        App.Speech.stop();
        el.querySelector('[data-submit]').hidden = true;
        let ok = 0;
        r.qs.forEach((q, i) => {
          const box = el.querySelector('[data-q="' + i + '"]');
          const chosen = box.querySelector('input:checked');
          box.querySelectorAll('input').forEach((inp) => { inp.disabled = true; });
          box.querySelectorAll('.opt')[q.a].classList.add('opt-ok');
          if (chosen && +chosen.value === q.a) ok++;
          else if (chosen) chosen.parentNode.classList.add('opt-bad');
        });
        finish(el, ctx, T.ir, ok / r.qs.length);
      }
    }
  };

  T.ws = {
    id: 'ws', icon: '📝', name: 'Writing Sample', fr: 'Échantillon écrit', time: '5 min', skills: ['writing'],
    desc: 'Longer essay, like the end of the real test.', descFr: 'Rédaction plus longue, comme à la fin du vrai test.',
    run(el, ctx) {
      const p = pickLevel('ws', D.PROMPTS, ctx.level + 1);
      writingTask(el, ctx, T.ws,
        '<div class="prompt"><p><b>' + esc(p.q) + '</b></p><p class="fr">' + esc(p.fr) + '</p>' +
        '<p class="small muted">Aim for 100+ words: introduction, 2 developed ideas with examples, conclusion. — Vise 100 mots ou plus.</p></div>',
        300, 100, p.model);
    }
  };

  T.ssp = {
    id: 'ssp', icon: '🎙️', name: 'Speaking Sample', fr: 'Échantillon oral', time: '3-4 min', skills: ['speaking'],
    desc: 'Speak for 1 to 3 minutes on a topic.', descFr: 'Parle 1 à 3 minutes sur un sujet.',
    run(el, ctx) {
      const p = pickLevel('ssp', D.PROMPTS, ctx.level + 1);
      speakingTask(el, ctx, T.ssp,
        '<div class="prompt"><p><b>' + esc(p.q) + '</b></p><p class="fr">' + esc(p.fr) + '</p>' +
        '<ul class="small"><li>Introduce your answer</li><li>Develop 2 ideas with examples</li><li>Conclude</li></ul></div>',
        p.model, 150, 30, 180);
    }
  };

  App.TASK_ORDER = ['rs', 'fib', 'lt', 'ra', 'wp', 'sp', 'ir', 'rw', 'rsp', 'ws', 'ssp'];
})();
