/* 원어민 소리 — 영디슨 앱 공용
   1) 기기에 좋은 영어 목소리(Google·Siri·Edge 자연음성 등)가 있으면 그 목소리로 읽는다.
   2) 없으면 함께 올린 원어민 녹음(voice/map.json + voice/v*.mp4)을 틀어 준다.
   한국어 목소리로 영어를 읽는 일은 없다. */
(function () {
  const NV = window.NV = {_t: 0};
  const GOOD = /Google|Natural|Online|Samantha|Ava|Allison|Alex|Aria|Jenny|Siri|Daniel|Karen|Moira/i;
  let voice = null, map = null, mapP = null, ctx = null, cur = [], timer = null;
  const bufs = new Map();
  function pick() {
    try {
      const vs = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
      voice = vs.find(v => /^en[-_]US/i.test(v.lang) && GOOD.test(v.name)) || vs.find(v => GOOD.test(v.name)) || null;
    } catch (e) {}
  }
  try { pick(); speechSynthesis.addEventListener('voiceschanged', pick); } catch (e) {}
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
    if (bufs.size > 5) bufs.delete(bufs.keys().next().value);
    return p;
  }
  NV.stop = function () {
    NV._t++; clearTimeout(timer);
    cur.forEach(s => { try { s.stop(); } catch (e) {} }); cur = [];
    try { speechSynthesis.cancel(); } catch (e) {}
  };
  NV.say = function (text, onend, rate) {
    NV.stop();
    const tok = NV._t, done = () => { if (tok === NV._t && onend) onend(); };
    if (voice) {
      try {
        const u = new SpeechSynthesisUtterance(String(text)); u.voice = voice; u.lang = voice.lang; u.rate = rate || 0.9;
        u.onend = done; speechSynthesis.speak(u); return;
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
        segs.forEach(s => {
          const src = c.createBufferSource(); src.buffer = B.get(s[0]); src.connect(c.destination);
          src.start(t, s[1], s[2]); cur.push(src); t += s[2] + (segs.length > 1 ? 0.05 : 0);
        });
        timer = setTimeout(done, (t - c.currentTime) * 1000 + 60);
      });
    }).catch(done);
  };
  setTimeout(() => { if (!voice) loadMap(); }, 800);
})();
