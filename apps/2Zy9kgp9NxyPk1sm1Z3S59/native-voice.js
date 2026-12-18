/* 원어민 소리 — 영디슨 앱 공용 (AI트레이너판)
   1) 기기의 영어 목소리 중 가장 자연스러운 것(Natural·Neural·Online·Google·Siri 계열 우선)으로 문장 전체를 읽는다.
      사용자가 고른 목소리·속도가 있으면 그것을 쓴다.
   2) 영어 목소리가 하나도 없을 때만 함께 올린 원어민 녹음(voice/map.json + voice/v*.mp4)을 이어 붙여 읽는다.
   한국어 목소리로 영어를 읽는 일은 없다. */
(function () {
  const NV = window.NV = {_t: 0};
  const PREF = 'ydsn-nv-voice';
  let list = [], voice = null, map = null, mapP = null, ctx = null, cur = [], timer = null;
  let pref = {name: '', rate: 0.95};
  try { pref = Object.assign(pref, JSON.parse(localStorage.getItem(PREF) || '{}')); } catch (e) {}
  const bufs = new Map();
  // 자연스러운 목소리일수록 낮은 점수
  const rank = v => (/Natural|Neural|Online|Premium|Enhanced/i.test(v.name) ? 0 : /Google/i.test(v.name) ? 1
    : /Samantha|Ava|Allison|Siri|Aria|Jenny|Guy|Karen|Daniel|Moira|Alex|Serena|Tessa/i.test(v.name) ? 2 : 4) + (/^en[-_]US/i.test(v.lang) ? 0 : 0.5);
  function pick() {
    try {
      list = speechSynthesis.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang)).sort((a, b) => rank(a) - rank(b));
      voice = list.find(v => v.name === pref.name) || list[0] || null;
    } catch (e) { list = []; voice = null; }
    if (NV.onvoices) try { NV.onvoices(); } catch (e) {}
  }
  try { pick(); speechSynthesis.addEventListener('voiceschanged', pick); } catch (e) {}
  NV.voices = () => list.map(v => ({name: v.name, lang: v.lang, natural: rank(v) < 2}));
  NV.current = () => voice ? voice.name : '';
  NV.rate = () => pref.rate;
  NV.setVoice = name => { pref.name = name; voice = list.find(v => v.name === name) || list[0] || null; try { localStorage.setItem(PREF, JSON.stringify(pref)); } catch (e) {} };
  NV.setRate = r => { pref.rate = r; try { localStorage.setItem(PREF, JSON.stringify(pref)); } catch (e) {} };
  NV.norm = s => String(s).replace(/[‘’]/g, "'").replace(/[^A-Za-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  function loadMap() {
    return mapP || (mapP = fetch('voice/map.json').then(r => r.json()).then(m => (map = m)).catch(() => { mapP = null; return null; }));
  }
  function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return ctx; }
  function chunk(i) {
    let p = bufs.get(i);
    if (p) { bufs.delete(i); bufs.set(i, p); return p; }
    p = fetch('voice/v' + i + '.mp4').then(r => r.arrayBuffer())
      .then(a => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no)))
      .catch(e => { bufs.delete(i); throw e; });
    bufs.set(i, p);
    if (bufs.size > 8) bufs.delete(bufs.keys().next().value);
    return p;
  }
  NV.stop = function () {
    NV._t++; clearTimeout(timer);
    cur.forEach(s => { try { s.stop(); } catch (e) {} }); cur = [];
    try { speechSynthesis.cancel(); } catch (e) {}
  };
  NV.say = function (text, onend) {
    NV.stop();
    const tok = NV._t, done = () => { if (tok === NV._t && onend) onend(); };
    if (voice) {
      try {
        // 긴 답도 끊김 없이: 문장 단위로 나눠 차례로 읽는다
        const parts = String(text).match(/[^.!?]+[.!?]*/g) || [String(text)];
        parts.forEach((p, i) => {
          const u = new SpeechSynthesisUtterance(p.trim()); u.voice = voice; u.lang = voice.lang; u.rate = pref.rate;
          if (i === parts.length - 1) u.onend = done;
          speechSynthesis.speak(u);
        });
        return;
      } catch (e) {}
    }
    const c = ac(); if (!c) { done(); return; }
    try { c.resume(); } catch (e) {}
    loadMap().then(m => {
      if (!m) return done();
      const k = NV.norm(text);
      const segs = m[k] ? [m[k]] : k.split(' ').map(w => m[w]).filter(Boolean);
      if (!segs.length) return done();
      return Promise.all([...new Set(segs.map(s => s[0]))].map(i => chunk(i).then(b => [i, b]))).then(list => {
        if (tok !== NV._t) return;
        const B = new Map(list);
        let t = c.currentTime + 0.03;
        // 단어를 이어 읽을 때는 사이를 띄우지 않고 살짝 빠르게
        const fast = segs.length > 1 ? 1.12 : 1;
        segs.forEach(s => {
          const src = c.createBufferSource(); src.buffer = B.get(s[0]); src.playbackRate.value = fast; src.connect(c.destination);
          src.start(t, s[1], s[2]); cur.push(src); t += s[2] / fast;
        });
        timer = setTimeout(done, (t - c.currentTime) * 1000 + 60);
      });
    }).catch(done);
  };
  setTimeout(() => { if (!voice) loadMap(); }, 800);
})();
