'use strict';
/* Core: utilities, persistent state, spaced repetition (SM-2), scoring, XP/streak, reminders. */
(function () {
  const App = (window.App = window.App || {});
  const DATA = window.APPDATA;
  const LEVELS = (App.LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']);
  const MIN = 60000;

  /* ---------------- Utilities ---------------- */
  const NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven',
    'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

  const U = (App.U = {
    esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    },
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    pick(a) { return a[Math.floor(Math.random() * a.length)]; },
    sample(a, n) { return U.shuffle(a).slice(0, n); },
    clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); },
    dateKey(t) {
      const d = t == null ? new Date() : new Date(t);
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    },
    startOfDay(t) {
      const d = new Date(t == null ? Date.now() : t);
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    },
    addDays(t, n) { // calendar-day arithmetic (safe across daylight-saving changes)
      const d = new Date(t);
      d.setDate(d.getDate() + n);
      return d.getTime();
    },
    /* Normalised word list used to compare spoken/typed text with the expected text. */
    words(s) {
      return String(s == null ? '' : s).toLowerCase()
        .replace(/[’‘`]/g, "'")
        .replace(/[^a-z0-9'\s-]/g, ' ')
        .replace(/-/g, ' ')
        .split(/\s+/)
        .map((w) => w.replace(/'/g, ''))
        .filter(Boolean)
        .map((w) => (/^\d+$/.test(w) && +w <= 20 ? NUMS[+w] : w));
    },
    /* Word-level alignment (longest common subsequence). */
    align(expectedText, actualText, strict) {
      const raw = String(expectedText).split(/\s+/).filter(Boolean);
      // Each display token can contain several words ("well-known" -> well, known).
      const e = [], owner = [];
      raw.forEach((w, k) => U.words(w).forEach((p) => { e.push(p); owner.push(k); }));
      const a = U.words(actualText);
      const n = e.length, m = a.length;
      const dp = [];
      for (let i = 0; i <= n; i++) dp.push(new Array(m + 1).fill(0));
      for (let i = n - 1; i >= 0; i--) {
        for (let j = m - 1; j >= 0; j--) {
          dp[i][j] = e[i] && e[i] === a[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
      }
      const ok = new Array(n).fill(false);
      let i = 0, j = 0;
      while (i < n && j < m) {
        if (e[i] && e[i] === a[j]) { ok[i] = true; i++; j++; }
        else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
        else j++;
      }
      const total = e.length || 1;
      const matched = ok.filter(Boolean).length;
      const denom = strict ? Math.max(total, m) : total;
      const tokOk = raw.map(() => true);
      owner.forEach((k, idx) => { if (!ok[idx]) tokOk[k] = false; });
      return {
        tokens: raw.map((w, k) => ({ w, ok: tokOk[k] })),
        acc: U.clamp(matched / (denom || 1), 0, 1),
        matched, total
      };
    },
    /* Bilingual label: English + French subtitle (hidden when translations are off). */
    tr(en, fr) { return en + (fr ? '<span class="fr">' + fr + '</span>' : ''); },
    pct(x) { return Math.round(x * 100) + '%'; },
    fmtTime(sec) {
      sec = Math.max(0, Math.round(sec));
      return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    },
    download(name, text, type) {
      const blob = new Blob([text], { type: type || 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }
  });

  /* ---------------- State ---------------- */
  const KEY = 'detbooster.v1';
  const defaults = () => ({
    v: 1,
    created: Date.now(),
    settings: { showFR: true, voiceURI: '', rate: 0.95, newPerDay: 10, goalMin: 60, reminder: '19:00', notif: false },
    placement: null,
    cards: {},
    xp: 0,
    days: {},
    results: [],
    stories: {},
    mocks: [],
    lastNotified: ''
  });

  /* Strict validation of stored/imported state: anything malformed is dropped or reset,
     so a corrupted or malicious file can never break the app or inject HTML. */
  const num = (x, d, lo, hi) => { const n = Number(x); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  function sanitize(s) {
    const d = defaults();
    if (!isObj(s)) return d;
    const set = isObj(s.settings) ? s.settings : {};
    d.created = num(s.created, d.created, 0, 1e15);
    d.settings = {
      showFR: set.showFR !== false,
      voiceURI: typeof set.voiceURI === 'string' ? set.voiceURI.slice(0, 300) : '',
      rate: num(set.rate, 0.95, 0.6, 1.3),
      newPerDay: Math.round(num(set.newPerDay, 10, 0, 50)),
      goalMin: Math.round(num(set.goalMin, 60, 10, 240)),
      reminder: typeof set.reminder === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(set.reminder) ? set.reminder : '19:00',
      notif: set.notif === true
    };
    if (isObj(s.placement) && Number.isFinite(Number(s.placement.ability))) {
      const ability = num(s.placement.ability, 1, 0, 5.5);
      const score = Score.toScore(ability);
      d.placement = { ability, score, cefr: Score.cefr(score), date: num(s.placement.date, Date.now(), 0, 1e15) };
    }
    if (isObj(s.cards)) {
      Object.keys(s.cards).forEach((w) => {
        const c = s.cards[w];
        if (!DATA.DICT[w] || !isObj(c) || !Number.isFinite(Number(c.due))) return;
        d.cards[w] = {
          ef: num(c.ef, 2.5, 1.3, 5), interval: Math.round(num(c.interval, 0, 0, 36500)), reps: Math.round(num(c.reps, 0, 0, 1e6)),
          lapses: Math.round(num(c.lapses, 0, 0, 1e6)), due: num(c.due, Date.now(), 0, 1e15), last: num(c.last, 0, 0, 1e15),
          intro: typeof c.intro === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.intro) ? c.intro : ''
        };
      });
    }
    d.xp = Math.round(num(s.xp, 0, 0, 1e9));
    if (isObj(s.days)) {
      Object.keys(s.days).forEach((k) => {
        const v = s.days[k];
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !isObj(v)) return;
        const o = {};
        ['xp', 'min', 'reviews', 'newWords', 'shadow', 'det', 'story'].forEach((f) => { o[f] = num(v[f], 0, 0, 1e7); });
        d.days[k] = o;
      });
    }
    if (Array.isArray(s.results)) {
      d.results = s.results.filter((r) => isObj(r) && Array.isArray(r.s) && Number.isFinite(Number(r.l)) && Number.isFinite(Number(r.a)))
        .slice(-500)
        .map((r) => ({ t: num(r.t, 0, 0, 1e15), s: r.s.filter((x) => Score.SKILLS.indexOf(x) >= 0), l: num(r.l, 1, 0, 4), a: num(r.a, 0, 0, 1), src: typeof r.src === 'string' ? r.src.slice(0, 40) : '' }))
        .filter((r) => r.s.length);
    }
    if (isObj(s.stories)) {
      DATA.STORIES.forEach((st) => { if (s.stories[st.id] != null && Number.isFinite(Number(s.stories[st.id]))) d.stories[st.id] = num(s.stories[st.id], 0, 0, 1); });
    }
    if (Array.isArray(s.mocks)) {
      d.mocks = s.mocks.filter((m) => isObj(m) && Number.isFinite(Number(m.score)) && Number.isFinite(Number(m.date)))
        .slice(-100).map((m) => ({ date: num(m.date, 0, 0, 1e15), score: Math.round(num(m.score, 10, 10, 160)) }));
    }
    d.lastNotified = typeof s.lastNotified === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.lastNotified) ? s.lastNotified : '';
    return d;
  }
  App.sanitizeState = sanitize;

  App.load = function () {
    let parsed = null;
    try { parsed = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { parsed = null; }
    App.state = sanitize(parsed);
  };

  let saveTimer = null;
  App.save = function (now) {
    const write = () => {
      saveTimer = null;
      try { localStorage.setItem(KEY, JSON.stringify(App.state)); }
      catch (e) { App.toast && App.toast('⚠️ Could not save progress (storage full?)', 'warn'); }
    };
    if (now) { clearTimeout(saveTimer); write(); return; }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(write, 300);
  };
  window.addEventListener('pagehide', () => App.state && App.save(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden && App.state) App.save(true); });

  App.today = function () {
    const k = U.dateKey();
    const d = App.state.days;
    if (!d[k]) d[k] = { xp: 0, min: 0, reviews: 0, newWords: 0, shadow: 0, det: 0, story: 0 };
    return d[k];
  };

  /* ---------------- XP, levels, streak ---------------- */
  App.levelInfo = function (xp) {
    xp = xp == null ? App.state.xp : xp;
    const lvl = Math.floor(Math.sqrt(xp / 50)) + 1;
    const cur = 50 * (lvl - 1) * (lvl - 1);
    const next = 50 * lvl * lvl;
    return { lvl, cur, next, progress: (xp - cur) / (next - cur) };
  };

  App.addXP = function (n, field, inc) {
    const before = App.levelInfo().lvl;
    const t = App.today();
    App.state.xp += n;
    t.xp += n;
    if (field) t[field] = (t[field] || 0) + (inc == null ? 1 : inc);
    App.save();
    const after = App.levelInfo().lvl;
    if (after > before && App.toast) App.toast('🎉 Level up! You reached level ' + after + ' — Niveau ' + after + ' atteint !', 'good');
    if (App.refreshHeader) App.refreshHeader();
  };

  App.streak = function () {
    const days = App.state.days;
    let t = Date.now();
    let count = 0;
    if (!(days[U.dateKey(t)] && days[U.dateKey(t)].xp > 0)) t = U.addDays(t, -1);
    while (days[U.dateKey(t)] && days[U.dateKey(t)].xp > 0) {
      count++;
      t = U.addDays(t, -1);
    }
    return count;
  };

  /* Active study time: counted while the page is visible and the user interacted recently. */
  let lastInteraction = Date.now();
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, () => { lastInteraction = Date.now(); }, { passive: true }));
  App.startTimeTracking = function () {
    setInterval(() => {
      if (document.hidden || !App.state) return;
      const speaking = App.Speech && App.Speech.busy && App.Speech.busy();
      if (Date.now() - lastInteraction < 90000 || speaking) {
        App.today().min += 0.25;
        App.save();
      }
    }, 15000);
  };

  /* ---------------- Spaced repetition (SM-2 variant) ---------------- */
  const SRS = (App.SRS = {
    schedule(card, q, now) {
      const c = Object.assign({ ef: 2.5, interval: 0, reps: 0, lapses: 0 }, card);
      now = now || Date.now();
      if (q < 3) {
        c.reps = 0;
        c.lapses += 1;
        c.interval = 0;
        c.ef = Math.max(1.3, c.ef - 0.2);
        c.due = now + MIN;
      } else {
        c.reps += 1;
        if (c.reps === 1) c.interval = q === 5 ? 3 : 1;
        else if (c.reps === 2) c.interval = q === 3 ? 3 : q === 5 ? 8 : 6;
        else c.interval = Math.max(c.interval + 1, Math.round(c.interval * (q === 3 ? 1.2 : c.ef * (q === 5 ? 1.3 : 1))));
        c.ef = Math.max(1.3, c.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
        c.due = U.addDays(U.startOfDay(now), c.interval);
      }
      c.last = now;
      return c;
    },
    preview(w, q) {
      const c = SRS.schedule(App.state.cards[w], q);
      if (q < 3) return '1 min';
      return c.interval === 1 ? '1 day' : c.interval + ' days';
    },
    rate(w, q) {
      App.state.cards[w] = SRS.schedule(App.state.cards[w], q);
      App.save();
    },
    introduce(w) {
      if (App.state.cards[w]) return;
      App.state.cards[w] = { ef: 2.5, interval: 0, reps: 0, lapses: 0, due: Date.now(), intro: U.dateKey(), last: Date.now() };
      App.save();
    },
    due(now) {
      now = now || Date.now();
      const cards = App.state.cards;
      return DATA.VOCAB.filter((v) => cards[v.w] && cards[v.w].due <= now)
        .sort((a, b) => cards[a.w].due - cards[b.w].due);
    },
    introducedToday() {
      const k = U.dateKey();
      return Object.values(App.state.cards).filter((c) => c.intro === k).length;
    },
    fresh(n) {
      const start = App.contentLevel() > 0 ? App.contentLevel() - 1 : 0;
      const cards = App.state.cards;
      return DATA.VOCAB.map((v, i) => ({ v, i }))
        .filter((o) => !cards[o.v.w])
        .sort((a, b) => {
          const ka = a.v.l >= start ? a.v.l - start : 10 + (start - a.v.l);
          const kb = b.v.l >= start ? b.v.l - start : 10 + (start - b.v.l);
          return ka - kb || a.i - b.i;
        })
        .slice(0, Math.max(0, n))
        .map((o) => o.v);
    },
    stats() {
      const cs = Object.values(App.state.cards);
      return {
        seen: cs.length,
        learned: cs.filter((c) => c.reps >= 1).length,
        mature: cs.filter((c) => c.interval >= 21).length,
        due: SRS.due().length
      };
    }
  });

  /* ---------------- Scoring (estimated DET score) ----------------
     Every exercise result stores the level it was taken at (0..4) and the accuracy (0..1).
     Implied ability = level - 0.5 + 1.5 * accuracy, mapped to the 10-160 DET scale.
     This is an ESTIMATE for motivation, not an official score. */
  const MAP = [[0, 10], [1, 60], [2, 90], [3, 115], [4, 135], [5, 155], [5.5, 160]];
  const Score = (App.Score = {
    SKILLS: ['reading', 'writing', 'listening', 'speaking'],
    SUBS: {
      literacy: { en: 'Literacy', fr: 'Lecture + écriture', skills: ['reading', 'writing'] },
      comprehension: { en: 'Comprehension', fr: 'Lecture + écoute', skills: ['reading', 'listening'] },
      conversation: { en: 'Conversation', fr: 'Écoute + oral', skills: ['listening', 'speaking'] },
      production: { en: 'Production', fr: 'Écrit + oral', skills: ['writing', 'speaking'] }
    },
    implied(level, acc) { return level - 0.5 + 1.5 * U.clamp(acc, 0, 1); },
    toScore(a) {
      a = U.clamp(a, 0, 5.5);
      for (let i = 1; i < MAP.length; i++) {
        if (a <= MAP[i][0]) {
          const [x0, y0] = MAP[i - 1], [x1, y1] = MAP[i];
          const y = y0 + ((a - x0) / (x1 - x0)) * (y1 - y0);
          return U.clamp(Math.round(y / 5) * 5, 10, 160);
        }
      }
      return 160;
    },
    cefr(score) {
      return score < 60 ? 'A1' : score < 90 ? 'A2' : score < 115 ? 'B1' : score < 135 ? 'B2' : score < 155 ? 'C1' : 'C2';
    },
    record(skills, level, acc, src) {
      if (!Array.isArray(skills)) skills = [skills];
      App.state.results.push({ t: Date.now(), s: skills, l: level, a: Math.round(U.clamp(acc, 0, 1) * 100) / 100, src: src || '' });
      if (App.state.results.length > 500) App.state.results.splice(0, App.state.results.length - 500);
      App.save();
    },
    /* Weighted estimate of ability from the most recent results matching the skills. */
    ability(skills) {
      const rs = App.state.results.filter((r) => !skills || r.s.some((s) => skills.indexOf(s) >= 0)).slice(-40);
      let wsum = 0, sum = 0;
      for (let k = rs.length - 1, w = 1; k >= 0; k--, w *= 0.93) {
        sum += w * Score.implied(rs[k].l, rs[k].a);
        wsum += w;
      }
      const p = App.state.placement;
      if (p) { // placement counts as 3 prior observations (fades as more data arrives)
        const pw = rs.length >= 15 ? 1 : 3;
        sum += pw * p.ability;
        wsum += pw;
      }
      if (!wsum) return null;
      return { ability: sum / wsum, n: rs.length };
    },
    estimate(skills) {
      const a = Score.ability(skills);
      if (!a) return null;
      const score = Score.toScore(a.ability);
      return { score, cefr: Score.cefr(score), ability: a.ability, n: a.n };
    }
  });

  /* Level index (0..4) used to choose content for this learner. */
  App.contentLevel = function () {
    const e = Score.ability();
    if (!e) return 1;
    return U.clamp(Math.floor(e.ability), 0, 4);
  };

  /* ---------------- Reminders ---------------- */
  App.Reminders = {
    async enable() {
      if (!('Notification' in window)) {
        App.toast('Notifications are not supported here. Use the calendar reminder instead. — Utilise le rappel calendrier.', 'warn');
        return false;
      }
      const p = await Notification.requestPermission();
      App.state.settings.notif = p === 'granted';
      App.save();
      if (p === 'granted') App.Reminders.show('✅ Reminders enabled!', 'Rappels activés. We will remind you at ' + App.state.settings.reminder + '.');
      else App.toast('Permission refused — autorisation refusée.', 'warn');
      return p === 'granted';
    },
    async show(title, body) {
      try {
        const reg = navigator.serviceWorker && (await navigator.serviceWorker.getRegistration());
        if (reg && reg.showNotification) { await reg.showNotification(title, { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'detb-reminder' }); return; }
        new Notification(title, { body, icon: 'icons/icon-192.png' });
      } catch (e) { App.toast(title + ' ' + body); }
    },
    check() {
      const s = App.state.settings;
      if (!s.reminder) return;
      const now = new Date();
      const hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      const k = U.dateKey();
      if (hm >= s.reminder && App.state.lastNotified !== k) {
        const t = App.today();
        if (t.min < s.goalMin) {
          App.state.lastNotified = k;
          App.save();
          const msg = 'You have ' + SRS.due().length + ' cards to review. 🔥 Streak: ' + App.streak() + ' — C’est l’heure de réviser !';
          if (s.notif && 'Notification' in window && Notification.permission === 'granted') App.Reminders.show('📚 Time to practice English!', msg);
          else App.toast('⏰ ' + msg, 'warn');
        }
      }
    },
    start() {
      App.Reminders.check();
      setInterval(App.Reminders.check, 30000);
    },
    /* Daily recurring calendar event: works on every phone, even when the app is closed. */
    ics() {
      const [h, m] = (App.state.settings.reminder || '19:00').split(':');
      const d = new Date();
      const pad = (x) => String(x).padStart(2, '0');
      const start = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(h) + pad(m) + '00';
      const endD = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +h + 1, +m);
      const end = endD.getFullYear() + pad(endD.getMonth() + 1) + pad(endD.getDate()) + 'T' + pad(endD.getHours()) + pad(endD.getMinutes()) + '00';
      const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
      const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DET Booster//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
        'UID:detbooster-daily-' + Date.now() + '@local', 'DTSTAMP:' + stamp, 'DTSTART:' + start, 'DTEND:' + end,
        'RRULE:FREQ=DAILY', 'SUMMARY:English practice - DET Booster', 'DESCRIPTION:Open DET Booster and complete today\'s plan.',
        'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Time to practice English!', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
      U.download('det-booster-reminder.ics', lines.join('\r\n') + '\r\n', 'text/calendar');
    }
  };

  /* ---------------- Text analysis for writing & speaking (offline, rule based) ---------------- */
  const CONNECTORS = ['however', 'moreover', 'furthermore', 'therefore', 'because', 'although', 'for example', 'for instance',
    'in addition', 'on the other hand', 'firstly', 'secondly', 'finally', 'in conclusion', 'as a result', 'consequently',
    'whereas', 'while', 'nevertheless', 'in my opinion', 'first', 'second', 'also', 'so', 'but', 'since', 'despite', 'such as', 'that is why', 'overall'];
  /* [regex, English explanation, French hint, soft] — soft = advice only, not counted as a mistake. */
  const COMMON_ERRORS = [
    [/\bI am agree\b/i, '“I am agree” → “I agree”', '« I agree » sans « am »'],
    [/\bdepends? of\b/i, '“depend of” → “depend on”', 'depend + on'],
    [/\bexplain me\b/i, '“explain me” → “explain to me”', 'explain something to someone'],
    [/\bdiscuss about\b/i, '“discuss about” → “discuss”', 'discuss sans « about »'],
    [/\binformations\b/i, '“informations” → “information” (uncountable)', 'information est indénombrable'],
    [/\badvices\b/i, '“advices” → “advice” (uncountable)', 'advice est indénombrable'],
    [/(?:^|[.!?]\s*|\b(?:the|many|some|most|young|these|those|old|rich|poor)\s+)peoples?\s+is\b/i, '“people is” → “people are”', 'people + are'],
    [/\bmore (?:better|easier|bigger|faster|cheaper|worse)\b|\bmore (?:good|easy|big|cheap|fast) than\b/i, 'Do not use “more” with short adjectives: “better / easier / bigger”', 'Comparatif court : better, easier…'],
    [/\bsince \d+ (?:years|months|days|weeks)\b/i, '“since 3 years” → “for 3 years”', 'durée = for ; point de départ = since'],
    [/\b(?:have|has) \d+ years(?: old)?\b(?! (?:of|experience|ago|left)\b)/i, '“I have 20 years” → “I am 20 years old”', 'âge = be + years old'],
    [/\bin the same time\b(?! (?:zone|period|frame)\b)/i, '“in the same time” → “at the same time”', 'at the same time'],
    [/\b(?:can|must|should|could) to \w+|\b(?:I|you|we|they|he|she|it) (?:will|would) to \w+/i, 'No “to” after modal verbs: “can go”, not “can to go”', 'Pas de « to » après un modal'],
    [/(?:^|[.!?;,]\s*|\b(?:and|but|so|because|when|if|that|who|think|then)\s+)(?:he|she|it) (?:have|do|go|want|like|need|make|think|live|work)\b/i, 'Third person: “he has / she goes / it works” (add -s)', '3e personne : ajoute -s'],
    [/\ba (?!one\b|once\b|eu|ewe)[aeio]\w*/i, 'Use “an” before a vowel sound: “an apple, an idea”', '« an » devant une voyelle'],
    [/\bmake (?:a )?sports?\b/i, '“make sport” → “do sport / play sports”', 'do sport'],
    [/(?:^|[.!?]\s*)the (?:nature|society|life) (?:is|has)\b/i, 'General nouns have no “the”: “Nature is…, Society has…”', 'Pas de « the » pour un sens général'],
    [/\bactually\b/i, 'Tip: “actually” = “en fait” (not “actuellement” = currently)', 'Faux ami : actually = en fait', true],
    [/\beventually\b/i, 'Tip: “eventually” = “finalement” (not “éventuellement” = possibly)', 'Faux ami : eventually = finalement', true]
  ];

  App.Analyze = {
    stats(text) {
      const words = String(text).match(/[A-Za-z][A-Za-z']*/g) || [];
      const lower = words.map((w) => w.toLowerCase());
      const wc = words.length;
      const uniq = new Set(lower).size;
      const longW = lower.filter((w) => w.length >= 7).length;
      const lt = ' ' + String(text).toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ') + ' ';
      const conns = CONNECTORS.filter((c) => lt.indexOf(' ' + c + ' ') >= 0);
      const advanced = lower.filter((w) => DATA.DICT[w] && DATA.DICT[w].l >= 3);
      return { wc, uniq, uniqRatio: wc ? uniq / wc : 0, longRatio: wc ? longW / wc : 0, conns, advanced: Array.from(new Set(advanced)) };
    },
    writing(text, target) {
      const st = App.Analyze.stats(text);
      const issues = [];
      const t = String(text).trim();
      const sentences = (t.match(/[^.!?]+[.!?]*/g) || []).filter((s) => /[A-Za-z]/.test(s));
      if (st.wc < target * 0.5) issues.push(['Too short: aim for at least ' + target + ' words.', 'Trop court : vise au moins ' + target + ' mots.']);
      if (sentences.some((s) => /^[a-z]/.test(s.trim()))) issues.push(['Start every sentence with a capital letter.', 'Commence chaque phrase par une majuscule.']);
      if (t && !/[.!?]["')\]]?$/.test(t)) issues.push(['End your text with punctuation (. ! ?).', 'Termine avec une ponctuation.']);
      if (/(^|\s)i(\s|'|’|$)/.test(t)) issues.push(['“I” is always a capital letter.', '« I » toujours en majuscule.']);
      const rep = t.match(/\b(\w+)\s+\1\b/i);
      if (rep && !/^(that|had|very)$/i.test(rep[1])) issues.push(['Repeated word: “' + rep[0] + '”.', 'Mot répété.']);
      if (sentences.some((s) => (s.match(/\S+/g) || []).length > 40)) issues.push(['One sentence is very long. Split it.', 'Une phrase est trop longue.']);
      COMMON_ERRORS.forEach(([re, en, fr, soft]) => { if (re.test(t)) issues.push([en, fr, !!soft]); });
      if (st.wc >= 15 && st.conns.length === 0) issues.push(['Use connectors: because, however, for example, therefore…', 'Utilise des connecteurs.']);
      const length = Math.min(1, st.wc / target);
      const lex = Math.min(1, st.uniqRatio / 0.6) * 0.5 + Math.min(1, st.longRatio / 0.18) * 0.5;
      const conn = Math.min(1, st.conns.length / 3);
      const mech = Math.max(0, 1 - issues.filter((x) => !x[2]).length * 0.2);
      const score = st.wc === 0 ? 0 : 0.3 * length + 0.25 * lex + 0.15 * conn + 0.3 * mech;
      return Object.assign(st, { sentences: sentences.length, issues, score: U.clamp(score, 0, 1) });
    },
    speaking(text, seconds, target) {
      const st = App.Analyze.stats(text);
      const wpm = seconds > 0 ? (st.wc / seconds) * 60 : 0;
      const issues = [];
      if (st.wc < target * 0.5) issues.push(['Speak longer: use the full time and add examples.', 'Parle plus longtemps : utilise tout le temps.']);
      if (wpm && wpm < 70) issues.push(['Try to speak a bit faster and with fewer pauses.', 'Essaie de parler un peu plus vite.']);
      if (st.wc >= 15 && st.conns.length < 2) issues.push(['Link your ideas: first, also, because, for example, so…', 'Relie tes idées avec des connecteurs.']);
      COMMON_ERRORS.forEach(([re, en, fr, soft]) => { if (re.test(text)) issues.push([en, fr, !!soft]); });
      const score = st.wc === 0 ? 0 : 0.4 * Math.min(1, st.wc / target) + 0.2 * Math.min(1, st.uniqRatio / 0.55) +
        0.2 * Math.min(1, st.conns.length / 3) + 0.2 * Math.min(1, wpm / 110);
      return Object.assign(st, { wpm: Math.round(wpm), issues, score: U.clamp(score, 0, 1) });
    }
  };
})();
