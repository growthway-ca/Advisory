// Floor-grid robot kit for the Debug the Robot Teacher demo: tape grid, START, charger, chairs, code cards, and a
// robot token whose moves are simulated from the program and turned into CSS keyframes.
export function robotKit({ C, P, cell }) {
  const CELL = cell ?? (P ? 150 : 100), N = 6, GRID = CELL * N;
  const START = [0, 5], CHARGER = [4, 1], CHAIRS = [[2, 2], [3, 4], [5, 3]];
  const xy = ([x, y]) => [x * CELL, y * CELL];
  const TOK = CELL - 14;

  const robotSvg = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 100 100">
    <rect x="18" y="20" width="64" height="62" rx="16" fill="${C.sage}" stroke="${C.ink}" stroke-width="5"/>
    <rect x="28" y="32" width="44" height="28" rx="8" fill="#fff" stroke="${C.ink}" stroke-width="4"/>
    <circle cx="41" cy="46" r="5" fill="${C.ink}"/><circle cx="59" cy="46" r="5" fill="${C.ink}"/>
    <path d="M42 69h16" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>
    <path d="M50 20V9" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="8" r="6" fill="${C.copper}" stroke="${C.ink}" stroke-width="4"/></svg>`;
  const chair = `<svg viewBox="0 0 100 100" width="${CELL - 26}" height="${CELL - 26}"><rect x="16" y="14" width="68" height="20" rx="7" fill="${C.copper}" stroke="${C.ink}" stroke-width="5"/><rect x="16" y="40" width="68" height="40" rx="9" fill="${C.copper}" stroke="${C.ink}" stroke-width="5"/><path d="M22 80v12M78 80v12" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/></svg>`;
  const charger = `<svg viewBox="0 0 100 100" width="${CELL - 22}" height="${CELL - 22}"><rect x="14" y="26" width="66" height="48" rx="10" fill="${C.sage}" stroke="${C.ink}" stroke-width="5"/><rect x="80" y="40" width="8" height="20" rx="3" fill="${C.ink}"/><path d="M50 32 L38 52 h12 l-4 16 l16 -22 h-12 l4 -14z" fill="${C.ink}"/></svg>`;

  const css = `
.floor{position:relative;width:${GRID}px;height:${GRID}px;background:#EFEBDF;border-radius:10px;flex:none}
.tape{position:absolute;background:${C.ink};opacity:.8;border-radius:3px}
.tape.h{left:-3px;width:${GRID + 6}px;height:6px}.tape.v{top:-3px;height:${GRID + 6}px;width:6px}
.obj{position:absolute;width:${CELL}px;height:${CELL}px;display:grid;place-items:center}
.start{position:absolute;width:${CELL}px;height:${CELL}px;display:grid;place-items:center;font:700 ${P ? 24 : 20}px Mono;color:${C.ink};background:${C.sage};border:4px dashed ${C.ink};border-radius:8px}
.token{position:absolute;left:0;top:0;width:${TOK}px;height:${TOK}px;transform-origin:${TOK / 2}px ${TOK / 2}px}
.nose{position:absolute;left:50%;top:-13px;margin-left:-12px;border:12px solid transparent;border-bottom:15px solid ${C.ink};border-top:0}
.cards{display:grid;gap:${P ? 10 : 9}px;align-content:start}
.ccard{--hl:999s;display:flex;align-items:center;gap:12px;padding:${P ? '13px 16px' : '10px 14px'};border-radius:14px;background:#fff;border:1px solid rgba(31,61,44,.12);box-shadow:0 1px 1px rgba(31,61,44,.05),0 8px 18px -10px rgba(31,61,44,.28);font:600 ${P ? 22 : 19}px Mono;letter-spacing:.06em;color:${C.ink};animation:lit .45s ease calc(var(--hl) * var(--k,1)) both}
.ccard svg{width:22px;height:22px;fill:none;stroke:${C.copper};stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@keyframes lit{0%{background:#fff}30%{background:${C.sage};transform:translateX(8px)}100%{background:#F2F7EA;transform:none}}
.burst{position:absolute;z-index:4;font:800 ${P ? 46 : 40}px Jakarta;color:#fff;background:${C.copper};border:4px solid ${C.ink};border-radius:16px;padding:8px 18px;transform:rotate(-8deg);white-space:nowrap}
.burst.ok{background:${C.ink};color:${C.sage}}`;

  const CARD = { F: ['FORWARD', 'M12 20V4M5 11l7-7 7 7'], R: ['TURN RIGHT', 'M5 20v-8a5 5 0 015-5h9M15 3l4 4-4 4'] };
  const card = (k, cls = '', style = '') => `<div class="ccard ${cls}" style="${style}"><svg viewBox="0 0 24 24"><path d="${CARD[k][1]}"/></svg>${CARD[k][0]}</div>`;

  function floor(extra = '') {
    const lines = [];
    for (let i = 0; i <= N; i++) lines.push(`<div class="tape h" style="top:${i * CELL - 3}px"></div><div class="tape v" style="left:${i * CELL - 3}px"></div>`);
    const [sx, sy] = xy(START), [cx, cy] = xy(CHARGER);
    return `<div class="floor">${lines.join('')}<div class="start" style="left:${sx}px;top:${sy}px">START</div>
      <div class="obj" style="left:${cx}px;top:${cy}px">${charger}</div>
      ${CHAIRS.map(([x, y]) => `<div class="obj" style="left:${x * CELL}px;top:${y * CELL}px">${chair}</div>`).join('')}${extra}</div>`;
  }

  function simulate(prog) {
    const states = [{ pos: [...START], dir: 0, card: -1 }];
    let [x, y] = START, dir = 0, bumped = null;
    prog.forEach((k, i) => {
      if (bumped) return;
      if (k === 'R') dir += 90;
      else {
        const r = (dir * Math.PI) / 180, nx = x + Math.round(Math.sin(r)), ny = y - Math.round(Math.cos(r));
        if (CHAIRS.some(([a, b]) => a === nx && b === ny)) { bumped = [nx, ny]; states.push({ pos: [x, y], dir, card: i, bump: true }); return; }
        x = nx; y = ny;
      }
      states.push({ pos: [x, y], dir, card: i });
    });
    return { states, bumped };
  }

  // A token that walks the program: `name` keyframes, `step` s per card, starting at t0 (seconds, before --k scaling).
  function run(name, prog, step, t0, cls) {
    const { states, bumped } = simulate(prog);
    const total = Math.max(step, (states.length - 1) * step);
    const f = [];
    states.forEach((s, i) => {
      const [px, py] = xy(s.pos);
      if (s.bump) {
        const r = (s.dir * Math.PI) / 180;
        f.push(`${((((i - 0.5) * step) / total) * 100).toFixed(3)}%{transform:translate(${px + 7 + Math.sin(r) * 18}px,${py + 7 - Math.cos(r) * 18}px) rotate(${s.dir}deg)}`);
      }
      f.push(`${i === states.length - 1 ? 100 : (((i * step) / total) * 100).toFixed(3)}%{transform:translate(${px + 7}px,${py + 7}px) rotate(${s.dir}deg)}`);
    });
    const hl = states.slice(1).map((s, i) => `.${cls} .ccard:nth-child(${s.card + 1}){--hl:${(t0 + i * step + step * 0.15).toFixed(2)}s}`).join('');
    return {
      css: `@keyframes ${name}{${f.join('')}}${hl}`,
      token: `<div class="token" style="animation:${name} calc(${total}s * var(--k,1)) linear calc(${t0}s * var(--k,1)) both"><div class="nose"></div>${robotSvg(TOK)}</div>`,
      end: t0 + total,
      bumped,
    };
  }

  return { CELL, GRID, CHARGER, xy, css, card, floor, run, robotSvg };
}
