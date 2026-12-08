// Hand-cut 9:16 reels for five lessons, in the Robot Teacher format (see handcut.mjs). Names, claims and data in the
// illustrations are examples and are labelled as such. Curriculum fragments are word for word from the Ministry site.
import { T, hookScene, linesScene, outroScene, proofScene, starburst } from './handcut.mjs';
import { robotKit } from './robot-kit.mjs';

const ticks = (from, n, step, name = 'pop', g = 0.8) => Array.from({ length: n }, (_, i) => [from + i * step, name, g]);

// ---------- Teach the Sorting Machine (Grades 2-3) ----------
export function sortingVertical(ctx) {
  const { C } = ctx;
  const kit = robotKit({ C, P: true });
  const whale = `<svg viewBox="0 0 120 60" width="150" height="75"><path d="M6 34 Q30 6 78 14 Q104 18 108 34 Q100 50 70 52 Q30 56 6 34Z M100 24 L116 8 M100 24 L116 36" fill="${C.sage}" stroke="${C.forest}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="86" cy="28" r="3" fill="${C.forest}"/></svg>`;
  const bin = (label, x, cls = '') => `<div class="abs ${cls}" style="left:${x}px;top:640px;width:400px;height:300px;border:6px dashed ${C.forest};border-radius:30px;background:rgba(255,255,255,.6);display:grid;place-items:start center;padding-top:22px;font:800 46px Jakarta">${label}</div>`;
  const S = [];
  S.push(hookScene(ctx, {
    line1: 'Zero-screen', line2: 'Grade 2 AI literacy', sub: 'A classmate plays the machine. It only knows what you show it.',
    extra: `.binhit{animation:binhit .4s ease ${T}s both}@keyframes binhit{30%{transform:translateY(18px) scale(1.03,.95)}}
.flycard{left:330px;top:40px;animation:fly 1s cubic-bezier(.5,0,.8,.6) .2s both}
@keyframes fly{from{transform:translate(-300px,-60px) rotate(-30deg)}to{transform:translate(-200px,640px) rotate(8deg)}}
.machine{left:560px;top:250px}.machine .sign{position:absolute;left:30px;top:-62px;padding:6px 16px;background:${C.forest};color:${C.oat};font:800 30px Mono;border-radius:8px}`,
    sfx: [[0.25, 'whoosh', 0.6], [T + 0.45, 'twinkle'], [T + 0.8, 'twinkle']],
    stage: `${bin('Has fur', 40, 'binhit')}${bin('No fur', 520)}
      <div class="abs machine"><div class="sign">MACHINE</div>${kit.robotSvg(300)}</div>
      <div class="abs qs3" style="left:540px;top:20px"><span style="left:0;animation-delay:${T + 0.35}s">?</span><span style="left:110px;top:-30px;animation-delay:${T + 0.5}s">?</span><span style="left:210px;animation-delay:${T + 0.65}s">?</span></div>
      <div class="abs flycard pcard2" style="width:340px">${whale}WHALE</div>
      ${starburst(C, 'WRONG!', { x: 40, y: 40, w: 440, fs: 34 })}`,
  }));
  S.push(linesScene(ctx, {
    seconds: 6,
    lines: [['Print animal cards.', 0.1], ['Label them “fur” or “no fur.”', 0.6], ['Pick a classmate.', 1.3], ['They’re the Machine.', 2.6, 'cop']],
    sfx: [...ticks(1.4, 6, 0.18, 'flick')],
    visual: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">${[['Has fur', ['Bear', 'Cat', 'Rabbit']], ['No fur', ['Frog', 'Fish', 'Snake']]].map(([h, a], j) => `<div style="border:5px dashed ${C.forest};border-radius:26px;padding:20px;display:grid;gap:14px;min-height:560px;align-content:start;background:rgba(255,255,255,.55)"><div style="font:800 44px Jakarta;text-align:center">${h}</div>${a.map((n, i) => `<div class="pcard2 drop" style="--d:${1.4 + (i * 2 + j) * 0.18}s;font-size:38px">${n}<small style="margin-left:auto">label</small></div>`).join('')}</div>`).join('')}</div>`,
  }));
  S.push(linesScene(ctx, {
    seconds: 9.4,
    lines: [['Teach it with examples.', 0.1], ['Then test it with ones it’s never seen.', 0.7, 'cop'], ['Ask: why did it get that wrong?', 5.6, 'sub']],
    sfx: [[2.1, 'pop'], [3.1, 'thud', 0.7], [3.9, 'pop'], [4.9, 'thud', 0.7]],
    visual: `<div class="ex fade" style="--d:.4s">Example</div>
      ${[['Whale', 2.0], ['Fluffy bird', 3.8]].map(([n, d]) => `<div class="row2 up" style="--d:${d}s"><div class="pcard2">${n}<small style="margin-left:auto">Machine says: has fur</small></div><div class="mk n pop" style="--d:${d + 1}s">✗</div></div>`).join('')}
      <div class="bubble2 up" style="--d:5.8s">“It never saw a whale. It needed more examples!”</div>`,
  }));
  S.push(linesScene(ctx, {
    seconds: 7,
    lines: [['Add the example it needed.', 0.1], ['Test it again.', 2.2, 'cop']],
    sfx: [[0.9, 'snap', 1.1], [3.2, 'pop'], [4.1, 'chime', 1.1]],
    visual: `<div style="border:5px dashed ${C.forest};border-radius:26px;padding:22px;display:grid;gap:14px;background:rgba(255,255,255,.55)"><div style="font:800 44px Jakarta;text-align:center">No fur</div>${['Frog', 'Fish', 'Snake'].map((n) => `<div class="pcard2" style="font-size:36px;opacity:.45">${n}</div>`).join('')}<div class="pcard2 pop" style="--d:.9s;background:${C.sage}">Whale<small style="margin-left:auto">new example</small></div></div>
      <div class="row2 up" style="--d:3s"><div class="pcard2">Dolphin<small style="margin-left:auto">Machine says: no fur</small></div><div class="mk y pop" style="--d:4s">✓</div></div>`,
  }));
  S.push(proofScene(ctx, { course: 'Ontario Grade 2 Science', codes: [['B2.1', 'compare physical characteristics of various animals']], why: 'No screens. AI is the <em class="hl">topic</em>, not the tool.', truth: 'An AI is only as good as the examples people give it.' }));
  S.push(outroScene(ctx, 'Grade 2 teacher'));
  return S;
}

// ---------- Be the Recommender (Grades 5-7) ----------
export function recommenderVertical(ctx) {
  const { C } = ctx;
  const face = (x, mood, extra = '') => `<div class="abs ${extra}" style="left:${x}px;top:640px;width:250px;height:250px"><svg viewBox="0 0 100 100" width="250" height="250"><circle cx="50" cy="50" r="44" fill="${C.sage}" stroke="${C.forest}" stroke-width="5"/><circle cx="36" cy="42" r="5" fill="${C.forest}"/><circle cx="64" cy="42" r="5" fill="${C.forest}"/><path d="${mood === 'sad' ? 'M34 72 Q50 58 66 72' : 'M34 62 Q50 76 66 62'}" fill="none" stroke="${C.forest}" stroke-width="5" stroke-linecap="round"/></svg></div>`;
  const book = `<svg viewBox="0 0 24 24" width="64" height="64"><path d="M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-6a3 3 0 00-3 3v13a2 2 0 012-2h7z" fill="${C.sage}" stroke="${C.forest}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  const ball = `<svg viewBox="0 0 24 24" width="80" height="80"><circle cx="12" cy="12" r="10" fill="#fff" stroke="${C.forest}" stroke-width="1.8"/><path d="M12 7l3 2.2-1.1 3.6h-3.8L9 9.2z" fill="${C.forest}"/></svg>`;
  const S = [];
  S.push(hookScene(ctx, {
    line1: 'No-screen', line2: 'Recommendation algorithm', sub: 'Grade 6s build one by hand. Then find who it fails.',
    extra: `.tok{width:110px;height:110px;border-radius:24px;background:#fff;border:4px solid ${C.forest};display:grid;place-items:center;left:425px;top:240px}
.t1{animation:t1 .55s cubic-bezier(.4,0,.6,1) .1s both}@keyframes t1{to{transform:translate(-330px,420px)}}
.t2{animation:t2 .5s cubic-bezier(.4,0,.6,1) .55s both}@keyframes t2{to{transform:translate(0,420px)}}
.t3{animation:t3 1.1s cubic-bezier(.4,0,.6,1) ${T - 0.35}s both}@keyframes t3{30%{transform:translate(300px,400px)}55%{transform:translate(260px,330px) rotate(-25deg)}100%{transform:translate(380px,860px) rotate(-120deg);opacity:0}}
.sadhit{animation:binhit .4s ease ${T}s both}@keyframes binhit{30%{transform:translateY(18px) scale(1.06,.92)}}`,
    sfx: [[0.6, 'pop'], [1.05, 'pop'], [T + 0.45, 'twinkle']],
    stage: `<div class="abs pcard2" style="left:110px;top:60px;width:740px;font-size:34px;line-height:1.3">IF YOU LIKED A DRAGON BOOK → YOU’LL LIKE MORE FANTASY</div>
      ${face(70, 'happy')}${face(355, 'happy')}${face(640, 'sad', 'sadhit')}
      <div class="abs" style="left:715px;top:900px">${ball}</div>
      <div class="abs mk y pop" style="left:150px;top:560px;--d:.65s">✓</div><div class="abs mk y pop" style="left:440px;top:560px;--d:1.05s">✓</div>
      <div class="abs tok t1">${book}</div><div class="abs tok t2">${book}</div><div class="abs tok t3">${book}</div>
      ${starburst(C, 'MISS!', { x: 520, y: 250, w: 420, fs: 42 })}`,
  }));
  S.push(linesScene(ctx, {
    seconds: 6,
    lines: [['Survey the class.', 0.1], ['Five favourite books or games each.', 0.6], ['Write a rule on paper.', 1.3], ['You’re the algorithm.', 2.6, 'cop']],
    sfx: ticks(0.8, 9, 0.16, 'tick'),
    visual: `<div class="ex fade" style="--d:.4s">Example survey</div>
      ${[['Fantasy', 9], ['Mystery', 6], ['Graphic novels', 7], ['Sports', 1]].map(([g, n], i) => `<div class="pcard2 up" style="--d:${0.6 + i * 0.35}s;font-size:36px">${g}<span style="margin-left:auto;font:700 40px Mono;letter-spacing:4px;color:${C.copper}">${'|'.repeat(n)}</span></div>`).join('')}
      <div class="pcard2 pop" style="--d:2.4s;background:${C.sage};font-size:34px">Rule: if you liked A, you’ll like B because ___</div>`,
  }));
  S.push(linesScene(ctx, {
    seconds: 9.4,
    lines: [['Test the rule on three classmates.', 0.1], ['Record what happens.', 0.7, 'cop'], ['Then find who it served worst.', 5.4, 'sub']],
    sfx: [[2.0, 'pop'], [2.4, 'tick'], [3.1, 'pop'], [3.5, 'tick'], [4.2, 'pop'], [4.6, 'thud', 0.7], [6.4, 'whoosh', 0.5]],
    visual: `<div class="ex fade" style="--d:.4s">Example</div>
      ${[['Classmate 1', 'Loved it', 'y', '✓'], ['Classmate 2', 'Liked it', 'y', '✓'], ['Classmate 3', 'Only reads sports comics', 'n', '✗']].map(([n, r, m, g], i) => `<div class="row2 up" style="--d:${1.8 + i * 1.1}s"><div class="pcard2" ${i === 2 ? `style="outline:8px solid ${C.copper};outline-offset:6px;animation:pop .1s ease 6.3s both"` : ''}>${n}<small style="margin-left:auto">${r}</small></div><div class="mk ${m} pop" style="--d:${2.3 + i * 1.1}s">${g}</div></div>`).join('')}`,
  }));
  S.push(linesScene(ctx, {
    seconds: 7,
    lines: [['Find out why.', 0.1], ['The data had almost no sports fans.', 1.0, 'cop'], ['Every suggestion comes from data someone chose.', 3.6, 'sub']],
    sfx: [[1.2, 'whoosh', 0.6], [2.2, 'snap', 1.0], [4.4, 'chime', 0.9]],
    visual: `${[['Fantasy', 9], ['Mystery', 6], ['Graphic novels', 7]].map(([g, n]) => `<div class="pcard2" style="font-size:34px;opacity:.4">${g}<span style="margin-left:auto;font:700 38px Mono;letter-spacing:4px">${'|'.repeat(n)}</span></div>`).join('')}
      <div class="pcard2 pop" style="--d:2.1s;font-size:38px;outline:8px solid ${C.copper};outline-offset:6px">Sports<span style="margin-left:auto;font:700 44px Mono;color:${C.copper}">|</span></div>`,
  }));
  S.push(proofScene(ctx, { course: 'Ontario Grade 6 Math', codes: [['D1.2', 'collect qualitative data'], ['D1.6', 'challenging preconceived notions, and drawing conclusions']], why: 'They build the machine behind every “<em class="hl">you might also like</em>”.', truth: 'A recommendation only knows the people in its data.' }));
  S.push(outroScene(ctx, 'Grade 6 teacher'));
  return S;
}

// ---------- Catch Mission Control (Grade 6) ----------
export function missionVertical(ctx) {
  const { C } = ctx;
  const bookSvg = `<svg viewBox="0 0 200 150" width="420" height="315"><rect x="10" y="20" width="180" height="120" rx="12" fill="${C.sage}" stroke="${C.forest}" stroke-width="6"/><rect x="10" y="20" width="26" height="120" rx="8" fill="${C.forest}"/><text x="112" y="74" text-anchor="middle" font-family="Jakarta" font-weight="800" font-size="24" fill="${C.forest}">TEXTBOOK</text><text x="112" y="108" text-anchor="middle" font-family="Jakarta" font-weight="700" font-size="20" fill="${C.forest}">Closest: Mercury</text></svg>`;
  const S = [];
  S.push(hookScene(ctx, {
    line1: 'Grade 6s catch', line2: 'an AI being wrong', sub: 'The teacher’s chatbot sounds sure. The textbook disagrees.',
    extra: '',
    sfx: [[T + 0.15, 'thud', 0.8]],
    stage: `<div class="abs ex" style="left:40px;top:30px">Example</div>
      <div class="abs bubble2" style="left:40px;top:120px;width:880px;font-size:50px"><b>Mission Control</b>Venus is the closest planet to the Sun.</div>
      <div class="abs slam" style="left:270px;top:560px">${bookSvg}</div>
      <div class="abs stamp" style="left:300px;top:390px">WRONG</div>`,
  }));
  S.push(linesScene(ctx, {
    seconds: 6,
    lines: [['The teacher builds the bot.', 0.1], ['Sets its limits.', 0.6], ['Pairs get ten questions.', 1.3], ['And one textbook.', 2.6, 'cop']],
    sfx: [[0.4, 'pop'], [1.0, 'snap', 0.8], ...ticks(1.6, 5, 0.14, 'flick')],
    visual: `<div class="bubble2 pop" style="--d:.4s"><b>Mission Control · teacher’s bot</b>Space unit only. Students use it in class.</div>
      <div class="chip2 pop" style="--d:1s;justify-self:start;background:${C.sage};color:${C.forest}">Teacher limits on</div>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px">${Array.from({ length: 10 }, (_, i) => `<div class="pcard2 drop" style="--d:${1.6 + i * 0.07}s;font-size:30px;justify-content:center">Q${i + 1}</div>`).join('')}</div>`,
  }));
  S.push(linesScene(ctx, {
    seconds: 9.4,
    lines: [['Check every answer.', 0.1], ['Correct, wrong, or couldn’t check.', 0.7, 'cop']],
    sfx: [[1.6, 'pop'], [2.5, 'tick', 1], [3.4, 'pop'], [4.3, 'thud', 0.7], [5.2, 'pop'], [6.1, 'pop', 0.7]],
    visual: `<div class="ex fade" style="--d:.4s">Example</div>
      ${[['Mars has two moons.', 'y', '✓'], ['Venus is the closest planet to the Sun.', 'n', '✗'], ['There may be ice under Mars’s surface.', 'q', '?']].map(([a, m, g], i) => `<div class="row2 up" style="--d:${1.5 + i * 1.8}s"><div class="bubble2" style="flex:1;font-size:34px"><b>Mission Control</b>${a}</div><div class="mk ${m} pop" style="--d:${2.4 + i * 1.8}s">${g}</div></div>`).join('')}`,
  }));
  S.push(linesScene(ctx, {
    seconds: 7,
    lines: [['Then write the class trust rules.', 0.1]],
    sfx: [[0.9, 'snap', 0.9], [1.9, 'snap', 0.9], [2.9, 'snap', 1.0], [3.4, 'chime', 0.8]],
    visual: `<div class="ex fade" style="--d:.4s">Example rules</div>
      ${['Check names and numbers.', 'Ask it the same thing two ways.', 'If you can’t check it, don’t use it.'].map((r, i) => `<div class="pcard2 pop" style="--d:${0.9 + i}s;font-size:40px;${i === 2 ? `background:${C.sage}` : ''}"><span style="font:800 40px Mono;color:${C.copper}">${i + 1}</span>${r}</div>`).join('')}`,
  }));
  S.push(proofScene(ctx, { course: 'Ontario Grade 6 Science', codes: [['E2.1', 'identify components of the solar system']], why: 'Confident is <em class="hl">not</em> the same as correct.', truth: 'Check before you trust. Every time.' }));
  S.push(outroScene(ctx, 'Grade 6 teacher'));
  return S;
}

// ---------- Defend Your Data, Live (Grade 9) ----------
export function defendVertical(ctx) {
  const { C } = ctx;
  const bars = (heights, d0, w = 180) => heights.map((h, i) => `<div class="abs" style="left:${110 + i * (w + 60)}px;bottom:120px;width:${w}px;height:${h}px;background:${C.sage};border:5px solid ${C.forest};border-bottom:0;border-radius:10px 10px 0 0;transform-origin:bottom;animation:grow .45s cubic-bezier(.3,1.3,.5,1) ${d0 + i * 0.2}s both"></div>`).join('');
  const S = [];
  S.push(hookScene(ctx, {
    line1: 'Grade 9 science', line2: 'no AI has seen', sub: 'Measure the schoolyard. Graph it by hand. Defend it live.',
    extra: `@keyframes grow{from{transform:scaleY(0)}}
.claim{left:60px;top:40px;width:840px;font-size:40px;animation:wob .5s ease ${T}s both}@keyframes wob{25%{transform:rotate(-3deg) translateX(-14px)}55%{transform:rotate(2deg) translateX(10px)}}
.qb{position:absolute;padding:16px 26px;border-radius:30px;background:${C.forest};color:${C.oat};font:800 34px Jakarta}
.qa{left:-400px;top:220px;animation:qa .35s cubic-bezier(.5,0,.9,.6) ${T - 0.3}s both}@keyframes qa{to{transform:translateX(450px)}}
.qb2{right:-420px;top:310px;animation:qb2 .35s cubic-bezier(.5,0,.9,.6) ${T - 0.25}s both}@keyframes qb2{to{transform:translateX(-470px)}}
.qc{left:-420px;top:400px;animation:qa .35s cubic-bezier(.5,0,.9,.6) ${T - 0.2}s both}`,
    sfx: [[0.15, 'tick'], [0.35, 'tick'], [0.55, 'tick']],
    stage: `<div class="abs ex" style="left:60px;top:960px">Example data</div>
      ${bars([380, 250, 120], 0.1)}<div class="abs" style="left:90px;right:90px;bottom:115px;height:6px;background:${C.forest}"></div>
      <div class="abs pcard2 claim">Our claim: plant cover drops where people walk.</div>
      <div class="qb qa">Why this claim?</div><div class="qb qb2">What else explains it?</div><div class="qb qc">What would change your mind?</div>
      ${starburst(C, 'WHY?', { x: 540, y: 470, w: 380, fs: 48 })}`,
  }));
  S.push(linesScene(ctx, {
    seconds: 6,
    lines: [['Pick three sites.', 0.1], ['Measure one thing.', 0.6], ['Plant cover, soil temperature or insects.', 1.3, 'sub'], ['No devices.', 2.6, 'cop']],
    sfx: [[0.5, 'drop'], [0.8, 'drop'], [1.1, 'drop'], ...ticks(1.8, 6, 0.15, 'tick')],
    visual: `<div style="position:relative;height:720px;background:#EFEBDF;border-radius:26px;overflow:hidden">${[['Field', 120, 140], ['Edge', 520, 300], ['Path', 260, 470]].map(([n, x, y], i) => `<div class="abs drop" style="--d:${0.5 + i * 0.3}s;left:${x}px;top:${y}px;display:grid;justify-items:center;gap:8px"><svg viewBox="0 0 24 24" width="110" height="110"><path d="M12 22s7-7.2 7-12a7 7 0 00-14 0c0 4.8 7 12 7 12z" fill="${C.copper}" stroke="${C.forest}" stroke-width="1.6"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg><span class="chip2">${n}</span></div>`).join('')}</div>`,
  }));
  S.push(linesScene(ctx, {
    seconds: 9.4,
    lines: [['Graph it by hand, in class.', 0.1], ['Write one claim.', 3.4, 'cop']],
    sfx: [[1.2, 'tick'], [1.45, 'tick'], [1.7, 'tick'], [3.8, 'snap', 1.0]],
    extra: `@keyframes grow{from{transform:scaleY(0)}}`,
    visual: `<div class="ex fade" style="--d:.4s">Example data</div>
      <div style="position:relative;height:620px">${bars([480, 320, 150], 1.1, 200)}<div class="abs" style="left:80px;right:80px;bottom:115px;height:6px;background:${C.forest}"></div><div class="abs" style="left:110px;bottom:50px;display:flex;gap:60px;font:700 34px Jakarta;color:${C.mute}"><span style="width:200px;text-align:center">Field</span><span style="width:200px;text-align:center">Edge</span><span style="width:200px;text-align:center">Path</span></div></div>
      <div class="pcard2 pop" style="--d:3.7s;font-size:38px;background:${C.sage}">Our claim: plant cover drops where people walk.</div>`,
  }));
  S.push(linesScene(ctx, {
    seconds: 7,
    lines: [['Then defend it. Live.', 0.1], ['Five minutes of questions from the class.', 0.8, 'sub']],
    sfx: [[1.4, 'pop'], [2.2, 'pop'], [3.0, 'pop'], ...ticks(3.6, 3, 1, 'tick', 0.6)],
    visual: `<div class="pcard2 pop" style="--d:.2s;justify-self:center;font:800 120px Mono;padding:20px 50px">5:00</div>
      ${['Why this claim?', 'What else could explain it?', 'What would change your mind?'].map((q, i) => `<div class="chip2 pop" style="--d:${1.4 + i * 0.8}s;justify-self:${['start', 'center', 'end'][i]};font-size:40px">${q}</div>`).join('')}`,
  }));
  S.push(proofScene(ctx, { course: 'Ontario Grade 9 Science (SNC1W)', codes: [['A1.2', 'apply a scientific experimentation process'], ['B2.4', 'biodiversity, air and water quality, soil health']], why: 'Measured, graphed and defended <em class="hl">in the room</em>.', truth: 'No model has seen this data. Only students can explain it.' }));
  S.push(outroScene(ctx, 'Grade 9 science teacher'));
  return S;
}

// ---------- Fact-Check the Civic Bot (Grade 10) ----------
export function civicVertical(ctx) {
  const { C } = ctx;
  const doc = `<svg viewBox="0 0 160 200" width="320" height="400"><path d="M10 10h100l40 40v140H10z" fill="#fff" stroke="${C.forest}" stroke-width="6" stroke-linejoin="round"/><path d="M110 10v40h40" fill="none" stroke="${C.forest}" stroke-width="6"/><text x="80" y="90" text-anchor="middle" font-family="Jakarta" font-weight="800" font-size="20" fill="${C.forest}">COUNCIL</text><text x="80" y="114" text-anchor="middle" font-family="Jakarta" font-weight="800" font-size="20" fill="${C.forest}">MINUTES</text><path d="M30 140h100M30 160h80" stroke="${C.sage}" stroke-width="8" stroke-linecap="round"/></svg>`;
  const S = [];
  S.push(hookScene(ctx, {
    line1: 'Grade 10s', line2: 'fact-check a chatbot', sub: 'A real local issue. Real sources. Real gaps.',
    sfx: [[T + 0.15, 'thud', 0.8]],
    stage: `<div class="abs ex" style="left:40px;top:30px">Example issue</div>
      <div class="abs bubble2" style="left:40px;top:110px;width:880px;font-size:50px"><b>Chatbot · bike lane on Main Street</b>It will remove all parking.</div>
      <div class="abs slam" style="left:320px;top:520px">${doc}</div>
      <div class="abs stamp" style="left:300px;top:390px">WRONG</div>`,
  }));
  S.push(linesScene(ctx, {
    seconds: 6,
    lines: [['Pick a live local issue.', 0.1], ['Ask a chatbot who wants what.', 0.6], ['Paste the answer in.', 1.3], ['Now check it.', 2.6, 'cop']],
    sfx: [[0.5, 'drop'], [1.2, 'pop'], [1.9, 'snap', 0.8]],
    visual: `<div class="ex fade" style="--d:.4s">Example</div>
      <div class="chip2 drop" style="--d:.5s;justify-self:start">Main Street bike lane</div>
      <div class="bubble2 pop" style="--d:1.2s;font-size:36px"><b>Chatbot</b>Council approved the plan. It will remove all parking. Cyclists and drivers are the groups affected.</div>`,
  }));
  S.push(linesScene(ctx, {
    seconds: 9.4,
    lines: [['Every claim gets a source.', 0.1], ['And a verdict.', 0.7, 'cop']],
    sfx: [[1.6, 'pop'], [2.4, 'tick', 1], [3.4, 'pop'], [4.2, 'thud', 0.7], [5.2, 'pop'], [6.0, 'pop', 0.8]],
    visual: `<div class="ex fade" style="--d:.4s">Example</div>
      ${[['Council approved the plan', 'Source: council minutes', 'y', '✓'], ['It will remove all parking', 'The city’s report says some', 'n', '✗'], ['Only cyclists and drivers are affected', 'Missing: local businesses', 'q', '?']].map(([c, s, m, g], i) => `<div class="row2 up" style="--d:${1.5 + i * 1.8}s"><div class="pcard2" style="display:grid;gap:6px;font-size:34px">${c}<small>${s}</small></div><div class="mk ${m} pop" style="--d:${2.3 + i * 1.8}s">${g}</div></div>`).join('')}`,
  }));
  S.push(linesScene(ctx, {
    seconds: 7,
    lines: [['Find who it left out.', 0.1], ['Then propose two actions.', 2.4, 'cop']],
    sfx: [[0.9, 'snap', 1.0], [3.2, 'pop'], [3.8, 'pop'], [4.6, 'chime', 0.8]],
    visual: `<div class="pcard2 pop" style="--d:.9s;font-size:38px;outline:8px solid ${C.copper};outline-offset:6px">Local businesses spoke at council</div>
      <div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:20px"><span class="chip2 pop" style="--d:3.2s;font-size:40px">Speak at council</span><span class="chip2 pop" style="--d:3.8s;font-size:40px;background:${C.sage};color:${C.forest}">Run a school survey</span></div>`,
  }));
  S.push(proofScene(ctx, { course: 'Ontario Grade 10 Civics (CHV2O)', codes: [['C1.5', 'applying related digital literacy and critical-thinking skills'], ['C2.1', 'including how it is viewed by different groups'], ['C2.2', 'propose different courses of action']], why: 'AI gives the first draft. Students <em class="hl">prove</em> what holds up.', truth: 'A chatbot’s answer is a starting point, not a source.' }));
  S.push(outroScene(ctx, 'civics teacher'));
  return S;
}
