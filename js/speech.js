'use strict';
/* Speech: text-to-speech (American voice), speech recognition and audio recording. */
(function () {
  const App = (window.App = window.App || {});
  const hasTTS = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let current = null; // keep a reference so the utterance is not garbage-collected (Chrome bug)
  let listening = 0;

  const Speech = (App.Speech = {
    hasTTS,
    hasSR: !!SR,
    hasRecorder: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder),
    voices: [],

    init() {
      if (!hasTTS) return;
      const load = () => {
        Speech.voices = window.speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
        if (App.onVoices) App.onVoices();
      };
      load();
      if (window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', load);
      else window.speechSynthesis.onvoiceschanged = load;
    },

    voice() {
      const wanted = App.state && App.state.settings.voiceURI;
      const vs = Speech.voices;
      let v = wanted && vs.find((x) => x.voiceURI === wanted);
      if (!v) v = vs.find((x) => /en[-_]US/i.test(x.lang) && /google|samantha|aria|jenny|natural|neural/i.test(x.name));
      if (!v) v = vs.find((x) => /en[-_]US/i.test(x.lang));
      return v || vs[0] || null;
    },

    busy() { return listening > 0 || (hasTTS && window.speechSynthesis.speaking); },

    speak(text, opts) {
      opts = opts || {};
      if (!hasTTS) {
        if (!opts.silent && App.toast) App.toast('🔇 Audio not supported in this browser — utilise Chrome.', 'warn');
        if (opts.onend) setTimeout(opts.onend, 0);
        return;
      }
      const synth = window.speechSynthesis;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      const v = Speech.voice();
      if (v) u.voice = v;
      const base = (App.state && App.state.settings.rate) || 1;
      u.rate = Math.max(0.5, Math.min(1.5, (opts.rate || 1) * base));
      let ended = false;
      const done = () => { if (ended) return; ended = true; if (current === u) current = null; if (opts.onend) opts.onend(); };
      u.onend = done;
      u.onerror = done;
      current = u;
      synth.speak(u);
      if (synth.paused) synth.resume();
      return u;
    },

    stop() {
      if (hasTTS) window.speechSynthesis.cancel();
      current = null;
    },

    /* Speech recognition. Returns a controller with stop(), or null if not supported.
       opts: { continuous, onInterim(text), onEnd(finalText), onError(code) } */
    listen(opts) {
      opts = opts || {};
      if (!SR) return null;
      Speech.stop();
      const rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.continuous = !!opts.continuous;
      rec.maxAlternatives = 1;
      let committed = ''; // text from previous recognition sessions (continuous mode restarts)
      let sessionFinal = '';
      let stopped = false, fatal = false, finished = false, aborted = false;
      const restarts = [];
      listening++;

      // Join results, skipping cumulative duplicates (an Android Chrome quirk).
      const collect = (results, onlyFinal) => {
        const parts = [];
        for (let i = 0; i < results.length; i++) {
          const r = results[i];
          if (onlyFinal && !r.isFinal) continue;
          const t = (r[0] && r[0].transcript || '').trim();
          if (!t) continue;
          const prev = parts[parts.length - 1];
          if (prev && t.toLowerCase().indexOf(prev.toLowerCase()) === 0) parts[parts.length - 1] = t;
          else parts.push(t);
        }
        return parts.join(' ');
      };

      rec.onresult = (e) => {
        sessionFinal = collect(e.results, true);
        const all = collect(e.results, false);
        if (opts.onInterim) opts.onInterim((committed + ' ' + all).trim());
      };
      rec.onerror = (e) => {
        const code = e.error || 'error';
        if (code === 'no-speech' && opts.continuous && !stopped) return; // keep listening
        if (code !== 'no-speech' && code !== 'aborted') fatal = true;
        if (code === 'not-allowed' || code === 'service-not-allowed') App.toast && App.toast('🎙️ Microphone blocked. Allow the microphone in your browser settings. — Autorise le micro.', 'warn');
        else if (code === 'network') App.toast && App.toast('🌐 Speech recognition needs an internet connection. — Il faut internet pour la reconnaissance vocale.', 'warn');
        else if (code === 'audio-capture') App.toast && App.toast('🎙️ No microphone found. — Aucun micro trouvé.', 'warn');
        if (opts.onError) opts.onError(code);
      };
      rec.onend = () => {
        committed = (committed + ' ' + sessionFinal).trim();
        sessionFinal = '';
        if (opts.continuous && !stopped && !fatal && !aborted) {
          const now = Date.now();
          restarts.push(now);
          while (restarts.length && now - restarts[0] > 3000) restarts.shift();
          if (restarts.length <= 5) { // avoid a tight restart loop when the mic is busy
            try { rec.start(); return; } catch (err) { /* fall through and finish */ }
          }
        }
        if (finished) return;
        finished = true;
        listening = Math.max(0, listening - 1);
        if (aborted) return; // the screen was left: do not report a result
        if (opts.onEnd) opts.onEnd(committed);
      };
      try { rec.start(); }
      catch (err) {
        listening = Math.max(0, listening - 1);
        finished = true;
        if (opts.onError) opts.onError('start-failed');
        return null;
      }
      return {
        stop() { stopped = true; try { rec.stop(); } catch (err) { /* ignore */ } },
        abort() {
          stopped = true; aborted = true;
          if (!finished) { finished = true; listening = Math.max(0, listening - 1); }
          try { rec.abort(); } catch (err) { /* ignore */ } }
      };
    },

    /* Record the microphone so the learner can compare their voice with the model. */
    async record() {
      if (!Speech.hasRecorder) throw new Error('unsupported');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks = [];
      mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      mr.start();
      listening++;
      let stopping = null;
      return {
        stop() {
          if (stopping) return stopping;
          stopping = new Promise((resolve) => {
            mr.onstop = () => {
              stream.getTracks().forEach((t) => t.stop());
              listening = Math.max(0, listening - 1);
              resolve(chunks.length ? URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })) : null);
            };
            try { mr.stop(); } catch (e) { stream.getTracks().forEach((t) => t.stop()); listening = Math.max(0, listening - 1); resolve(null); }
          });
          return stopping;
        }
      };
    }
  });
})();
