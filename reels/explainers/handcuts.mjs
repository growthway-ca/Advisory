// Hand-cut 9:16 reels for five lessons in the premium Growthway style (handcut.mjs). Each episode has its own hook
// mechanic. Names, claims and data in the illustrations are examples and are labelled; curriculum fragments are word
// for word from the Ministry site. Series numbers follow the release order (Robot Teacher is #01).
import { EASE, beatScene, bigWord, hairlines, hookScene, ico, outroScene, proofScene, verdict } from './handcut.mjs';

const card = (inner, { d = 0, cls = '', style = '' } = {}) => `<div class="paper2 rise ${cls}" style="--d:${d}s;${style}">${inner}</div>`;
const vrow = ({ t, s, v, label, d, hi }, C) => card(`<div class="vrow"><div><span class="t">${t}</span><span class="s">${s}</span></div>${verdict(v, label, d + 0.7)}</div>`, { d, style: hi ? `box-shadow:inset 6px 0 0 ${C.copper},0 14px 34px -14px rgba(31,61,44,.22)` : '' });
const chat = (who, msg, d, extra = '') => card(`<div class="chat2"><div class="who"><b>${ico('chat', 20, '#DCEAC9', 2)}</b>${who}</div><div class="msg">${msg}</div></div>`, { d, style: extra });
const doc = (src, lines, d, cls = 'slidein') => `<div class="paper2 ${cls}" style="--d:${d}s"><div class="docc"><div class="src">${ico('doc', 24)}${src}</div>${lines}</div></div>`;
const bars = (n) => Array.from({ length: n }, (_, i) => `<div class="bar" style="width:${[92, 78, 86, 64][i % 4]}%"></div>`).join('');

// ---------- #02 Fact-Check the Civic Bot (Grade 10) ----------
export function civicVertical(ctx) {
  const { C } = ctx;
  const n = 2, T = 1.35;
  return [
    hookScene(ctx, {
      n, seconds: 4.2, kicker: 'Grade 10 Civics · CHV2O', line1: 'Fact-check', line2: 'the chatbot', sub: 'A real local issue. Real sources. Real gaps.',
      sfx: [[0.55, 'paper', 0.8], [T, 'hit', 1.0], [T + 0.05, 'click', 0.8]],
      extra: `.civ .st{position:absolute;left:46px;right:46px}`,
      stage: `<div class="punch civ" style="--t:${T}s;position:absolute;inset:0">
        <div class="st ex" style="top:40px">Example issue · Main Street bike lane</div>
        <div class="st" style="top:90px">${chat('Chatbot', 'It will remove <span class="strike" style="--d:' + T + 's">all parking</span>.', 0.05)}</div>
        <div class="st" style="top:420px">${doc('City report · Main Street', `${bars(2)}<div class="line"><span class="hl2" style="--d:${T - 0.2}s">Some street parking will be removed.</span></div>${bars(2)}`, 0.45)}</div>
        ${hairlines(520, 300, T)}${bigWord('WRONG.', { x: 40, y: 740, t: T + 0.05, size: 190 })}</div>`,
    }),
    beatScene(ctx, {
      n, seconds: 5.6, lines: [['Pick a live local issue.', 0.05], ['Ask a chatbot who wants what.', 0.25], ['Then check every claim.', 0.45, true]],
      sfx: [[0.8, 'click', 0.6], [1.0, 'click', 0.5], [1.2, 'click', 0.5], [2.2, 'paper', 0.7]],
      visual: `<div class="ex fadein" style="--d:.6s">Example</div>
        ${card(`<div style="padding:26px 30px;font:500 28px/1.5 Mono;color:#1F3D2C"><span style="color:#C4632A">&gt;</span> Summarize the Main Street bike lane debate. Who supports it, who opposes it, and why?</div>`, { d: 0.7 })}
        ${chat('Chatbot', '<span style="font-size:34px;line-height:1.35">Council approved the plan. It will remove all parking. Cyclists and drivers are the groups affected.</span>', 2.0)}`,
    }),
    beatScene(ctx, {
      n, seconds: 9, lines: [['Every claim gets a source.', 0.05], ['And a verdict.', 0.3, true]],
      sfx: [[1.2, 'paper', 0.5], [1.9, 'click', 0.9], [3.0, 'paper', 0.5], [3.7, 'hit', 0.5], [4.8, 'paper', 0.5], [5.5, 'click', 0.9]],
      visual: `<div class="ex fadein" style="--d:.6s">Example</div>
        ${vrow({ t: 'Council approved the plan.', s: 'Source: council minutes', v: 'y', label: 'Correct', d: 1.2 }, C)}
        ${vrow({ t: 'It will remove all parking.', s: 'City report says some', v: 'n', label: 'Wrong', d: 3.0 }, C)}
        ${vrow({ t: 'Cyclists and drivers are the groups affected.', s: 'Missing: local businesses', v: 'q', label: 'Missing', d: 4.8, hi: true }, C)}`,
    }),
    beatScene(ctx, {
      n, seconds: 6.6, label: ['Missing perspectives', 0.1], lines: [['Find who it left out.', 0.2], ['Then propose action.', 2.6, true]],
      sfx: [[0.8, 'paper', 0.7], [1.4, 'swell', 0.5], [3.2, 'click', 0.8], [3.6, 'click', 0.8], [4.2, 'chime', 0.6]],
      visual: `${doc('Council minutes · delegations', `${bars(1)}<div class="line"><span class="hl2" style="--d:1.5s">Local business owners spoke against the plan.</span></div>${bars(2)}`, 0.7)}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px">${card(`<div style="padding:26px;font:700 34px/1.2 Jakarta;color:#1F3D2C">Speak at council</div>`, { d: 3.1 })}${card(`<div style="padding:26px;font:700 34px/1.2 Jakarta;color:#1F3D2C">Run a school survey</div>`, { d: 3.5 })}</div>`,
    }),
    proofScene(ctx, { n, course: 'Ontario Grade 10 Civics (CHV2O)', codes: [['C1.5', 'applying related digital literacy and critical-thinking skills'], ['C2.1', 'including how it is viewed by different groups'], ['C2.2', 'propose different courses of action']], why: 'AI gives the first draft. Students <span class="hl2" style="--d:3s">prove</span> what holds up.', truth: 'A chatbot’s answer is a starting point, not a source.' }),
    outroScene(ctx, 'civics teacher'),
  ];
}

// ---------- #03 Be the Recommender (Grades 5-7) ----------
export function recommenderVertical(ctx) {
  const { C } = ctx;
  const n = 3, T = 1.5;
  const av = (x, letter, tagline, d) => `<div class="abs rise" style="--d:${d}s;position:absolute;left:${x}px;top:560px;width:260px;display:grid;justify-items:center;gap:14px">
    <div style="width:150px;height:150px;border-radius:50%;background:${C.sage};border:1px solid rgba(31,61,44,.15);display:grid;place-items:center;font:800 64px Jakarta;color:${C.forest}">${letter}</div>
    <div style="font:500 19px/1.3 Mono;letter-spacing:.08em;text-transform:uppercase;color:${C.mute};text-align:center">${tagline}</div></div>`;
  const path = (x2, d, cls = '') => `<path class="draw ${cls}" style="--d:${d}s" d="M476 250 C 476 380, ${x2} 400, ${x2} 545" fill="none" stroke="${C.forest}" stroke-width="3" stroke-dasharray="6 9"/>`;
  return [
    hookScene(ctx, {
      n, seconds: 4.4, kicker: 'Grade 6 Math · Data', line1: 'Who did the', line2: 'algorithm forget?', sub: 'Grade 6s build a recommender by hand. Then they test it.',
      sfx: [[0.55, 'click', 0.6], [0.95, 'click', 0.6], [T, 'hit', 0.9], [T + 0.1, 'click', 0.8]],
      extra: `.draw{stroke-dashoffset:400;animation:draw .5s ${EASE} var(--d) both}@keyframes draw{from{stroke-dashoffset:400;opacity:0}to{stroke-dashoffset:0;opacity:1}}`,
      stage: `<div class="punch" style="--t:${T}s;position:absolute;inset:0">
        <div style="position:absolute;left:46px;right:46px;top:44px">${card(`<div style="padding:26px 30px;display:grid;gap:10px"><span class="tag"><i></i>The rule · example</span><span style="font:700 36px/1.25 Jakarta;color:${C.forest}">If you liked a dragon book, you’ll like more fantasy.</span></div>`, { d: 0 })}</div>
        <svg style="position:absolute;inset:0" width="952" height="1000">${path(180, 0.3)}${path(476, 0.7)}${path(772, T - 0.25)}</svg>
        ${av(50, 'A', 'Fantasy fan', 0.1)}${av(346, 'B', 'Reads everything', 0.15)}${av(642, 'C', 'Sports comics only', 0.2)}
        <div style="position:absolute;left:115px;top:800px">${verdict('y', 'Match', 0.75)}</div><div style="position:absolute;left:410px;top:800px">${verdict('y', 'Match', 1.15)}</div><div style="position:absolute;left:715px;top:800px">${verdict('n', 'Miss', T)}</div>
        ${hairlines(772, 640, T, 10)}${bigWord('MISS.', { x: 40, y: 850, t: T + 0.05, size: 150 })}</div>`,
    }),
    beatScene(ctx, {
      n, seconds: 6, lines: [['Survey the class.', 0.05], ['Write the rule on paper.', 0.25], ['You’re the algorithm.', 0.45, true]],
      extra: `.meter{height:16px;border-radius:8px;background:#ECE8DD;overflow:hidden}.meter i{display:block;height:100%;border-radius:8px;background:${C.forest};transform-origin:left;animation:grow .9s ${EASE} var(--d) both}@keyframes grow{from{transform:scaleX(0)}}`,
      sfx: [[0.9, 'swell', 0.5], [1.0, 'click', 0.4], [1.2, 'click', 0.4], [1.4, 'click', 0.4], [1.6, 'click', 0.4]],
      visual: `<div class="ex fadein" style="--d:.6s">Example survey · favourite books and games</div>
        ${card(`<div style="padding:30px;display:grid;gap:26px">${[['Fantasy', 0.9], ['Mystery', 0.62], ['Graphic novels', 0.74], ['Sports', 0.08]].map(([g, w], i) => `<div style="display:grid;grid-template-columns:260px 1fr;gap:20px;align-items:center"><span style="font:700 34px Jakarta;color:${C.forest}">${g}</span><div class="meter"><i style="width:${w * 100}%;--d:${1 + i * 0.2}s;${g === 'Sports' ? `background:${C.copper}` : ''}"></i></div></div>`).join('')}</div>`, { d: 0.7 })}`,
    }),
    beatScene(ctx, {
      n, seconds: 8.4, lines: [['Test it on three classmates.', 0.05], ['Record what happens.', 0.3, true]],
      sfx: [[1.2, 'paper', 0.5], [1.9, 'click', 0.9], [2.6, 'paper', 0.5], [3.3, 'click', 0.9], [4.0, 'paper', 0.5], [4.7, 'hit', 0.45]],
      visual: `<div class="ex fadein" style="--d:.6s">Example</div>
        ${vrow({ t: 'Classmate A', s: 'Loved it', v: 'y', label: 'Match', d: 1.2 }, C)}${vrow({ t: 'Classmate B', s: 'Liked it', v: 'y', label: 'Match', d: 2.6 }, C)}${vrow({ t: 'Classmate C', s: 'Only reads sports comics', v: 'n', label: 'Miss', d: 4.0, hi: true }, C)}`,
    }),
    beatScene(ctx, {
      n, seconds: 6.6, label: ['Training data bias', 0.1], lines: [['Find out why.', 0.2], ['Almost no sports fans', 1.0, true], ['in the data.', 1.15, true]],
      sfx: [[0.6, 'swell', 0.6], [2.2, 'click', 0.8], [3.4, 'chime', 0.6]],
      visual: `${card(`<div style="padding:34px;display:grid;grid-template-columns:repeat(4,1fr);gap:26px;align-items:end;height:420px">${[['Fantasy', 0.9], ['Mystery', 0.62], ['Graphic', 0.74], ['Sports', 0.08]].map(([g, h], i) => `<div style="display:grid;gap:14px;justify-items:center;align-self:end"><div style="width:100%;height:${h * 300}px;border-radius:12px 12px 4px 4px;background:${i === 3 ? C.copper : C.sage};${i === 3 ? '' : `border:1px solid rgba(31,61,44,.12)`};transform-origin:bottom;animation:growy .9s ${EASE} ${0.4 + i * 0.15}s both"></div><span style="font:600 20px Mono;letter-spacing:.08em;text-transform:uppercase;color:${C.mute}">${g}</span></div>`).join('')}</div>`, { d: 0.3 })}
        <style>@keyframes growy{from{transform:scaleY(0)}}</style>
        ${card(`<div style="padding:24px 28px;font:500 italic 38px/1.3 Newsreader;color:${C.forest}">Every suggestion comes from data and a rule someone chose.</div>`, { d: 2.2 })}`,
    }),
    proofScene(ctx, { n, course: 'Ontario Grade 6 Math', codes: [['D1.2', 'collect qualitative data'], ['D1.6', 'challenging preconceived notions, and drawing conclusions']], why: 'They build the machine behind every <span class="hl2" style="--d:3s">“you might also like.”</span>', truth: 'A recommendation only knows the people in its data.' }),
    outroScene(ctx, 'Grade 6 teacher'),
  ];
}

// ---------- #04 Defend Your Data, Live (Grade 9) ----------
export function defendVertical(ctx) {
  const { C } = ctx;
  const n = 4, T = 1.45;
  const chart = (d0, h = 460) => `<div style="position:relative;height:${h}px">
      <svg style="position:absolute;inset:0" width="100%" height="${h}"><path class="axis" style="--d:${d0}s" d="M60 20 V${h - 70} H860" fill="none" stroke="${C.forest}" stroke-width="3" stroke-linecap="round"/></svg>
      ${[0.82, 0.55, 0.24].map((v, i) => `<div style="position:absolute;left:${130 + i * 250}px;bottom:72px;width:160px;height:${v * (h - 110)}px;border-radius:14px 14px 3px 3px;background:${C.sage};border:1px solid rgba(31,61,44,.14);transform-origin:bottom;animation:growy .9s ${EASE} ${d0 + 0.3 + i * 0.18}s both"></div><div style="position:absolute;left:${130 + i * 250}px;width:160px;bottom:24px;text-align:center;font:600 20px Mono;letter-spacing:.1em;text-transform:uppercase;color:${C.mute}">${['Field', 'Edge', 'Path'][i]}</div>`).join('')}</div>`;
  const css = `.axis{stroke-dasharray:1400;stroke-dashoffset:1400;animation:axis .9s ${EASE} var(--d) forwards}@keyframes axis{to{stroke-dashoffset:0}}@keyframes growy{from{transform:scaleY(0)}}`;
  return [
    hookScene(ctx, {
      n, seconds: 4, kicker: 'Grade 9 Science · SNC1W', line1: 'No AI', line2: 'in the schoolyard', sub: 'Measure it. Graph it by hand. Defend it live.',
      extra: css,
      sfx: [[0.3, 'click', 0.5], [0.6, 'click', 0.5], [0.9, 'swell', 0.6], [T, 'hit', 0.95]],
      stage: `<div class="punch" style="--t:${T}s;position:absolute;inset:0;padding:44px 46px;display:grid;gap:24px;align-content:start">
        ${card(`<div style="padding:24px 28px;display:grid;gap:8px"><span class="tag"><i></i>Our claim · example data</span><span style="font:700 36px/1.25 Jakarta;color:${C.forest}">Plant cover drops where people walk.</span></div>`, { d: 0 })}
        ${chart(0.1, 440)}
        <div style="display:flex;flex-wrap:wrap;gap:12px">${['Why this claim?', 'What else could explain it?', 'What would change your mind?'].map((q, i) => `<span class="ml rise" style="--d:${0.75 + i * 0.18}s;font-size:20px">${q}</span>`).join('')}</div>
        ${hairlines(700, 120, T, 10)}${bigWord('WHY?', { x: 470, y: 200, t: T + 0.05, size: 150 })}</div>`,
    }),
    beatScene(ctx, {
      n, seconds: 5.6, lines: [['Pick three sites.', 0.05], ['Measure one thing.', 0.25], ['No devices.', 0.45, true]],
      extra: `.route{stroke-dasharray:14 12;stroke-dashoffset:600;animation:route 1.4s ${EASE} 1.2s forwards}@keyframes route{to{stroke-dashoffset:0}}`,
      sfx: [[0.9, 'click', 0.6], [1.15, 'click', 0.6], [1.4, 'click', 0.6], [1.6, 'swell', 0.5]],
      visual: `${card(`<div style="position:relative;height:640px;background:linear-gradient(180deg,#f6f3ea,#eee9dd);border-radius:24px;overflow:hidden">
        <svg style="position:absolute;inset:0" width="100%" height="640"><path class="route" d="M210 170 C 420 160, 600 250, 700 340 S 520 520, 330 490" fill="none" stroke="${C.forest}" stroke-width="3" opacity=".5"/></svg>
        ${[['Field', 160, 90], ['Edge', 650, 260], ['Path', 280, 410]].map(([t, x, y], i) => `<div class="rise" style="--d:${0.9 + i * 0.25}s;position:absolute;left:${x}px;top:${y}px;display:grid;justify-items:center;gap:8px">${ico('pin', 86, C.copper, 1.6)}<span class="ml" style="font-size:20px">${t}</span></div>`).join('')}
        <div style="position:absolute;left:30px;bottom:24px" class="ex">Plant cover · soil temperature · insect counts</div></div>`, { d: 0.6 })}`,
    }),
    beatScene(ctx, {
      n, seconds: 8.4, lines: [['Graph it by hand.', 0.05], ['Write one claim.', 2.9, true]],
      extra: css,
      sfx: [[0.6, 'paper', 0.5], [1.1, 'click', 0.5], [1.3, 'click', 0.5], [1.5, 'click', 0.5], [3.4, 'paper', 0.7]],
      visual: `<div class="ex fadein" style="--d:.6s">Example data</div>${card(chart(0.6, 520), { d: 0.5, style: 'padding:24px' })}
        ${card(`<div style="padding:26px 30px;font:700 38px/1.25 Jakarta;color:${C.forest}"><span class="hl2" style="--d:3.8s">Plant cover drops where people walk.</span></div>`, { d: 3.3 })}`,
    }),
    beatScene(ctx, {
      n, seconds: 6.6, label: ['Human-only evidence', 0.1], lines: [['Then defend it.', 0.2], ['Live, for five minutes.', 0.45, true]],
      extra: `.clock span{position:absolute;inset:0;display:grid;place-items:center;opacity:0;animation:tick 1s steps(1) var(--d) both}.clock span:last-child{animation:tickl .1s steps(1) var(--d) forwards}@keyframes tick{0%{opacity:1}99%{opacity:1}100%{opacity:0}}@keyframes tickl{to{opacity:1}}`,
      sfx: [[0.7, 'click', 0.7], [1.7, 'click', 0.7], [2.7, 'click', 0.7], [1.4, 'paper', 0.4], [2.2, 'paper', 0.4], [3.0, 'paper', 0.4]],
      visual: `${card(`<div class="clock" style="position:relative;height:240px;font:600 150px/1 Mono;color:${C.forest};letter-spacing:.04em">${['5:00', '4:59', '4:58', '4:57'].map((t, i) => `<span style="--d:${0.6 + i}s">${t}</span>`).join('')}</div>`, { d: 0.5 })}
        ${['Why this claim?', 'What else could explain it?', 'What would change your mind?'].map((q, i) => card(`<div style="padding:22px 28px;display:flex;gap:16px;align-items:center;font:700 34px/1.2 Jakarta;color:${C.forest}">${ico('chat', 30, C.copper, 1.8)}${q}</div>`, { d: 1.4 + i * 0.8 })).join('')}`,
    }),
    proofScene(ctx, { n, course: 'Ontario Grade 9 Science (SNC1W)', codes: [['A1.2', 'apply a scientific experimentation process'], ['B2.4', 'biodiversity, air and water quality, soil health'], ['B2.5', 'explain the effects of various human activities']], why: 'Measured, graphed and defended <span class="hl2" style="--d:3s">in the room</span>.', truth: 'No model was in the schoolyard, and no model can take live questions.' }),
    outroScene(ctx, 'Grade 9 science teacher'),
  ];
}

// ---------- #05 Teach the Sorting Machine (Grades 2-3) ----------
export function sortingVertical(ctx) {
  const { C } = ctx;
  const n = 5, T = 1.4;
  const whale = (size = 120, d = 0.1) => `<svg width="${size}" height="${size * 0.62}" viewBox="0 0 120 74" fill="none" stroke="${C.forest}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path class="ln" style="--d:${d}s" d="M8 44 C 14 26, 40 18, 66 22 C 86 25, 96 34, 98 42 L 112 32 L 108 46 L 116 56 L 100 52 C 90 60, 60 64, 36 60 C 20 58, 10 52, 8 44 Z M78 36 h.01 M46 18 c-2 -6 2 -10 0 -14 M46 18 c 4 -5 8 -6 10 -10"/></svg>`;
  const tray = (label, x, d, inner = '', hi = false) => `<div class="rise" style="--d:${d}s;position:absolute;left:${x}px;top:470px;width:410px;height:470px;border-radius:26px;background:rgba(255,255,255,.7);border:1px solid rgba(31,61,44,.12);box-shadow:inset 0 2px 0 rgba(255,255,255,.8)${hi ? `,0 0 0 4px ${C.copper}` : ''}"><div style="padding:24px 26px;border-bottom:1px solid rgba(31,61,44,.08);display:flex;justify-content:space-between;align-items:center"><span style="font:800 40px Jakarta;color:${C.forest}">${label}</span><span class="tag">Tray</span></div>${inner}</div>`;
  const css = `.ln{stroke-dasharray:400;stroke-dashoffset:400;animation:ln 1s ${EASE} var(--d) forwards}@keyframes ln{to{stroke-dashoffset:0}}
.flyin{animation:flyin ${T - 0.25}s cubic-bezier(.55,0,.25,1) .25s both}@keyframes flyin{from{transform:translate(260px,-420px) rotate(-14deg)}to{transform:translate(0,0) rotate(-3deg)}}`;
  return [
    hookScene(ctx, {
      n, seconds: 4, kicker: 'Grade 2 Science · AI literacy', line1: 'The machine', line2: 'gets it wrong', sub: 'A classmate plays an AI that only knows the examples you show it.',
      extra: css,
      sfx: [[0.3, 'swell', 0.6], [T, 'hit', 0.9], [T + 0.05, 'paper', 0.6]],
      stage: `<div class="punch" style="--t:${T}s;position:absolute;inset:0">
        <div class="rise" style="--d:0s;position:absolute;left:46px;top:46px;display:flex;gap:18px;align-items:center"><div style="width:96px;height:96px;border-radius:26px;background:${C.forest};display:grid;place-items:center">${ico('spark', 52, C.sage, 1.6)}</div><div style="display:grid;gap:6px"><span class="tag"><i></i>The machine · a classmate</span><span style="font:700 34px Jakarta;color:${C.forest}">Guess: <span class="hl2" style="--d:${T - 0.1}s">has fur</span></span></div></div>
        ${tray('Has fur', 40, 0.05)}${tray('No fur', 500, 0.1)}
        <div class="flyin" style="position:absolute;left:78px;top:600px">${card(`<div style="padding:22px 26px;display:flex;gap:18px;align-items:center">${whale(130, 0.2)}<span style="font:800 40px Jakarta;color:${C.forest}">Whale</span></div>`, { d: 0 })}</div>
        <div style="position:absolute;left:96px;top:820px">${verdict('n', 'Wrong', T + 0.1)}</div>
        ${hairlines(250, 650, T, 10)}${bigWord('WRONG.', { x: 330, y: 200, t: T + 0.05, size: 120 })}</div>`,
    }),
    beatScene(ctx, {
      n, seconds: 5.6, lines: [['Print animal cards.', 0.05], ['Label fur or no fur.', 0.25], ['A classmate is the Machine.', 0.45, true]],
      sfx: [[0.9, 'paper', 0.5], [1.15, 'paper', 0.5], [1.4, 'paper', 0.5], [1.65, 'paper', 0.5]],
      visual: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">${[['Has fur', ['Bear', 'Cat', 'Rabbit']], ['No fur', ['Frog', 'Fish', 'Snake']]].map(([h, a], j) => card(`<div style="padding:24px;display:grid;gap:14px"><div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid rgba(31,61,44,.08)"><span style="font:800 38px Jakarta;color:${C.forest}">${h}</span><span class="tag">Tray</span></div>${a.map((x, i) => `<div class="rise" style="--d:${0.9 + (i * 2 + j) * 0.13}s;padding:16px 18px;border-radius:14px;background:#FAF8F2;border:1px solid rgba(31,61,44,.08);display:flex;justify-content:space-between;font:700 32px Jakarta;color:${C.forest}">${x}<span class="tag" style="font-size:16px">labelled</span></div>`).join('')}</div>`, { d: 0.6 + j * 0.1 })).join('')}</div>`,
    }),
    beatScene(ctx, {
      n, seconds: 8.4, label: ['Out-of-distribution', 0.1], lines: [['Test it on animals', 0.2], ['it has never seen.', 0.4, true]],
      sfx: [[1.3, 'paper', 0.5], [2.0, 'hit', 0.4], [3.2, 'paper', 0.5], [3.9, 'hit', 0.4], [5.4, 'swell', 0.4]],
      visual: `<div class="ex fadein" style="--d:.6s">Example</div>
        ${vrow({ t: 'Whale', s: 'Machine guess: has fur', v: 'n', label: 'Wrong', d: 1.3 }, C)}${vrow({ t: 'Fluffy bird', s: 'Machine guess: has fur', v: 'n', label: 'Wrong', d: 3.2 }, C)}
        ${card(`<div style="padding:24px 28px;font:500 italic 40px/1.3 Newsreader;color:${C.forest}">“It never saw a whale. It needed more examples.”</div>`, { d: 5.2 })}`,
    }),
    beatScene(ctx, {
      n, seconds: 6.4, lines: [['Add the example it needed.', 0.05], ['Test again.', 2.2, true]],
      extra: css,
      sfx: [[0.8, 'paper', 0.7], [2.8, 'paper', 0.5], [3.5, 'chime', 0.7]],
      visual: `${card(`<div style="padding:24px;display:grid;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid rgba(31,61,44,.08)"><span style="font:800 38px Jakarta;color:${C.forest}">No fur</span><span class="tag">Tray</span></div>${['Frog', 'Fish', 'Snake'].map((x) => `<div style="padding:14px 18px;border-radius:14px;background:#FAF8F2;font:700 30px Jakarta;color:${C.forest};opacity:.45">${x}</div>`).join('')}<div class="rise" style="--d:.8s;padding:16px 18px;border-radius:14px;background:${C.sage};display:flex;align-items:center;gap:16px;font:700 32px Jakarta;color:${C.forest}">${whale(80, 0.9)}Whale<span class="tag" style="margin-left:auto">new example</span></div></div>`, { d: 0.3 })}
        ${vrow({ t: 'Dolphin', s: 'Machine guess: no fur', v: 'y', label: 'Right', d: 2.8 }, C)}`,
    }),
    proofScene(ctx, { n, course: 'Ontario Grade 2 Science', codes: [['B2.1', 'compare physical characteristics of various animals']], why: 'No screens. AI is the <span class="hl2" style="--d:3s">topic</span>, not the tool.', truth: 'An AI is only as good as the examples people give it.' }),
    outroScene(ctx, 'Grade 2 teacher'),
  ];
}

// ---------- #06 Catch Mission Control (Grade 6) ----------
export function missionVertical(ctx) {
  const { C } = ctx;
  const n = 6, T = 1.45;
  return [
    hookScene(ctx, {
      n, seconds: 4.2, kicker: 'Grade 6 Science · Space', line1: 'Catch the', line2: 'planted error', sub: 'The teacher’s bot hides two mistakes. The textbook finds them.',
      sfx: [[0.3, 'click', 0.6], [0.7, 'paper', 0.8], [T, 'hit', 0.95]],
      stage: `<div class="punch" style="--t:${T}s;position:absolute;inset:0;padding:44px 46px;display:grid;gap:22px;align-content:start">
        <div class="ask rise" style="--d:0s">Which planet is the hottest?</div>
        ${chat('Mission Control', '<span class="strike" style="--d:' + T + 's">Jupiter</span> is the hottest planet.', 0.2)}
        ${doc('Textbook · Grade 6 Science', `${bars(1)}<div class="line"><span class="hl2" style="--d:${T - 0.25}s">Venus is the hottest planet.</span></div>${bars(2)}`, 0.6)}
        ${hairlines(250, 360, T, 10)}${bigWord('WRONG.', { x: 30, y: 760, t: T + 0.05, size: 170 })}</div>`,
    }),
    beatScene(ctx, {
      n, seconds: 6, lines: [['Paste our bot prompt.', 0.05], ['It plants two errors.', 0.3, true]],
      sfx: [[0.9, 'click', 0.5], [1.1, 'click', 0.4], [1.3, 'click', 0.4], [1.5, 'click', 0.4], [1.7, 'click', 0.4], [3.6, 'swell', 0.4]],
      visual: `${card(`<div style="padding:30px 32px;display:grid;gap:16px;font:500 27px/1.5 Mono;color:${C.forest}"><span class="tag"><i></i>System prompt · Mission Control</span>
          <span class="rise" style="--d:1s">Grade 6 space unit only. Two sentences per answer.</span>
          <span class="rise" style="--d:1.4s">Include <span class="hl2" style="--d:2s">exactly two factual errors</span>, stated as confidently as the true answers.</span>
          <span class="rise" style="--d:1.8s">Never reveal which ones.</span></div>`, { d: 0.6 })}
        <div class="fadein" style="--d:3.4s;justify-self:start"><span class="ml">${ico('doc', 22, C.sage, 2)}Free on the lesson page</span></div>`,
    }),
    beatScene(ctx, {
      n, seconds: 8.4, lines: [['Pairs check every answer.', 0.05], ['Correct, wrong, or can’t check.', 0.3, true]],
      sfx: [[1.2, 'paper', 0.5], [1.9, 'click', 0.9], [2.8, 'paper', 0.5], [3.5, 'hit', 0.45], [4.4, 'paper', 0.5], [5.1, 'click', 0.8]],
      visual: `<div class="ex fadein" style="--d:.6s">Example answers</div>
        ${vrow({ t: 'Mars has two moons.', s: 'Textbook: yes', v: 'y', label: 'Correct', d: 1.2 }, C)}${vrow({ t: 'Jupiter is the hottest planet.', s: 'Textbook: Venus', v: 'n', label: 'Wrong', d: 2.8, hi: true }, C)}${vrow({ t: 'There may be ice under Mars’s surface.', s: 'Not in our textbook', v: 'q', label: 'Can’t check', d: 4.4 }, C)}`,
    }),
    beatScene(ctx, {
      n, seconds: 6.4, label: ['Verify before you trust', 0.1], lines: [['Write the class trust rules.', 0.2]],
      sfx: [[0.9, 'paper', 0.6], [1.6, 'paper', 0.6], [2.3, 'paper', 0.6], [2.8, 'chime', 0.6]],
      visual: `<div class="ex fadein" style="--d:.5s">Example rules</div>${['Check names and numbers.', 'Ask it the same thing two ways.', 'If you can’t check it, don’t use it.'].map((r, i) => card(`<div style="padding:26px 30px;display:flex;gap:22px;align-items:baseline"><span style="font:600 30px Mono;color:${C.copper}">0${i + 1}</span><span style="font:700 38px/1.25 Jakarta;color:${C.forest}">${i === 2 ? `<span class="hl2" style="--d:3s">${r}</span>` : r}</span></div>`, { d: 0.9 + i * 0.7 })).join('')}`,
    }),
    proofScene(ctx, { n, course: 'Ontario Grade 6 Science', codes: [['E2.1', 'identify components of the solar system']], why: 'Confident is <span class="hl2" style="--d:3s">not</span> the same as correct.', truth: 'Check before you trust. Every time.' }),
    outroScene(ctx, 'Grade 6 teacher'),
  ];
}

// ---------- #07 Catch the Bot's Sales Pitch (Grade 5) ----------
export function salesPitchVertical(ctx) {
  const { C } = ctx;
  const n = 7, T = 1.35;
  const ad = (aud, line, d, hi = '') => card(`<div class="chat2"><div class="who"><b>${ico('chat', 20, '#DCEAC9', 2)}</b>Ad for ${aud}</div><div class="msg" style="font-size:32px;line-height:1.3">${line}</div></div>`, { d, style: hi });
  return [
    hookScene(ctx, {
      n, seconds: 4.2, kicker: 'Grade 5 Language · Media literacy', line1: 'Catch the bot’s', line2: 'sales pitch', sub: 'One cereal. Three audiences. Every trick marked.',
      sfx: [[0.55, 'paper', 0.8], [T, 'hit', 1.0], [T + 0.05, 'click', 0.8]],
      extra: `.sp .st{position:absolute;left:46px;right:46px}`,
      stage: `<div class="punch sp" style="--t:${T}s;position:absolute;inset:0">
        <div class="st ex" style="top:40px">Example product · Glow-Crunch cereal</div>
        <div class="st" style="top:96px">${chat('Chatbot', '<span class="hl2" style="--d:' + (T - 0.25) + 's">Every kid</span> is eating Glow-Crunch. Get yours <span class="hl2" style="--d:' + (T - 0.1) + 's">before it’s gone!</span>', 0.05)}</div>
        <div class="st" style="top:430px;display:flex;gap:14px;flex-wrap:wrap">${verdict('q', 'Bandwagon', T + 0.1)}${verdict('n', 'Urgency', T + 0.3)}</div>
        ${hairlines(520, 300, T)}${bigWord('TRICK.', { x: 40, y: 720, t: T + 0.05, size: 190 })}</div>`,
    }),
    beatScene(ctx, {
      n, seconds: 5.6, lines: [['The teacher runs the chatbot.', 0.05], ['One made-up cereal.', 0.25], ['Three audiences.', 0.45, true]],
      sfx: [[0.8, 'click', 0.6], [1.0, 'click', 0.5], [1.2, 'click', 0.5], [2.2, 'paper', 0.7]],
      visual: `<div class="ex fadein" style="--d:.6s">Example</div>
        ${card(`<div style="padding:26px 30px;font:500 28px/1.5 Mono;color:#1F3D2C"><span style="color:#C4632A">&gt;</span> Write three short ads for Glow-Crunch cereal: one for kids, one for parents, one for grandparents.</div>`, { d: 0.7 })}
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px">${['Kids', 'Parents', 'Grandparents'].map((a, i) => card(`<div style="padding:22px 10px;text-align:center;font:700 30px Jakarta;color:#1F3D2C">${a}</div>`, { d: 2.0 + i * 0.3 })).join('')}</div>`,
    }),
    beatScene(ctx, {
      n, seconds: 8.5, lines: [['Same cereal.', 0.05], ['Three different pitches.', 0.3, true]],
      sfx: [[1.2, 'paper', 0.5], [2.8, 'paper', 0.5], [4.4, 'paper', 0.5], [5.4, 'swell', 0.4]],
      visual: `<div class="ex fadein" style="--d:.6s">Example ads</div>
        ${ad('kids', 'The <span class="hl2" style="--d:2s">most fun</span> breakfast in the universe!', 1.2)}
        ${ad('parents', 'Packed with <span class="hl2" style="--d:3.6s">goodness</span> your family deserves.', 2.8)}
        ${ad('grandparents', 'A taste of the <span class="hl2" style="--d:5.2s">good old days</span>.', 4.4, `box-shadow:inset 6px 0 0 ${C.copper},0 14px 34px -14px rgba(31,61,44,.22)`)}`,
    }),
    beatScene(ctx, {
      n, seconds: 7, label: ['Persuasive techniques', 0.1], lines: [['Name every trick.', 0.2], ['Then: what’s missing?', 2.6, true]],
      sfx: [[0.9, 'click', 0.8], [1.5, 'click', 0.8], [2.1, 'click', 0.8], [3.4, 'hit', 0.5], [4.4, 'chime', 0.6]],
      visual: `${vrow({ t: '“Most fun in the universe”', s: 'Exaggeration', v: 'q', label: 'Trick', d: 0.8 }, C)}
        ${vrow({ t: '“Goodness your family deserves”', s: 'Emotional words', v: 'q', label: 'Trick', d: 1.4 }, C)}
        ${vrow({ t: 'Sugar? Price? Ingredients?', s: 'Never mentioned', v: 'n', label: 'Missing', d: 3.2, hi: true }, C)}`,
    }),
    proofScene(ctx, { n, course: 'Ontario Grade 5 Language', codes: [['A2.4', 'consider the impact on the audience'], ['A2.5', 'the intended audience, and the purpose for production']], why: 'The bot writes the ads. Students <span class="hl2" style="--d:3s">see through</span> them, then write an honest one by hand.', truth: 'An AI will change its message to fit whoever is listening.' }),
    outroScene(ctx, 'Grade 5 teacher'),
  ];
}

// ---------- #08 Trace It by Hand (Grade 11 Computer Science) ----------
// Hook mechanic: a printed program and a handwritten trace table; the last row never runs.
export function traceVertical(ctx) {
  const { C } = ctx;
  const n = 8, T = 1.45;
  const css = `.tr8 .st{position:absolute;left:46px;right:46px}
.code8{padding:26px 30px;font:500 29px/1.6 Mono;color:${C.forest};white-space:pre}
.code8 .k{color:${C.copper}}
.code8 .bug{position:relative;display:inline-block}
.code8 .bug::before{content:'';position:absolute;inset:-4px -6px;border:3px solid ${C.copper};border-radius:12px;transform:scale(.9);opacity:0;animation:ring .5s ${EASE} calc(var(--d,0s) * var(--k,1)) forwards}
@keyframes ring{to{transform:none;opacity:1}}
.tt{display:grid;grid-template-columns:120px 1.25fr 1fr;border-top:1px solid rgba(31,61,44,.18)}
.tt>div{padding:14px 22px;border-bottom:1px solid rgba(31,61,44,.12);font:500 italic 40px/1.1 Newsreader;color:${C.forest}}
.tt .h{font:600 20px/1 Mono;font-style:normal;letter-spacing:.12em;text-transform:uppercase;color:${C.mute};padding-top:18px}
.tt .w{opacity:0;animation:ink .45s ${EASE} calc(var(--d,0s) * var(--k,1)) forwards;clip-path:inset(0 100% 0 0)}
@keyframes ink{to{opacity:1;clip-path:inset(0 0 0 0)}}
.tt .gone{color:${C.copper}}
.diff{padding:24px 30px;display:grid;gap:10px;font:500 30px/1.4 Mono;color:${C.forest}}
.diff .old{opacity:.6}`;
  const code = (d, bugD) => card(`<div class="code8"><span class="k">def</span> highest(marks):
    top = marks[0]
    <span class="k">for</span> i <span class="k">in</span> <span class="bug" style="--d:${bugD}s">range(1, len(marks) - 1)</span>:
        <span class="k">if</span> marks[i] &gt; top:
            top = marks[i]
    <span class="k">return</span> top</div>`, { d });
  const row = (cells, d, cls = '') => cells.map((c) => `<div class="w ${cls}" style="--d:${d}s">${c}</div>`).join('');
  return [
    hookScene(ctx, {
      n, seconds: 4.4, kicker: 'Grade 11 Computer Science · ICS3U', line1: 'Find the bug', line2: 'by hand', sub: 'Laptops closed. Pencil, paper, one sneaky loop.',
      sfx: [[0.5, 'paper', 0.8], [T, 'hit', 1.0], [T + 0.05, 'click', 0.8]],
      extra: css,
      stage: `<div class="punch tr8" style="--t:${T}s;position:absolute;inset:0">
        <div class="st ex" style="top:40px">Example program · marks = [72, 85, 64, 91]</div>
        <div class="st" style="top:90px">${code(0.05, T - 0.15)}</div>
        <div class="st" style="top:470px">${card(`<div style="padding:26px 30px;display:grid;gap:10px"><div class="tag"><i></i>Returns</div><div style="font:800 64px/1 Jakarta;color:${C.forest}"><span class="strike" style="--d:${T}s">85</span> <span style="color:${C.copper}">should be 91</span></div></div>`, { d: 0.5 })}</div>
        ${hairlines(560, 560, T)}${bigWord('BUG.', { x: 40, y: 740, t: T + 0.05, size: 200 })}</div>`,
    }),
    beatScene(ctx, {
      n, seconds: 7.4, lines: [['Laptops closed.', 0.05], ['Trace every step by hand.', 0.3, true]],
      sfx: [[1.0, 'paper', 0.6], [1.8, 'click', 0.5], [2.8, 'click', 0.5], [3.8, 'click', 0.5], [5.0, 'hit', 0.5]],
      extra: css,
      visual: `<div class="ex fadein" style="--d:.5s">Example trace table</div>
        ${card(`<div class="tt"><div class="h">i</div><div class="h">marks[i]</div><div class="h">top</div>
          ${row(['–', '–', '72'], 1.0)}${row(['1', '85', '85'], 1.8)}${row(['2', '64', '85'], 2.8)}
          ${row(['<span class="strike" style="--d:5s">3</span>', '<span class="strike" style="--d:5.1s">91</span>', 'never runs'], 3.8, 'gone')}</div>`, { d: 0.6 })}
        <div class="serif rise" style="--d:5.4s">The loop stops <span class="hl2" style="--d:5.8s">one item early</span>.</div>`,
    }),
    beatScene(ctx, {
      n, seconds: 7.6, lines: [['Then write the tests', 0.05], ['that would catch it.', 0.3, true]],
      sfx: [[1.0, 'paper', 0.5], [1.7, 'click', 0.8], [2.6, 'paper', 0.5], [3.3, 'click', 0.8], [4.2, 'paper', 0.5], [4.9, 'hit', 0.6]],
      extra: css,
      visual: `<div class="ex fadein" style="--d:.5s">Example test cases</div>
        ${vrow({ t: 'Highest mark first: [95, 60, 70]', s: 'Expect 95 · got 95', v: 'y', label: 'Pass', d: 1.0 }, C)}
        ${vrow({ t: 'Highest mark last: [72, 85, 64, 91]', s: 'Expect 91 · got 85', v: 'n', label: 'Fail', d: 2.6 }, C)}
        ${vrow({ t: 'Empty list: [ ]', s: 'marks[0] crashes', v: 'q', label: 'Crash', d: 4.2, hi: true }, C)}`,
    }),
    beatScene(ctx, {
      n, seconds: 7, label: ['Desk check · 2 minutes', 0.1], lines: [['Defend the fix out loud.', 0.2], ['Then laptops open.', 3.4, true]],
      sfx: [[0.9, 'click', 0.6], [2.0, 'paper', 0.7], [2.6, 'chime', 0.5], [4.4, 'swell', 0.5]],
      extra: css,
      visual: `<div class="ask rise" style="--d:.8s">What if the highest mark is the last one?</div>
        ${card(`<div class="diff"><div class="tag"><i></i>The fix</div><div class="old"><span class="strike" style="--d:2.4s">range(1, len(marks) - 1)</span></div><div><span class="hl2" style="--d:2.8s">range(1, len(marks))</span></div></div>`, { d: 1.8 })}
        <div class="serif rise" style="--d:4.4s">The teacher changes one input. The pair traces it <span class="hl2" style="--d:4.9s">live</span>.</div>`,
    }),
    proofScene(ctx, { n, course: 'Ontario Grade 11 Computer Science (ICS3U)', codes: [['A4.4', 'use a tracing technique to understand program flow'], ['A4.5', 'validate a program using a full range of test cases'], ['A2.3', 'find highest or lowest value']], why: 'A tool can run the code. Students <span class="hl2" style="--d:3s">prove</span> they understand it.', truth: 'AI writes code fast. Only someone who can read it can trust it.' }),
    outroScene(ctx, 'computer science teacher'),
  ];
}
