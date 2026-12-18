/* 원어민 소리 — 영디슨 앱 공용 (유튜브용)
   기기에 있는 영어 목소리로 읽는다. 좋은 목소리(Google·Siri·Edge 자연음성 등)를 먼저 고르고,
   없으면 기기의 다른 영어 목소리를 쓴다. 한국어 목소리로 영어를 읽는 일은 없다. */
(function () {
  const NV = window.NV = {_t: 0};
  const GOOD = /Google|Natural|Online|Samantha|Ava|Allison|Alex|Aria|Jenny|Siri|Daniel|Karen|Moira/i;
  let voice = null;
  function pick() {
    try {
      const vs = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
      voice = vs.find(v => /^en[-_]US/i.test(v.lang) && GOOD.test(v.name)) || vs.find(v => GOOD.test(v.name))
        || vs.find(v => /^en[-_]US/i.test(v.lang)) || vs[0] || null;
    } catch (e) {}
  }
  try { pick(); speechSynthesis.addEventListener('voiceschanged', pick); } catch (e) {}
  NV.stop = function () { NV._t++; try { speechSynthesis.cancel(); } catch (e) {} };
  NV.say = function (text, onend, rate) {
    NV.stop();
    const tok = NV._t, done = () => { if (tok === NV._t && onend) onend(); };
    if (!voice) pick();
    try {
      const u = new SpeechSynthesisUtterance(String(text));
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-US';
      u.rate = rate || 0.9; u.onend = done; u.onerror = done; speechSynthesis.speak(u);
    } catch (e) { done(); }
  };
})();
