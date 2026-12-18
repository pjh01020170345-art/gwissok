/* 영디슨 AI 트레이너 시리즈 공통 부품
   - 화면 디자인(색·글꼴·버튼·채팅 말풍선)
   - Claude 연결(보는 사람의 Claude 계정, sample 기능)과 오류 문구
   - 원어민 목소리 고르기(native-voice.js의 NV 사용)
   - 말로 대답하기(브라우저 음성 인식 → 막히면 키보드 음성 입력 안내 + 2초 뒤 자동 보내기)
   각 트레이너 페이지는 이 파일을 불러온 뒤 window.Y 를 쓴다. */
(function () {
  const Y = window.Y = {};

  /* ---------- 디자인 ---------- */
  const CSS = `
:root{
  --bg:#EEF1F6; --page:#FFFFFF; --ink:#141B2D; --soft:#59627A; --line:#D9DEE8;
  --navy:#1B2A4A; --navy-ink:#F4F6FB; --hl:#FFD43B; --hl-l:#FFF5CC; --hl-ink:#5A4300;
  --ok:#14945F; --ok-l:#E1F5EA; --fix:#D9480F; --fix-l:#FFEDE3; --miss:#7048E8; --miss-l:#EFEAFF;
  --me:#1B2A4A; --me-ink:#FFFFFF; --ai:#FFFFFF;
  --f-disp:'Do Hyeon','Gothic A1',sans-serif; --f-ui:'Gothic A1',system-ui,sans-serif; --f-en:'Atkinson Hyperlegible','Gothic A1',sans-serif;
}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){
  --bg:#0E1320; --page:#171E2F; --ink:#E8ECF5; --soft:#9AA3B8; --line:#2A3348;
  --navy:#24365C; --navy-ink:#F4F6FB; --hl:#FFD43B; --hl-l:#3A3214; --hl-ink:#FFE38A;
  --ok:#3DD68C; --ok-l:#123526; --fix:#FF8A4C; --fix-l:#3A2117; --miss:#A58BFF; --miss-l:#271F45;
  --me:#2E4A80; --me-ink:#FFFFFF; --ai:#1D2538; color-scheme:dark}}
:root[data-theme="dark"]{
  --bg:#0E1320; --page:#171E2F; --ink:#E8ECF5; --soft:#9AA3B8; --line:#2A3348;
  --navy:#24365C; --navy-ink:#F4F6FB; --hl:#FFD43B; --hl-l:#3A3214; --hl-ink:#FFE38A;
  --ok:#3DD68C; --ok-l:#123526; --fix:#FF8A4C; --fix-l:#3A2117; --miss:#A58BFF; --miss-l:#271F45;
  --me:#2E4A80; --me-ink:#FFFFFF; --ai:#1D2538; color-scheme:dark}
*{box-sizing:border-box}
html,body{background:var(--bg)}
body{color:var(--ink);font-family:var(--f-ui);font-size:16px;line-height:1.6;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:0 40px}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:10;background:var(--bg)}
button,input,textarea,select{font:inherit;color:inherit}
button{cursor:pointer;border:0;background:none}
button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid var(--hl);outline-offset:2px}
.wrap{max-width:720px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
header{position:sticky;top:env(safe-area-inset-top,0px);z-index:5;background:var(--bg);display:flex;align-items:center;justify-content:space-between;gap:10px;padding-block:12px}
.brand{text-align:left;display:flex;flex-direction:column;line-height:1.15;min-width:0}
.brand small{font-size:11.5px;color:var(--soft);letter-spacing:.04em}
.brand b{font-family:var(--f-disp);font-weight:400;font-size:22px}
.navbtn{font-size:13px;border:1px solid var(--line);background:var(--page);border-radius:999px;padding:6px 12px;white-space:nowrap}
h1,h2,h3{margin:0;line-height:1.3;text-wrap:balance}
h1{font-family:var(--f-disp);font-weight:400;font-size:30px}
h2{font-family:var(--f-disp);font-weight:400;font-size:22px}
h3{font-size:15px}
p{margin:0}
.muted{color:var(--soft);font-size:14px}
.en{font-family:var(--f-en)}
.card{background:var(--page);border:1px solid var(--line);border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:12px}
.btn{background:var(--navy);color:var(--navy-ink);font-weight:700;border-radius:10px;padding:12px 18px;display:inline-flex;align-items:center;justify-content:center;gap:6px;text-align:center}
.btn.hl{background:var(--hl);color:#2B2100}
.btn.sub{background:var(--page);color:var(--ink);border:1px solid var(--line)}
.btn[disabled]{opacity:.45;cursor:default}
.row{display:flex;gap:10px;flex-wrap:wrap}
.row>.btn{flex:1 1 160px}
.toast{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:var(--ink);color:var(--bg);border-radius:999px;padding:9px 18px;font-size:14px;z-index:40;max-width:calc(100% - 32px);text-align:center}
.hero{background:var(--navy);color:var(--navy-ink);border-radius:16px;padding:22px 20px;display:flex;flex-direction:column;gap:12px}
.hero .eyebrow{font-size:12px;letter-spacing:.08em;opacity:.8}
.hero h1 mark{background:linear-gradient(transparent 55%,var(--hl) 55%);color:var(--navy-ink);padding:0 2px}
.rules{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.rules div{background:rgba(255,255,255,.08);border-radius:10px;padding:10px;font-size:13px;line-height:1.45}
.rules b{display:block;font-family:var(--f-disp);font-weight:400;font-size:17px;color:var(--hl)}
.status{font-size:13px;border-radius:10px;padding:10px 12px;background:var(--hl-l);color:var(--hl-ink)}
.status.ok{background:var(--ok-l);color:var(--ok)}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{border:1px solid var(--line);background:var(--page);border-radius:999px;padding:8px 14px;font-size:14px;text-align:left}
.chip[aria-pressed="true"]{background:var(--navy);color:var(--navy-ink);border-color:var(--navy)}
.field{display:flex;flex-direction:column;gap:6px}
.field label{font-size:13px;color:var(--soft);font-weight:700}
.field input,.field textarea{border:1px solid var(--line);border-radius:10px;padding:10px 12px;width:100%;background:var(--page);resize:vertical}
.inrow{display:flex;gap:8px;align-items:flex-start}
.inrow textarea,.inrow input{flex:1;min-width:0}
.say{flex:0 0 auto;width:36px;height:36px;border-radius:50%;border:1px solid var(--line);background:var(--page);font-size:16px}
.bar{position:sticky;top:calc(env(safe-area-inset-top,0px) + 58px);z-index:4;background:var(--bg);display:flex;flex-direction:column;gap:6px;padding-bottom:6px}
.barrow{display:flex;align-items:center;gap:10px;min-width:0}
.goal{flex:1;height:10px;background:var(--line);border-radius:9px;overflow:hidden}
.goal i{display:block;height:100%;background:var(--hl);transition:width .4s}
.cnt{font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.pill{font-size:12.5px;font-weight:700;border-radius:999px;padding:3px 10px;background:var(--navy);color:var(--navy-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:70%}
.chat{display:flex;flex-direction:column;gap:12px}
.msg{max-width:88%;border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.msg.ai{align-self:flex-start;background:var(--ai);border:1px solid var(--line);border-bottom-left-radius:4px}
.msg.me{align-self:flex-end;background:var(--me);color:var(--me-ink);border-bottom-right-radius:4px;font-family:var(--f-en);font-size:16.5px;white-space:pre-wrap;word-break:break-word}
.msg .who{font-size:12px;font-weight:700;color:var(--soft)}
.msg .say-en{font-family:var(--f-en);font-size:17px;line-height:1.55}
.msg .ko{font-size:13.5px;color:var(--soft)}
.tools{display:flex;gap:6px;flex-wrap:wrap}
.tools button{font-size:12.5px;border:1px solid var(--line);border-radius:999px;padding:4px 10px;background:var(--page);color:var(--ink)}
.verdict{align-self:stretch;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;font-size:14.5px}
.verdict .h{font-family:var(--f-disp);font-size:19px}
.verdict.great{background:var(--ok-l)} .verdict.great .h{color:var(--ok)}
.verdict.fix{background:var(--fix-l)} .verdict.fix .h{color:var(--fix)}
.verdict.miss{background:var(--miss-l)} .verdict.miss .h{color:var(--miss)}
.verdict.korean{background:var(--hl-l)} .verdict.korean .h{color:var(--hl-ink)}
.fixed{display:flex;gap:8px;align-items:center;font-family:var(--f-en);font-weight:700;font-size:16px;background:var(--page);border-radius:8px;padding:8px 10px}
.fixed span{flex:1;min-width:0}
.thinking{align-self:flex-start;color:var(--soft);font-size:14px;display:flex;gap:8px;align-items:center}
.dots i{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--soft);margin-right:3px;animation:ydb 1s infinite}
.dots i:nth-child(2){animation-delay:.15s}.dots i:nth-child(3){animation-delay:.3s}
@keyframes ydb{0%,80%,100%{opacity:.25}40%{opacity:1}}
.hintbox{font-size:14px;background:var(--hl-l);color:var(--hl-ink);border-radius:10px;padding:10px 12px}
.composer{position:sticky;bottom:0;background:var(--bg);padding-block:10px calc(10px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:8px}
.composer form{display:flex;gap:8px;align-items:flex-end}
.composer textarea{flex:1;min-width:0;resize:none;border:2px solid var(--line);border-radius:12px;padding:10px 12px;font-size:16.5px;background:var(--page);max-height:140px}
.composer textarea:focus{border-color:var(--navy);outline:none}
.send{background:var(--hl);color:#2B2100;font-weight:700;border-radius:12px;padding:12px 16px}
.send[disabled]{opacity:.45}
.quick{display:flex;gap:6px;flex-wrap:wrap}
.quick button{font-size:13px;border:1px solid var(--line);background:var(--page);border-radius:999px;padding:6px 12px}
.quick .fb{background:var(--navy);color:var(--navy-ink);border-color:var(--navy);font-weight:700}
.mic{flex:0 0 auto;width:50px;height:50px;border-radius:50%;background:var(--navy);color:var(--navy-ink);font-size:22px}
.mic.sm{width:42px;height:42px;font-size:18px}
.mic.on{background:var(--fix);animation:ydpulse 1.2s infinite}
@keyframes ydpulse{0%,100%{box-shadow:0 0 0 0 var(--fix-l)}50%{box-shadow:0 0 0 8px var(--fix-l)}}
.speakbar{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;background:var(--ok-l);color:var(--ok);border-radius:10px;padding:8px 12px;font-weight:700}
.speakbar button{font-size:12.5px;border:1px solid currentColor;border-radius:999px;padding:3px 10px;color:inherit}
.guide{display:flex;flex-direction:column;gap:6px;font-size:14px;background:var(--page);border:2px solid var(--navy);border-radius:12px;padding:12px 14px}
.guide b{font-family:var(--f-disp);font-weight:400;font-size:17px}
.guide kbd{font-family:var(--f-en);font-weight:700;border:1px solid var(--line);border-bottom-width:2px;border-radius:6px;padding:0 6px;background:var(--bg)}
.sheet{position:fixed;inset:auto 0 0 0;z-index:30;background:var(--page);border-top:2px solid var(--navy);border-radius:16px 16px 0 0;max-height:80%;overflow:auto;
  padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -8px 30px rgba(0,0,0,.25)}
.sheet .in{max-width:720px;margin:0 auto;display:flex;flex-direction:column;gap:12px}
.vlist{display:flex;flex-direction:column;gap:6px}
.vlist label{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:9px 12px;font-size:14.5px;cursor:pointer}
.vlist label span{flex:1;min-width:0}
.vlist .star{font-size:12px;font-weight:700;color:var(--ok)}
.sheet input[type=range]{width:100%}
.up{display:flex;flex-direction:column;gap:6px;padding:12px 0;border-top:1px solid var(--line)}
.up .mine{font-family:var(--f-en);color:var(--soft);text-decoration:line-through;text-decoration-color:var(--fix)}
.up .better{display:flex;gap:8px;align-items:center;font-family:var(--f-en);font-weight:700;font-size:17px}
.up .better span{flex:1;min-width:0}
.up .why{font-size:13.5px;color:var(--soft)}
ul.good{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px}
.note{font-size:13px;color:var(--soft);background:var(--bg);border-radius:8px;padding:10px 12px}
.empty{text-align:center;color:var(--soft);padding:24px 8px}
.score{display:flex;align-items:center;gap:16px}
.big{font-family:var(--f-disp);font-size:66px;line-height:1;font-variant-numeric:tabular-nums}
.big small{font-size:24px}
@media (max-width:560px){.rules{grid-template-columns:1fr}.msg{max-width:94%}h1{font-size:26px}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
  /* 앱마다 다른 색: 페이지의 <meta name="ydsn-theme" content="teal|plum|brick">로 고른다 (없으면 남색) */
  const THEMES = {
    teal: {l: '--bg:#E6F3EF;--line:#CBE2DB;--navy:#0F5C55;--me:#0F5C55;--soft:#4F6B66',
           d: '--bg:#08201C;--page:#0F2D28;--line:#1F4A42;--navy:#13695F;--me:#1B7A6E;--ai:#123630;--soft:#93B5AE'},
    plum: {l: '--bg:#F2ECF8;--line:#DFD3EC;--navy:#4A2370;--me:#4A2370;--soft:#665A78',
           d: '--bg:#1A1026;--page:#251838;--line:#3B2A55;--navy:#5B2E88;--me:#6B3A9E;--ai:#2C1D42;--soft:#B3A5C8'},
    brick: {l: '--bg:#F7EDE8;--line:#EAD6CC;--navy:#7A2E1F;--me:#7A2E1F;--soft:#77605A',
            d: '--bg:#211210;--page:#2E1A16;--line:#4A2C25;--navy:#8A3A28;--me:#9C4530;--ai:#36201B;--soft:#C2A69E'}
  };
  const tm = document.querySelector('meta[name="ydsn-theme"]'), th = tm && THEMES[tm.content];
  const THEME_CSS = th ? `
:root{${th.l}}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${th.d}}}
:root[data-theme="dark"]{${th.d}}` : '';
  /* 맨 뒤에 붙여야 artifact 기본 서식(body 검은 글씨·흰 배경)을 이긴다 */
  const st = document.createElement('style'); st.textContent = CSS + THEME_CSS; document.head.appendChild(st);

  /* ---------- 작은 도구 ---------- */
  Y.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  Y.toast = t => { const el = document.getElementById('toast'); if (!el) return; el.textContent = t; el.hidden = false; clearTimeout(Y.toast.t); Y.toast.t = setTimeout(() => el.hidden = true, 2800); };
  Y.load = (k, d) => { try { const j = JSON.parse(localStorage.getItem(k) || 'null'); return j ? Object.assign(d, j) : d; } catch (e) { return d; } };
  Y.save = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} };
  Y.today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  Y.toTop = () => window.scrollTo(0, 0);
  const SAY = [];
  Y.sayIdx = en => SAY.push(String(en)) - 1;
  // 영어 문장 옆 🔊: 원어민(영어) 목소리로만 읽는다
  Y.sayBtn = en => `<button type="button" class="say" data-say="${Y.sayIdx(en)}" aria-label="원어민 발음 듣기">🔊</button>`;
  Y.say = t => { try { NV.say(t); } catch (e) {} };
  Y.stopVoice = () => { try { NV.stop(); } catch (e) {} };
  document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) Y.say(SAY[+b.dataset.say]); });
  Y.dots = t => `<div class="thinking"><span class="dots"><i></i><i></i><i></i></span>${Y.esc(t)}</div>`;

  /* ---------- 화면 설정 (모든 트레이너 공통) ---------- */
  const UK = 'ydsn-trainer-ui';
  Y.ui = Y.load(UK, {autoRead: true, speak: false});
  Y.saveUi = () => Y.save(UK, Y.ui);

  /* ---------- Claude 연결 ---------- */
  Y.sample = null; Y.link = 'wait';
  Y.statusHtml = () => Y.link === 'ok' ? '<p class="status ok" id="linkStatus">✅ AI 코치 연결됨 · 처음 시작할 때 "허용"을 한 번 눌러 주세요.</p>'
    : Y.link === 'wait' ? '<p class="status" id="linkStatus">AI 코치를 연결하는 중이에요…</p>'
    : '<p class="status" id="linkStatus">⚠️ AI 코치가 연결되지 않았어요. <b>claude.ai에 로그인한 상태</b>로 이 링크를 열어 주세요.</p>';
  Y.ready = (async () => {
    try { Y.sample = window.claude ? await claude.use('sample') : null; } catch (e) { Y.sample = null; }
    if (!Y.mock) Y.link = Y.sample ? 'ok' : 'off';
    const s = document.getElementById('linkStatus'); if (s) s.outerHTML = Y.statusHtml();
  })();
  Y.needAI = () => {
    if (Y.sample) return true;
    Y.toast(Y.link === 'wait' ? '아직 연결 중이에요. 잠시 후 다시 눌러 주세요.' : 'claude.ai에 로그인한 상태로 링크를 열어야 AI 코치와 훈련할 수 있어요.');
    return false;
  };
  const ERR = {
    not_granted: 'AI 사용을 허용해야 훈련할 수 있어요. 페이지를 새로 열고 "허용"을 눌러 주세요.',
    sampling_disabled: '이 계정에서는 AI를 쓸 수 없어요. 다른 Claude 계정으로 로그인해 보세요.',
    rate_limited: 'AI 사용량이 잠깐 꽉 찼어요. 조금 쉬었다가 다시 보내 주세요.',
    session_expired: 'Claude 로그인이 풀렸어요. 다시 로그인한 뒤 열어 주세요.',
    refused: '이 문장에는 답할 수 없대요. 다른 말로 다시 써 주세요.',
    invalid_json: 'AI 답이 꼬였어요. 한 번만 다시 보내 주세요.'
  };
  Y.errMsg = e => ERR[e && e.code] || '연결이 잠깐 끊겼어요. 다시 보내 주세요.';
  let CTL = null;
  // AI에게 JSON으로 묻기. tier: 'quick'(빠른 대화) | 'default'(꼼꼼한 분석)
  Y.ask = (prompt, tier) => { CTL = new AbortController(); return Y.sample.json(prompt, Object.assign({cache: false, signal: CTL.signal}, tier === 'quick' ? {modelTier: 'quick'} : {})); };
  Y.cancel = () => { try { CTL && CTL.abort(); } catch (e) {} CTL = null; Y.stopVoice(); if (Y.recStop) Y.recStop(); };

  /* ---------- 목소리 고르기 ---------- */
  const TEST = "Hi! I'm your English coach. Let's practice together today.";
  Y.voicePanel = function () {
    const sh = document.getElementById('sheet'); if (!sh) return;
    const vs = window.NV && NV.voices ? NV.voices() : [], curV = window.NV && NV.current ? NV.current() : '', rate = window.NV && NV.rate ? NV.rate() : 0.95;
    sh.innerHTML = `<div class="in">
      <div class="row" style="justify-content:space-between;align-items:center"><h2>🔊 목소리 고르기</h2><button class="navbtn" type="button" id="shClose">닫기</button></div>
      ${vs.length ? `<p class="muted">⭐ 표시가 사람처럼 자연스러운 목소리예요. 눌러서 들어 보고 마음에 드는 것을 고르세요.</p>
        <div class="vlist">${vs.map((v, i) => `<label><input type="radio" name="vv" value="${i}" ${v.name === curV ? 'checked' : ''}><span class="en">${Y.esc(v.name)} <span class="muted">${Y.esc(v.lang)}</span></span>${v.natural ? '<span class="star">⭐ 자연스러움</span>' : ''}</label>`).join('')}</div>`
        : `<p class="hintbox">이 기기(앱)에는 영어 목소리가 없어서, 녹음된 원어민 단어를 이어 붙여 읽고 있어요. 그래서 끊기고 기계처럼 들려요.</p>
          <p><b>사람 같은 목소리로 들으려면</b> 이 링크를 <b>휴대폰</b>(아이폰·갤럭시)이나 PC의 <b>Chrome·Edge 브라우저</b>로 열어 주세요.</p>`}
      <label class="muted" for="vRate">말 빠르기 <b id="vRateV">${rate}</b></label>
      <input type="range" id="vRate" min="0.7" max="1.2" step="0.05" value="${rate}">
      <label style="display:flex;gap:8px;align-items:center;font-size:14.5px"><input type="checkbox" id="vAuto" ${Y.ui.autoRead ? 'checked' : ''}> 코치의 영어를 자동으로 읽어 주기</label>
      <div class="row"><button class="btn hl" type="button" id="vTest">▶ 들어 보기</button></div></div>`;
    sh.hidden = false;
    sh.querySelectorAll('input[name=vv]').forEach(r => r.onchange = () => { NV.setVoice(vs[+r.value].name); Y.say(TEST); });
    const rr = document.getElementById('vRate'); rr.oninput = () => { document.getElementById('vRateV').textContent = rr.value; if (NV.setRate) NV.setRate(+rr.value); };
    document.getElementById('vAuto').onchange = e => { Y.ui.autoRead = e.target.checked; Y.saveUi(); };
    document.getElementById('vTest').onclick = () => Y.say(TEST);
    document.getElementById('shClose').onclick = () => { sh.hidden = true; };
  };
  const vb = document.getElementById('voiceBtn');
  if (vb) vb.onclick = () => { const sh = document.getElementById('sheet'); if (sh && !sh.hidden) { sh.hidden = true; return; } Y.voicePanel(); };
  if (window.NV) NV.onvoices = () => { const sh = document.getElementById('sheet'); if (sh && !sh.hidden) Y.voicePanel(); };

  /* ---------- 말로 대답하기 ---------- */
  // o = {ta, btn, area, lang:'en-US'|'ko-KR', auto:true면 말이 끝난 뒤 o.done() 자동 호출, ready():보내도 되는지}
  const REC = window.SpeechRecognition || window.webkitSpeechRecognition;
  let blocked = false;
  Y.attachMic = function (o) {
    let rec = null, t = null;
    const ko = /^ko/.test(o.lang || '');
    const bar = () => {
      if (!o.area) return;
      o.area.innerHTML = o.auto && Y.ui.speak ? '<div class="speakbar"><span>🎤 말하기 모드 · 말이 끝나고 2초 뒤 자동으로 보내요</span><button type="button">끄기</button></div>' : '';
      const b = o.area.querySelector('button'); if (b) b.onclick = () => { Y.ui.speak = false; Y.saveUi(); bar(); };
    };
    const guide = () => {
      if (o.auto) { Y.ui.speak = true; Y.saveUi(); }
      if (!o.area) { o.ta.focus(); Y.toast('키보드의 🎤(PC는 Win + H)를 눌러 말해 보세요'); return; }
      o.area.innerHTML = `<div class="guide"><b>🎤 키보드 음성 입력으로 말해요</b>
        <p>이 화면은 보안 때문에 마이크를 직접 켤 수 없어요. 대신 키보드의 음성 입력으로 말하면 글자로 들어가요.</p>
        <p>📱 <b style="font-size:15px">휴대폰</b> 입력칸을 누르고 키보드의 🎤를 눌러 ${ko ? '한국어' : '영어'}로 말해요.${ko ? '' : ' (키보드 언어를 English로 바꾸면 더 정확해요)'}</p>
        <p>💻 <b style="font-size:15px">PC</b> 입력칸을 누르고 <kbd>Win</kbd> + <kbd>H</kbd>를 눌러 말해요.</p>
        ${o.auto ? '<p class="muted">말이 끝나고 2초 동안 조용하면 자동으로 보내요.</p>' : ''}
        <div class="row"><button class="btn sub gok" type="button">알겠어요</button></div></div>`;
      o.area.querySelector('.gok').onclick = bar;
      o.ta.focus();
    };
    o.ta.addEventListener('input', () => {
      clearTimeout(t);
      if (!o.auto || !Y.ui.speak || rec) return;
      if (o.ta.value.trim() && (!o.ready || o.ready())) t = setTimeout(o.done, 2000);
    });
    o.btn.onclick = () => {
      if (rec) { try { rec.stop(); } catch (e) {} return; }
      Y.stopVoice();
      if (!REC || blocked) return guide();
      let heard = '', failed = false;
      try {
        rec = new REC(); rec.lang = o.lang || 'en-US'; rec.interimResults = true; rec.continuous = false;
        rec.onresult = e => { heard = [...e.results].map(r => r[0].transcript).join(' ').trim(); o.ta.value = heard; };
        rec.onerror = e => { failed = true; if (/not-allowed|service-not-allowed|audio-capture/.test(e.error)) { blocked = true; guide(); } else if (e.error === 'no-speech') Y.toast('소리가 안 들렸어요. 🎤를 누르고 다시 말해 보세요.'); };
        rec.onend = () => { rec = null; o.btn.classList.remove('on'); if (!failed && heard && o.auto && (!o.ready || o.ready())) o.done(); };
        rec.start(); o.btn.classList.add('on'); Y.toast('듣고 있어요. ' + (ko ? '한국어' : '영어') + '로 말해 보세요.');
      } catch (e) { rec = null; blocked = true; guide(); }
    };
    Y.recStop = () => { clearTimeout(t); try { rec && rec.abort(); } catch (e) {} };
    bar();
    return {cancel: () => clearTimeout(t), bar};
  };
})();
