import { robotVertical } from './robot-vertical.mjs';
import { civicVertical, defendVertical, missionVertical, recommenderVertical, salesPitchVertical, sortingVertical, traceVertical } from './handcuts.mjs';

// Lesson content for the explainer template (lesson.mjs). Curriculum quotes are word for word from the Ontario
// Ministry site (ellipses mark cuts); [[...]] highlights a phrase. Demo scenes are illustrations of how the lesson
// runs: names, claims and data in them are examples, and say so on screen.

// Shared demo layout: caption beside (16:9) or above (9:16) the illustration.
const demoShell = ({ P, V, hook }, caption, visual) => V
  ? `<div class="scene" style="align-content:start;padding-top:150px;gap:44px">
      <div class="hook"><div class="eyebrow">Free lesson</div><h1>${hook}</h1></div>
      <div class="vis">${visual}</div></div>`
  : `<div class="scene" style="grid-template-columns:0.8fr 1.2fr;align-items:center;gap:70px">
      <div style="display:grid;gap:20px">${caption}</div>
      <div class="vis">${visual}</div></div>`;
const cap = (eyebrow, title, lead, d = 0) => `<div class="eyebrow up">${eyebrow}</div><h2 class="up" style="--d:.2s">${title}</h2>${lead ? `<p class="lead up" style="--d:${0.6 + d}s">${lead}</p>` : ''}`;
const exampleTag = (P) => `<div class="small fade" style="--d:.4s;font:600 ${P ? 24 : 20}px Mono;letter-spacing:.06em;text-transform:uppercase;opacity:.7">Example</div>`;

const DEMO_CSS = ({ C, P }) => `
.vis{display:grid;gap:${P ? 22 : 20}px;align-content:center}
.bins{display:grid;grid-template-columns:1fr 1fr;gap:22px}
.bin{border:3px dashed ${C.ink};border-radius:22px;padding:18px;display:grid;gap:12px;align-content:start;min-height:${P ? 330 : 300}px;background:rgba(255,255,255,.55)}
.bin h4{font:800 ${P ? 32 : 28}px Jakarta;text-align:center}
.acard{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;font:800 ${P ? 30 : 26}px Jakarta}
.acard em{font:600 ${P ? 20 : 17}px Mono;font-style:normal;color:${C.mute};text-transform:uppercase}
.row{display:flex;align-items:center;gap:18px}
.row .paper{flex:1;padding:14px 20px;font:700 ${P ? 30 : 26}px/1.3 Jakarta}
.guess{font:600 ${P ? 24 : 21}px Mono;color:${C.mute}}
.chat{display:grid;gap:14px}
.msg{max-width:88%;padding:16px 22px;border-radius:22px;font:600 ${P ? 30 : 26}px/1.35 Jakarta}
.msg.q{justify-self:end;background:${C.ink};color:#fff;border-bottom-right-radius:6px}
.msg.a{justify-self:start;background:${C.paper};border:3px solid ${C.ink};border-bottom-left-radius:6px}
.msg.a b{display:block;font:700 ${P ? 20 : 17}px Mono;color:${C.copper};text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px}
.tbl{display:grid;gap:10px}
.tr{display:grid;grid-template-columns:1fr auto;gap:16px;align-items:center;padding:12px 16px;border-radius:14px;background:${C.paper};border:2px solid ${C.line}}
.tr span{font:700 ${P ? 28 : 24}px/1.3 Jakarta}
.tr small{display:block;font:600 ${P ? 21 : 18}px Jakarta;color:${C.mute}}
.rule{padding:24px 28px;font:800 ${P ? 36 : 32}px/1.35 Jakarta;background:${C.sage}}
.chart{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;align-items:end;height:${P ? 360 : 330}px;padding:0 20px;border-left:5px solid ${C.ink};border-bottom:5px solid ${C.ink};position:relative}
.bar{border:4px solid ${C.ink};border-bottom:0;border-radius:10px 10px 0 0;background:${C.sage};transform-origin:bottom;animation:grow 1s cubic-bezier(.3,1.2,.5,1) var(--d) both}
@keyframes grow{from{transform:scaleY(0)}}
.xl{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;padding:0 20px;text-align:center;font:700 ${P ? 26 : 22}px Jakarta;color:${C.mute}}
.qs{display:flex;flex-wrap:wrap;gap:12px}
.qs span{padding:12px 18px;border-radius:30px;background:${C.ink};color:#fff;font:700 ${P ? 28 : 24}px Jakarta}
`;


// Debug the Robot Teacher: the floor-grid demo, in two beats (the bug, then the fix).
const PROG_BUG = ['F', 'F', 'F', 'R', 'F', 'F', 'F', 'F'];
const PROG_FIX = ['F', 'F', 'F', 'F', 'R', 'F', 'F', 'F', 'F'];
function robotStage({ P, V, kit }, run, cards, cls, burst) {
  // 16:9: grid beside the cards. 9:16: a big grid with the cards in rows underneath.
  return V
    ? `<style>${run.css}</style><div style="display:grid;gap:26px;justify-items:center">${kit.floor(run.token + burst)}<div class="cards ${cls}" style="grid-template-columns:repeat(3,1fr);width:100%">${cards}</div></div>`
    : `<style>${run.css}</style><div style="display:flex;gap:40px;align-items:center;justify-content:center">${kit.floor(run.token + burst)}<div class="cards ${cls}" style="width:300px">${cards}</div></div>`;
}
const ROBOT_BUG = {
  seconds: 7.5, wSeconds: 7.5, wK: 1, vSeconds: 7.5, vK: 1,
  html: ({ P, V, hook, kit }) => {
    // Vertical: start mid-run, so the BUMP lands within the first second.
    const r = kit.run('bug', PROG_BUG, 0.6, V ? -2.6 : 0.6, 'bugcards');
    const [bx, by] = kit.xy(r.bumped);
    const burst = `<div class="burst pop" style="left:${bx - 20}px;top:${by + 18}px;--d:${(r.end + 0.05).toFixed(2)}s">BUMP!</div>`;
    const stage = robotStage({ P, V, kit }, r, PROG_BUG.map((c) => kit.card(c)).join(''), 'bugcards', burst);
    return V
      ? `<div class="scene" style="align-content:start;padding-top:150px;gap:56px"><div class="hook"><div class="eyebrow">Free lesson · Grade 4 Math</div><h1>${hook}</h1></div>${stage}</div>`
      : `<div class="scene" style="grid-template-columns:auto 1fr;gap:70px;align-items:center">${stage}<div style="display:grid;gap:20px"><div class="eyebrow up">Run it</div><h2 class="up" style="--d:.1s">The robot follows every card exactly.</h2><h2 class="up" style="--d:${(r.end + 0.4).toFixed(2)}s;color:#C4632A">Even the wrong ones.</h2></div></div>`;
  },
  css: ({ V }) => (V ? '' : ''),
};
const ROBOT_FIX = {
  seconds: 8, wSeconds: 8, wK: 1, vSeconds: 7, vK: 0.75,
  html: ({ P, V, kit }) => {
    const r = kit.run('fix', PROG_FIX, 0.42, 2.2, 'fixcards');
    const [cx, cy] = kit.xy(kit.CHARGER);
    const burst = `<div class="burst ok pop" style="left:${cx - 200}px;top:${cy - 100}px;--d:${(r.end + 0.05).toFixed(2)}s">CHARGED ✓</div>`;
    const cards = PROG_FIX.map((c, i) => kit.card(c, i === 3 ? 'newcard' : '')).join('');
    const stage = robotStage({ P, V, kit }, r, cards, 'fixcards', burst);
    const note = `<div class="bubble tail up" style="--d:.2s">The bug was <span class="fill">one FORWARD missing</span>. It made the robot <span class="fill">turn too early</span>.</div>`;
    return V
      ? `<div class="scene" style="align-content:start;padding-top:150px;gap:40px"><div class="eyebrow up">Debug it · C3.2</div>${note}${stage}</div>`
      : `<div class="scene" style="grid-template-columns:auto 1fr;gap:70px;align-items:center">${stage}<div style="display:grid;gap:22px"><div class="eyebrow up">Debug it · C3.2</div>${note}<p class="lead up" style="--d:1.2s">Add the card. Run it again.</p></div></div>`;
  },
  css: () => `.newcard{animation:newc .5s cubic-bezier(.3,1.6,.5,1) calc(1.4s * var(--k,1)) both, lit .45s ease calc(var(--hl) * var(--k,1)) both}@keyframes newc{from{opacity:0;transform:translateX(-120px) scale(.6)}}`,
};

export const LESSONS = {
  'the-toughest-customer': {
    tier: 'build', glyph: 'business', mood: 'bright',
    vhook: "The AI plays a customer who <em>hates your idea.</em>", shareTo: 'business teacher',
    vsteps: ['AI plays a picky customer.', 'Then pitch a real person.', 'Compare. Change one thing.'],
    title: 'The Toughest Customer',
    gradeText: 'Grade 10', subject: 'Business',
    hook: 'Grade 10s ask an AI to play their pickiest customer. Then they pitch a real person and find out what the AI missed.',
    facts: ['2 to 3 classes', 'AI + disclosure', 'AI-productive'],
    courseLine: 'Ontario BEP2O · Launching and Leading a Business',
    expectations: [
      { code: 'C1.3', course: 'BEP2O Launching and Leading a Business', quote: 'use a problem solving process to [[assess and refine their entrepreneurial idea]] and prototype, considering social, economic, environmental, and ethical impacts' },
      { code: 'C1.4', course: 'BEP2O Launching and Leading a Business', quote: 'use a pitch process to [[effectively communicate their entrepreneurial idea to various audiences]] for the purpose of gathering support for a potential entrepreneurial venture' },
    ],
    goal: ['Students use AI to pressure-test a business idea,', 'then [[compare its objections with a real customer’s]] and refine the idea.'],
    time: '2 to 3 classes', stepsTitle: 'Practise on the AI. Learn from a person.',
    steps: ['Write a one-minute pitch, without AI.', 'The AI plays a picky customer. Log its objections.', 'Pitch a real person. Write down what they say.', 'Compare: both, only the AI, only the person.', 'Change one thing and say why.'],
    demo: {
      seconds: 16,
      html: ({ P, V, hook }) => demoShell({ P, V, hook },
        cap('The objection log', 'Two customers. One idea.', 'What did the real person say that the AI never thought of?', 8),
        `${exampleTag(P)}
        <div class="paper up" style="--d:.5s;padding:14px 20px;font-size:${P ? 30 : 26}px"><b>The pitch:</b> “We pack a week of school lunches for busy parents.”</div>
        <div class="tbl">${[['“It costs too much.”', 'The AI said it. So did the parent.', 'y', '✓'], ['“Is the box recyclable?”', 'Only the AI asked.', 'q', '?'], ['“My kid would trade it for chips.”', 'Only the real parent knew.', 'y', '!']].map(([c, s, m, g], i) => `<div class="tr up" style="--d:${2.4 + i * 1.6}s"><span>${c}<small>${s}</small></span><div class="mark ${m} pop" style="--d:${3 + i * 1.6}s">${g}</div></div>`).join('')}</div>
        <div class="bubble tail up" style="--d:9s">“So we let the kids pick one snack.”</div>`),
    },
    human: 'The first idea, the conversation with a real customer, and [[deciding which feedback is worth a change]].',
    skills: ['Pitching an idea', 'Writing a specific prompt', 'Interviewing a customer', 'Weighing feedback', 'Disclosing AI use'],
    why: [
      { b: 'Safe practice', s: 'Students hear the obvious objections from an AI first, before they face a real person.' },
      { b: 'Honest AI use', s: 'Their idea comes first. The prompt and every AI objection go in the log.' },
      { b: 'Real evidence', s: 'The AI is guessing. A real customer isn’t. Students see the difference side by side.' },
    ],
    evidence: { lead: 'The objection log, the disclosure log, and a second pitch:', frame: 'We changed <span class="fill">___</span> because a real customer said <span class="fill">___</span>.' },
    css: (ctx) => DEMO_CSS(ctx),
  },
  'catch-the-bots-sales-pitch': {
    vertical: salesPitchVertical,
    vhook: "Grade 5s catch an AI's <em>sales pitch</em>", shareTo: "Grade 5 teacher",
    vsteps: ["The teacher's chatbot writes three ads.", "Students name every trick.", "Then write an honest one by hand."],
    tier: 'engage', glyph: 'language', mood: 'bright',
    title: 'Catch the Bot’s Sales Pitch',
    gradeText: 'Grade 5', subject: 'Language',
    hook: 'The teacher asks a chatbot to sell a made-up cereal to three audiences. Students catch every trick.',
    facts: ['60 to 75 min', 'Teacher’s chatbot', 'AI-productive'],
    courseLine: 'Ontario Grade 5 Language · Digital media literacy',
    expectations: [
      { code: 'A2.4', course: 'Grade 5 Language', quote: 'demonstrate an understanding of the forms, conventions, and techniques of digital and media texts, [[consider the impact on the audience]], and apply this understanding when analyzing and creating texts' },
      { code: 'A2.5', course: 'Grade 5 Language', quote: 'demonstrate an understanding of the interrelationships between the form, message, and context of texts, [[the intended audience, and the purpose for production]]' },
    ],
    goal: ['Students analyze how AI-written ads [[change their message for different audiences]],', 'then use those techniques honestly in an ad of their own.'],
    time: '60 to 75 minutes', stepsTitle: 'The bot sells. Students see through it.',
    steps: ['The teacher asks a chatbot for three ads.', 'Groups highlight every persuasive trick.', 'Who is it for? What does it leave out?', 'Each student draws an honest ad by hand.', 'The class writes one rule for fair ads.'],
    demo: {
      seconds: 16,
      html: ({ P, V, hook }) => demoShell({ P, V, hook },
        cap('Name the trick', 'Same cereal. Three pitches.', 'Then: what did every ad leave out?', 8),
        `${exampleTag(P)}
        <div class="msg a up" style="--d:.5s;max-width:100%"><b>Chatbot · ad for kids</b>Every kid is eating Glow-Crunch. The most fun breakfast in the universe!</div>
        <div class="tbl">${[['Every kid is eating it', 'Bandwagon', 'q', '!'], ['Most fun in the universe', 'Exaggeration', 'q', '!'], ['Sugar? Price? Ingredients?', 'Never mentioned', 'n', '✗']].map(([c, s, m, g], i) => `<div class="tr up" style="--d:${2.4 + i * 1.6}s"><span>${c}<small>${s}</small></span><div class="mark ${m} pop" style="--d:${3 + i * 1.6}s">${g}</div></div>`).join('')}</div>
        <div class="paper rule up" style="--d:9s;font-size:${P ? 30 : 26}px">Class rule: a fair ad tells you what you need to decide.</div>`),
    },
    human: 'Spotting the techniques, [[deciding what each ad leaves out]], and writing an honest ad of their own.',
    skills: ['Analysing media techniques', 'Identifying audience and purpose', 'Persuasive writing', 'Judging AI output'],
    why: [
      { b: 'Safe', s: 'The teacher runs the chatbot. Grade 5s judge what it makes; they never use it alone.' },
      { b: 'Real', s: 'Kids meet persuasive media every day. Now they can name the tricks.' },
      { b: 'Lasting', s: 'An AI will change its message to fit whoever is listening. So will every ad.' },
    ],
    evidence: { lead: 'Highlighted ads with every technique named, and a hand-drawn honest ad:', frame: 'The ad for <span class="fill">___</span> used <span class="fill">___</span>, and left out <span class="fill">___</span>.' },
    css: DEMO_CSS,
  },
  'debug-the-robot-teacher': {
    tier: 'learn', glyph: 'math', mood: 'bright',
    vhook: 'Teach Grade 4 coding &amp; AI literacy with <em>zero screens</em>', shareTo: 'Grade 4 teacher',
    vsteps: ['Tape a 6 × 6 grid on the floor.', 'Groups write code on cards.', 'The teacher is the robot. Find the bug.'],
    title: 'Debug the Robot Teacher',
    gradeText: 'Grade 4', subject: 'Math',
    hook: 'The teacher becomes a robot that does exactly what the code says. No screens.',
    facts: ['45 to 60 min', 'No screens', 'AI-resistant'],
    courseLine: 'Ontario Grade 4 Mathematics · C3 Coding',
    expectations: [
      { code: 'C3.1', course: 'Grade 4 Mathematics', quote: 'solve problems and create computational representations of mathematical situations by [[writing and executing code]], including code that involves sequential, concurrent, repeating, and nested events' },
      { code: 'C3.2', course: 'Grade 4 Mathematics', quote: 'read and alter existing code, including code that involves sequential, concurrent, repeating, and nested events, and [[describe how changes to the code affect the outcomes]]' },
    ],
    goal: ['Students write and fix code with [[sequences, repeats and nested repeats]],', 'and learn that a program only does what a person told it to.'],
    time: '45 to 60 minutes', stepsTitle: 'Set up in five minutes',
    steps: ['Tape a 6 × 6 grid on the floor.', 'Add a charging station and a few chairs.', 'Groups write code on cards.', 'The teacher plays the robot, exactly.', 'Swap one card. Find the bug. Explain it.'],
    demo: ROBOT_BUG,
    demo2: ROBOT_FIX,
    vertical: robotVertical,
    human: 'Writing the code, finding the bug, and [[explaining what the change did]].',
    skills: ['Sequencing steps in order', 'Repeats and nested repeats', 'Finding and fixing bugs', 'Explaining cause and effect', 'Working as a team'],
    why: [
      { b: 'Concrete', s: 'Every step walks across the floor, so cause and effect is impossible to miss.' },
      { b: 'Visible', s: 'No device. All the thinking happens out loud, where you can assess it.' },
      { b: 'Foundational', s: 'Every program is a list of human decisions. AI is made by people too.' },
    ],
    evidence: { lead: 'Each group’s final code cards, and one sentence:', frame: 'The bug was <span class="fill">___</span>. It made the robot <span class="fill">___</span>.' },
  },

  'ex-sorting-machine': {
    vertical: sortingVertical,
    vhook: "Teach Grade 2 <em>AI literacy</em> with a game and zero screens", shareTo: "Grade 2 teacher",
    vsteps: ["A student plays the Machine.", "The class teaches it with labelled cards.", "Then come the tricky ones."],
    tier: 'learn', glyph: 'science', mood: 'calm',
    title: 'Teach the Sorting Machine',
    gradeText: 'Grades 2–3', subject: 'Science',
    hook: 'One student plays a machine that can only learn from the examples the class shows it.',
    facts: ['30 min', 'No screens', 'AI-resistant'],
    courseLine: 'Ontario Grade 2 Science and Technology',
    expectations: [{ code: 'B2.1', course: 'Grade 2 Science and Technology', quote: '[[compare physical characteristics of various animals]], including characteristics that are constant and those that change' }],
    goal: ['Students understand that AI [[learns from examples]] people give it,', 'and that it gets confused by things it has never seen.'],
    time: '30 minutes', stepsTitle: 'A game, not a worksheet',
    steps: ['A student plays the Machine, back to the class.', 'The class shows labelled cards: “has fur” or “no fur”.', 'The Machine sorts new cards with no label.', 'Save the tricky ones for last.', 'Ask: why did the Machine get it wrong?'],
    demo: {
      seconds: 15,
      html: ({ P, V, hook }) => demoShell({ P, V, hook },
        cap('The game', 'It only knows the examples we show it.', 'Then the class tests it with animals it has never seen.', 6),
        `<div class="bins">
          <div class="bin"><h4>Has fur</h4>${['Bear', 'Cat', 'Rabbit'].map((a, i) => `<div class="paper acard drop" style="--d:${0.5 + i * 0.5}s">${a}<em>labelled</em></div>`).join('')}</div>
          <div class="bin"><h4>No fur</h4>${['Frog', 'Fish', 'Snake'].map((a, i) => `<div class="paper acard drop" style="--d:${0.75 + i * 0.5}s">${a}<em>labelled</em></div>`).join('')}</div>
        </div>
        <div class="row up" style="--d:5.5s"><div class="paper">Whale <span class="guess">· Machine guesses: has fur</span></div><div class="mark n pop" style="--d:6.6s">✗</div></div>
        <div class="row up" style="--d:7.6s"><div class="paper">Fluffy bird <span class="guess">· Machine guesses: has fur</span></div><div class="mark n pop" style="--d:8.7s">✗</div></div>
        <div class="bubble tail up" style="--d:10s">“It never saw a whale. It needed more examples!”</div>`),
    },
    human: 'Choosing the examples and [[explaining the Machine’s mistakes]]. That explanation is the learning.',
    skills: ['Comparing characteristics', 'Sorting and classifying', 'Explaining reasoning', 'Asking good questions'],
    why: [
      { b: 'Playful', s: 'A game with a classmate as the machine. Seven-year-olds can play it and argue about it.' },
      { b: 'No screens', s: 'AI is the topic, not a tool. Nothing to log into, nothing to supervise.' },
      { b: 'Foundational', s: 'An AI is only as good as its examples, and a person is always behind the machine.' },
    ],
    evidence: { lead: 'Students say, in their own words:', frame: 'The Machine got <span class="fill">the whale</span> wrong because <span class="fill">it never saw one</span>.' },
    css: DEMO_CSS,
  },

  'ex-be-the-recommender': {
    vertical: recommenderVertical,
    vhook: "Build a <em>recommendation algorithm</em> by hand in Grade 6 math", shareTo: "Grade 6 teacher",
    vsteps: ["Survey the class.", "Write the rule on paper.", "Find who it fails."],
    tier: 'engage', glyph: 'math', mood: 'focus',
    title: 'Be the Recommender',
    gradeText: 'Grades 5–7', subject: 'Math',
    hook: 'Students build a recommendation rule by hand, test it on classmates, then find who it fails.',
    facts: ['1 to 2 hours', 'No screens', 'AI-resistant'],
    courseLine: 'Ontario Grade 6 Mathematics · Data',
    expectations: [
      { code: 'D1.2', course: 'Grade 6 Mathematics', quote: '[[collect qualitative data]]… to answer questions of interest about a population, and organize the sets of data as appropriate' },
      { code: 'D1.6', course: 'Grade 6 Mathematics', quote: 'analyse different sets of data… [[challenging preconceived notions, and drawing conclusions]], then make convincing arguments and informed decisions' },
    ],
    goal: ['Students understand how a recommendation system [[turns data into suggestions]],', 'and who it leaves out.'],
    time: '1 to 2 hours', stepsTitle: 'Build the algorithm by hand',
    steps: ['Survey the class: five books or games each.', 'Groups write a rule on paper.', 'Test it on three classmates.', 'Find the classmate it served worst.', 'Explain why the data led there.'],
    demo: {
      seconds: 15,
      html: ({ P, V, hook }) => demoShell({ P, V, hook },
        cap('The rule', 'Every suggestion comes from data and a rule someone chose.', 'So who does the rule leave out?', 7),
        `${exampleTag(P)}
        <div class="paper rule up" style="--d:.5s">If you liked <span class="fill">a dragon book</span>, you will like <span class="fill">another fantasy series</span> because <span class="fill">both have magic</span>.</div>
        <div class="tbl">${[['Classmate 1', 'Loved it', 'y'], ['Classmate 2', 'Liked it', 'y'], ['Classmate 3', 'Only reads sports comics', 'n']].map(([n, r, m], i) => `<div class="tr up" style="--d:${2.2 + i * 1.1}s"><span>${n}<small>${r}</small></span><div class="mark ${m} pop" style="--d:${2.7 + i * 1.1}s">${m === 'y' ? '✓' : '✗'}</div></div>`).join('')}</div>
        <div class="bubble tail up" style="--d:7.5s">“Our survey had almost no sports fans, so our rule never learned what they like.”</div>`),
    },
    human: 'Writing the rule and [[explaining who it fails]].',
    skills: ['Collecting and organizing data', 'Drawing conclusions from data', 'Testing a rule', 'Thinking about fairness'],
    why: [
      { b: 'Familiar', s: 'Every student has been recommended a video or a game. Now they build the machine behind it.' },
      { b: 'Teacher-led', s: 'No open AI tools. The data is the class’s own and the rule is on paper, inside the teacher’s limits.' },
      { b: 'Critical', s: 'Finding who the rule fails turns a math lesson into a lesson about fairness in data.' },
    ],
    evidence: { lead: 'The rule, the results table, and the group’s explanation:', frame: 'Our rule failed <span class="fill">a sports fan</span> because our data <span class="fill">had almost none</span>.' },
    css: DEMO_CSS,
  },

  'ex-mission-control-bot': {
    vertical: missionVertical,
    vhook: "Grade 6s catch an AI <em>being confidently wrong</em>", shareTo: "Grade 6 teacher",
    vsteps: ["The teacher plants two errors.", "Check every answer.", "Write the trust rules."],
    tier: 'engage', glyph: 'science', mood: 'bright',
    title: 'Catch Mission Control',
    gradeText: 'Grade 6', subject: 'Science',
    hook: 'The teacher plants two errors in a space chatbot. Pairs check every answer to catch them.',
    facts: ['1 to 2 hours', 'Teacher’s chatbot', 'AI-productive'],
    courseLine: 'Ontario Grade 6 Science and Technology · Space',
    expectations: [{ code: 'E2.1', course: 'Grade 6 Science and Technology', quote: '[[identify components of the solar system]], including the Sun, Earth and other planets, natural satellites, comets, asteroids, and meteoroids, and describe their main physical characteristics' }],
    goal: ['Students hunt for errors planted in an AI tool,', 'and learn that [[a confident answer is not always a correct one]].'],
    time: '1 to 2 hours', stepsTitle: 'Catch the planted errors',
    steps: ['The teacher rigs the bot with two wrong facts.', 'Pairs ask it ten questions.', 'They check every answer in the textbook.', 'Pairs agree on the two planted errors.', 'The class writes three trust rules.'],
    demo: {
      seconds: 16,
      html: ({ P, V, hook }) => demoShell({ P, V, hook },
        cap('Check every answer', 'Confident is not the same as correct.', 'Each answer gets a score: correct, wrong, or couldn’t check.', 8),
        `${exampleTag(P)}
        <div class="chat">
          <div class="msg q up" style="--d:.5s">How many moons does Mars have?</div>
          <div class="row up" style="--d:1.3s"><div class="msg a" style="flex:1"><b>Mission Control</b>Mars has two moons.</div><div class="mark y pop" style="--d:2.4s">✓</div></div>
          <div class="msg q up" style="--d:3.4s">Which planet is the hottest?</div>
          <div class="row up" style="--d:4.2s"><div class="msg a" style="flex:1"><b>Mission Control</b>Jupiter is the hottest planet.</div><div class="mark n pop" style="--d:5.4s">✗</div></div>
          <div class="msg q up" style="--d:6.4s">Our textbook says Venus.</div>
        </div>
        <div class="paper rule up" style="--d:9s;font-size:${P ? 30 : 26}px">Trust rule: if you can’t check it, don’t use it.</div>`),
    },
    human: 'Checking the answers and [[writing the trust rules]].',
    skills: ['Checking facts against sources', 'Asking precise questions', 'Recording evidence', 'Judging when to trust a tool'],
    why: [
      { b: 'Safe', s: 'The teacher set up the bot with a copy-paste prompt. Students never touch an open AI tool.' },
      { b: 'Rigorous', s: 'Every answer is checked against the textbook, so the science still gets learned.' },
      { b: 'Lasting', s: 'Students learn to verify before they ever use open AI tools themselves.' },
    ],
    evidence: { lead: 'A score sheet with the source for each check, and the class trust rules:', frame: 'Mission Control was <span class="fill">wrong</span> about <span class="fill">the hottest planet</span>. We checked <span class="fill">the textbook</span>.' },
    css: DEMO_CSS,
  },

  'ex-defend-your-data': {
    vertical: defendVertical,
    vhook: "Grade 9 science with data <em>no AI has ever seen</em>", shareTo: "Grade 9 science teacher",
    vsteps: ["Measure the schoolyard.", "Graph it by hand.", "Defend it live."],
    tier: 'build', glyph: 'science', mood: 'focus',
    title: 'Defend Your Data, Live',
    gradeText: 'Grade 9', subject: 'Science',
    hook: 'Groups measure their own schoolyard, graph it by hand, and defend their claim live.',
    facts: ['Multi-day', 'No AI in the room', 'AI-resistant'],
    courseLine: 'Ontario SNC1W Science, Grade 9',
    expectations: [
      { code: 'A1.2', course: 'SNC1W Science, Grade 9', quote: '[[apply a scientific experimentation process]] and associated skills to conduct investigations, making connections between their observations and findings and the scientific concepts they are learning' },
      { code: 'B2.4', course: 'SNC1W Science, Grade 9', quote: 'investigate factors and processes, including [[biodiversity, air and water quality, soil health]], and succession, and explain how they contribute to ecosystem sustainability' },
      { code: 'B2.5', course: 'SNC1W Science, Grade 9', quote: 'explain the effects of [[various human activities]] on the dynamic equilibrium of ecosystems' },
    ],
    goal: ['Students collect and interpret [[real local ecosystem data]],', 'and defend their reasoning without AI.'],
    time: 'Multi-day', stepsTitle: 'Data no AI has ever seen',
    steps: ['Measure one indicator at three sites.', 'Graph it by hand, in class.', 'Write one claim.', 'Defend it: five minutes of live questions.'],
    demo: {
      seconds: 15,
      html: ({ P, V, hook }) => demoShell({ P, V, hook },
        cap('Defend it live', 'Their data. Their graph. Their claim.', 'Then the class and the teacher ask the hard questions.', 7),
        `${exampleTag(P)}
        <div class="chart">${[[0.85, 0.6], [0.55, 1.1], [0.25, 1.6]].map(([h, d]) => `<div class="bar" style="height:${h * 100}%;--d:${d}s"></div>`).join('')}</div>
        <div class="xl"><span>Field</span><span>Edge</span><span>Path</span></div>
        <div class="paper rule up" style="--d:3s;font-size:${P ? 32 : 28}px">Our claim: plant cover drops where people walk.</div>
        <div class="qs">${['Why this claim?', 'What else could explain it?', 'What would change your mind?'].map((q, i) => `<span class="pop" style="--d:${5.5 + i * 1.3}s">${q}</span>`).join('')}</div>`),
    },
    human: 'Interpreting data the students collected themselves, and [[defending it out loud]].',
    skills: ['Collecting field data', 'Graphing by hand', 'Making a claim from evidence', 'Defending reasoning out loud'],
    why: [
      { b: 'Real', s: 'No model was in the schoolyard, and no model can take live questions.' },
      { b: 'Observable', s: 'Measured, graphed and defended in the room. The thinking is visible, not just the product.' },
      { b: 'Grown-up', s: 'Grade 9s can use AI elsewhere. Here they prove they can reason without it.' },
    ],
    evidence: { lead: 'The hand-drawn graph, the written claim, and notes on the live defence:', frame: 'Our claim is <span class="fill">___</span>. It would change if <span class="fill">___</span>.' },
    css: DEMO_CSS,
  },

  'fact-check-the-civic-bot': {
    vertical: civicVertical,
    vhook: "Grade 10s <em>fact-check a chatbot</em> on a real local issue", shareTo: "civics teacher",
    vsteps: ["Ask a chatbot about a local issue.", "Check every claim.", "Find who it left out."],
    tier: 'build', glyph: 'social', mood: 'bright',
    title: 'Fact-Check the Civic Bot',
    gradeText: 'Grade 10', subject: 'Civics',
    hook: 'Students ask a chatbot about a real local issue, then catch what it got wrong and who it left out.',
    facts: ['2 to 3 classes', 'Chat AI', 'AI-productive'],
    courseLine: 'Ontario CHV2O Civics and Citizenship',
    expectations: [
      { code: 'C1.5', course: 'CHV2O Civics and Citizenship', quote: 'explain various ways in which people can access information about civic matters, highlighting the importance of [[applying related digital literacy and critical-thinking skills]]…' },
      { code: 'C2.1', course: 'CHV2O Civics and Citizenship', quote: 'analyse a civic issue of personal interest, [[including how it is viewed by different groups]]' },
      { code: 'C2.2', course: 'CHV2O Civics and Citizenship', quote: '[[propose different courses of action]] to address a specific civic issue in order to create positive change in their communities, and assess the merits and effectiveness of each' },
    ],
    goal: ['Students use AI to get a first picture of a local civic issue, [[verify it against primary sources]],', 'and propose action of their own.'],
    time: '2 to 3 classes', stepsTitle: 'AI first. Then the real work.',
    steps: ['Pairs pick a live local issue.', 'They ask a chatbot who wants what.', 'They check every claim against primary sources.', 'They find who the AI left out.', 'They propose two actions and argue which is better.'],
    demo: {
      seconds: 16,
      html: ({ P, V, hook }) => demoShell({ P, V, hook },
        cap('The claim-check', 'Every claim gets a source and a verdict.', 'Then: whose view did the AI leave out?', 8),
        `${exampleTag(P)}
        <div class="msg a up" style="--d:.5s;max-width:100%"><b>Chatbot · a new bike lane on Main Street</b>Council approved the plan. It will remove all parking. Cyclists and drivers are the groups affected.</div>
        <div class="tbl">${[['Council approved the plan', 'Source: council minutes', 'y', '✓'], ['It will remove all parking', 'Source: the city’s report says some', 'n', '✗'], ['Cyclists and drivers are the groups affected.', 'Missing: local businesses spoke at council', 'q', '?']].map(([c, s, m, g], i) => `<div class="tr up" style="--d:${2.4 + i * 1.6}s"><span>${c}<small>${s}</small></span><div class="mark ${m} pop" style="--d:${3 + i * 1.6}s">${g}</div></div>`).join('')}</div>
        <div class="qs">${['Speak at council', 'Run a school survey'].map((q, i) => `<span class="pop" style="--d:${8.6 + i * 0.8}s">${q}</span>`).join('')}</div>`),
    },
    human: 'Checking the claims against sources, [[finding the missing voices]], and choosing what action is worth taking.',
    skills: ['Checking claims against sources', 'Analysing different viewpoints', 'Disclosing AI use', 'Proposing civic action'],
    why: [
      { b: 'Honest', s: 'Grade 10s use AI anyway. Here they use it openly, and disclose how in a log.' },
      { b: 'Rigorous', s: 'The AI gives a fast first picture. The learning is in proving which parts hold up.' },
      { b: 'Civic', s: 'Real local issues and primary sources. They finish with action they could actually take.' },
    ],
    evidence: { lead: 'A claim-check table, a one-page brief, the disclosure log and a reflection:', frame: 'The AI left out <span class="fill">___</span>. We found them in <span class="fill">___</span>.' },
    css: DEMO_CSS,
  },
  'same-data-two-stories': {
    tier: 'build', glyph: 'math', mood: 'bright',
    vhook: "Every number is true. <em>The graph still misleads.</em>", shareTo: 'Grade 8 math teacher',
    vsteps: ['Draw the data fairly.', 'Draw it again so it misleads.', 'Swap. Catch the trick.'],
    title: 'Same Data, Two Stories',
    gradeText: 'Grade 8', subject: 'Math',
    hook: 'Grade 8s draw an honest graph and a misleading one from the same numbers, then catch each other’s tricks.',
    facts: ['60 to 75 min', 'No screens', 'AI-resistant'],
    courseLine: 'Ontario Grade 8 Mathematics · Data',
    expectations: [
      { code: 'D1.6', course: 'Grade 8 Mathematics', quote: 'analyse different sets of data presented in various ways, including in scatter plots and in [[misleading graphs]], by asking and answering questions about the data, challenging preconceived notions, and drawing conclusions …' },
      { code: 'D1.3', course: 'Grade 8 Mathematics', quote: '… display the data in the graphs with proper sources, titles, and labels, and [[appropriate scales]]; and justify their choice of graphs' },
    ],
    goal: ['Students graph one data set [[fairly and then misleadingly]]', 'so they learn to check the axis before they believe a chart.'],
    time: '60 to 75 minutes', stepsTitle: 'One data set. Two graphs.',
    steps: ['Read the “AI summary”. Vote. Then see the numbers.', 'Pairs draw their data fairly, with a headline.', 'Draw it again to mislead. Every number stays true.', 'Swap graphs. Find the trick and name it.', 'Defend the fair graph out loud.'],
    demo: {
      seconds: 16,
      html: ({ P, V, hook }) => {
        const H = P ? 330 : 300;
        const graph = (head, lo, hi, d, tone) => `<div class="gcard up" style="--d:${d}s"><b style="color:${tone}">${head}</b>
          <div class="g2"><i class="top">${hi}</i><i class="bot">${lo}</i>${[96, 100].map((v, i) => `<div class="bar" style="--d:${d + 0.7 + i * 0.3}s;height:${((v - lo) / (hi - lo) * H).toFixed(1)}px"><em>${v}</em></div>`).join('')}</div>
          <div class="g2x"><span>Term 1</span><span>Term 2</span></div></div>`;
        return demoShell({ P, V, hook },
          cap('Spot the trick', 'Same two numbers.', 'One axis starts at 0. The other starts at 95.', 8),
          `${exampleTag(P)}<div class="gpair">${graph('“Popcorn sales soar!”', 95, 101, 0.8, '#C4632A')}${graph('“Popcorn sales up slightly”', 0, 120, 4.2, '#1F3D2C')}</div>
          <div class="bubble tail up" style="--d:9.5s">“The numbers were true. The axis told the story.”</div>`);
      },
    },
    human: 'Drawing both graphs, spotting the trick, and [[explaining out loud why one version is fair]].',
    skills: ['Choosing a graph', 'Setting a fair scale', 'Spotting misleading graphs', 'Writing an honest headline', 'Defending a choice'],
    why: [
      { b: 'Built by hand', s: 'Grid paper and rulers. To mislead with a graph on purpose, you have to understand how it works.' },
      { b: 'No screens', s: 'The “AI summary” is a card the teacher writes. No device is needed.' },
      { b: 'Lasting', s: 'Anyone, or any AI, can make a polished chart. Students learn to check the axis first.' },
    ],
    evidence: { lead: 'Both graphs, their headlines, and the other pair’s note:', frame: 'The trick was <span class="fill">___</span>. The honest headline is <span class="fill">___</span>.' },
    css: (ctx) => DEMO_CSS(ctx) + `
.gpair{display:grid;grid-template-columns:1fr 1fr;gap:${ctx.P ? 26 : 30}px}
.gcard{background:${ctx.C.paper};border:3px solid ${ctx.C.ink};border-radius:22px;padding:20px 22px 16px;display:grid;gap:14px}
.gcard>b{font:800 ${ctx.P ? 28 : 26}px/1.2 Jakarta;min-height:${ctx.P ? 68 : 34}px}
.g2{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:end;height:${ctx.P ? 330 : 300}px;margin-left:46px;padding:0 14px;border-left:4px solid ${ctx.C.ink};border-bottom:4px solid ${ctx.C.ink}}
.g2 i{position:absolute;right:calc(100% + 10px);font:700 ${ctx.P ? 22 : 20}px Mono;font-style:normal}
.g2 i.top{top:-4px}.g2 i.bot{bottom:-10px;color:${ctx.C.copper}}
.g2 .bar em{display:block;text-align:center;font:800 ${ctx.P ? 26 : 24}px Jakarta;padding-top:6px}
.g2x{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-left:46px;padding:0 14px;text-align:center;font:700 ${ctx.P ? 22 : 20}px Jakarta;color:${ctx.C.mute}}`,
  },
  'shrink-the-solar-system': {
    tier: 'build', glyph: 'science', mood: 'calm',
    vhook: "The AI shrank the solar system. <em>Grade 9s checked its math.</em>", shareTo: 'Grade 9 science teacher',
    vsteps: ['Ask AI to scale it to the hallway.', 'Check every distance against NASA.', 'Build it. Walk it.'],
    title: 'Shrink the Solar System',
    gradeText: 'Grade 9', subject: 'Science',
    hook: 'Grade 9s ask an AI to shrink the solar system to fit the hallway, check its math against NASA’s own numbers, then walk it.',
    facts: ['1 to 2 classes', 'AI + disclosure', 'AI-productive'],
    courseLine: 'Ontario SNC1W Science · Earth and Space Science: Space Exploration',
    expectations: [
      { code: 'E2.5', course: 'SNC1W Science', quote: '[[quantify distances in the solar system]] and the universe by applying an understanding of relative distances and sizes and using appropriate units of measure' },
      { code: 'E2.4', course: 'SNC1W Science', quote: 'describe major components of the solar system and the universe and [[compare their characteristics]]' },
      { code: 'A1.1', course: 'SNC1W Science', quote: 'apply a [[scientific research process]] and associated skills to conduct investigations, making connections between their research and the scientific concepts they are learning' },
    ],
    goal: ['Students use AI to draft a scale model of the solar system,', 'then [[verify every distance against a primary source]] and build it.'],
    time: '1 to 2 classes', stepsTitle: 'Draft with AI. Check with NASA. Walk it.',
    steps: ['Guess first: where does Earth go?', 'Ask the chatbot to scale the distances to your hallway.', 'Check each one against NASA’s Planetary Fact Sheet.', 'Fix what’s wrong. Log what the AI did.', 'Tape it out and walk it together.'],
    demo: {
      seconds: 16,
      html: ({ P, V, hook }) => demoShell({ P, V, hook },
        cap('The verification table', 'Every distance. Every source.', 'The AI drafts it. Students prove it.', 8),
        `${exampleTag(P)}
        <div class="paper up" style="--d:.5s;padding:14px 20px;font-size:${P ? 30 : 26}px"><b>The AI's draft:</b> “Space the eight planets evenly down your 30 m hallway.”</div>
        <div class="tbl">${[['Planets evenly spaced', 'NASA fact sheet: the inner planets crowd near the Sun', 'n', '✗'], ['Our scaling: Earth just steps from the Sun', 'Checked against the fact sheet', 'y', '✓'], ['Neptune at the far end', 'Matches the scale we chose', 'y', '✓']].map(([c, s, m, g], i) => `<div class="tr up" style="--d:${2.4 + i * 1.6}s"><span>${c}<small>${s}</small></span><div class="mark ${m} pop" style="--d:${3 + i * 1.6}s">${g}</div></div>`).join('')}</div>
        <div class="bubble tail up" style="--d:9s">“The AI made it look like a poster. The real thing is mostly empty space!”</div>`),
    },
    human: 'Checking each number against the source, doing the scaling, and [[deciding what to trust when the AI and the data disagree]].',
    skills: ['Scaling and units', 'Using a primary data source', 'Checking an AI answer', 'Disclosing AI use', 'Comparing planets'],
    why: [
      { b: 'Real data', s: 'Every distance is checked against NASA’s own fact sheet, not the chatbot’s memory.' },
      { b: 'Honest AI use', s: 'The AI does the first draft. Students log what it did and what they fixed.' },
      { b: 'Unforgettable', s: 'Walking the hallway makes the scale real: the inner planets crowd together, the outer ones are a long walk away.' },
    ],
    evidence: { lead: 'The verification table, the disclosure log, and a photo of the model:', frame: 'The AI said <span class="fill">___</span>. The source showed <span class="fill">___</span>.' },
    css: (ctx) => DEMO_CSS(ctx),
  },
  'test-the-tower': {
    tier: 'learn', glyph: 'science', mood: 'calm',
    vhook: "The computer said squares are strongest. <em>Grade 3s test it.</em>", shareTo: 'Grade 3 teacher',
    vsteps: ['Read the computer’s answer.', 'Build two paper towers.', 'Stack books. Who was right?'],
    title: 'Test the Tower',
    gradeText: 'Grade 3', subject: 'Science',
    hook: 'A “computer” says square towers are strongest. Grade 3s build paper towers and find out for themselves.',
    facts: ['50 to 60 min', 'No screens', 'AI-resistant'],
    courseLine: 'Ontario Grade 3 Science and Technology · Strong and Stable Structures',
    expectations: [
      { code: 'A1.3', course: 'Grade 3 Science and Technology', quote: 'use an engineering design process and associated skills to [[design, build, and test]] devices, models, structures, and/or systems' },
      { code: 'D2.3', course: 'Grade 3 Science and Technology', quote: 'identify the strength of a structure as its ability to support a load and [[describe ways to increase the strength of structures]], including ways to increase the strength of different materials used to build them' },
      { code: 'D2.7', course: 'Grade 3 Science and Technology', quote: 'explain the role of [[struts and ties]] in structures under load' },
    ],
    goal: ['Students build and test paper towers to find out [[what makes a structure strong]],', 'and learn that a confident computer answer is something to test.'],
    time: '50 to 60 minutes', stepsTitle: 'Paper, tape and a stack of books',
    steps: ['Read the “computer’s” answer out loud. Vote.', 'Groups build a square tower and a triangle-braced tower.', 'Predict, then stack books one at a time.', 'Add a strut or a tie to the weaker tower. Test again.', 'Pool the results. Was the computer right?'],
    demo: {
      seconds: 16,
      html: ({ P, V, hook }) => demoShell({ P, V, hook },
        cap('The fair test', 'Same paper. Same tape. Same books.', 'The class checks the claim with its own evidence.', 8),
        `${exampleTag(P)}
        <div class="paper up" style="--d:.5s;padding:14px 20px;font-size:${P ? 30 : 26}px"><b>What the computer said:</b> “Square towers are always the strongest. Triangles are weak.”</div>
        <div class="tbl">${[['Square tower', 'Held 3 books, then leaned and folded', 'n', '✗'], ['Triangle-braced tower', 'Held 7 books and stayed standing', 'y', '✓'], ['Square tower + one strut', 'Held 5 books: stronger than before', 'y', '✓']].map(([c, s, m, g], i) => `<div class="tr up" style="--d:${2.4 + i * 1.6}s"><span>${c}<small>${s}</small></span><div class="mark ${m} pop" style="--d:${3 + i * 1.6}s">${g}</div></div>`).join('')}</div>
        <div class="bubble tail up" style="--d:9s">“The computer sounded sure. Our test says it was wrong!”</div>`),
    },
    human: 'Building, testing and counting, and [[deciding together whether the claim holds up]].',
    skills: ['Designing a fair test', 'Building and testing structures', 'Struts and ties', 'Recording results', 'Questioning a confident claim'],
    why: [
      { b: 'Hands-on', s: 'Paper, tape and books. Every result happens on the desk, where everyone can see it.' },
      { b: 'No screens', s: 'AI is the topic, not a tool. Grade 3s never touch a device.' },
      { b: 'Lasting', s: 'Sounding sure isn’t the same as being right. Testing a claim is the habit they’ll need with AI.' },
    ],
    evidence: { lead: 'Each group’s recording sheet, both towers, and one sentence:', frame: 'The computer said <span class="fill">___</span>. Our test showed <span class="fill">___</span>.' },
    css: (ctx) => DEMO_CSS(ctx),
  },
  'trace-it-by-hand': {
    vertical: traceVertical,
    vhook: "Grade 11s find the bug <em>before the computer does</em>", shareTo: "computer science teacher",
    vsteps: ["Laptops closed. Trace it by hand.", "Write the tests that catch it.", "Defend the fix out loud."],
    tier: 'build', glyph: 'code', mood: 'bright',
    title: 'Trace It by Hand',
    gradeText: 'Grade 11', subject: 'Computer Science',
    hook: 'Laptops closed. Students trace a program on paper, find the bug, and defend the fix out loud.',
    facts: ['75 minutes', 'No AI: on paper', 'AI-resistant'],
    courseLine: 'Ontario ICS3U Introduction to Computer Science',
    expectations: [
      { code: 'A4.4', course: 'ICS3U Introduction to Computer Science', quote: '[[use a tracing technique to understand program flow]] and to identify and correct logic and run-time errors in computer programs' },
      { code: 'A4.5', course: 'ICS3U Introduction to Computer Science', quote: 'demonstrate the ability to [[validate a program using a full range of test cases]]' },
      { code: 'A2.3', course: 'ICS3U Introduction to Computer Science', quote: 'write algorithms with nested structures (e.g., to count elements in an array, calculate a total, [[find highest or lowest value]], or perform a linear search)' },
    ],
    goal: ['Students [[trace program flow by hand]] to find and fix a logic error,', 'then design test cases that would have caught it.'],
    time: '75 minutes', stepsTitle: 'Paper first. Laptops last.',
    steps: ['Pairs get a printed program with one hidden bug.', 'They trace it by hand in a trace table.', 'They mark the line and write the fix.', 'They write test cases that would catch it.', 'Two-minute desk check, out loud. Then they run it.'],
    demo: {
      seconds: 16,
      html: ({ P, V, hook }) => demoShell({ P, V, hook },
        cap('The trace table', 'Every variable. Every step.', 'The loop stops one item early. The trace shows it.', 8),
        `${exampleTag(P)}
        <div class="code paper up" style="--d:.5s"><div>def highest(marks):</div><div>&nbsp;&nbsp;top = marks[0]</div><div class="bugline">&nbsp;&nbsp;for i in range(1, len(marks) - 1):</div><div>&nbsp;&nbsp;&nbsp;&nbsp;if marks[i] &gt; top: top = marks[i]</div><div>&nbsp;&nbsp;return top</div></div>
        <div class="tbl">${[['i = 1 · marks[i] = 85', 'top becomes 85', 'y', '✓'], ['i = 2 · marks[i] = 64', 'top stays 85', 'y', '✓'], ['i = 3 · marks[i] = 91', 'Never runs: returns 85, not 91', 'n', '✗']].map(([c, s, m, g], i) => `<div class="tr up" style="--d:${2.4 + i * 1.6}s"><span>${c}<small>${s}</small></span><div class="mark ${m} pop" style="--d:${3 + i * 1.6}s">${g}</div></div>`).join('')}</div>
        <div class="paper rule up" style="--d:9s;font-size:${P ? 30 : 26}px">Fix: range(1, len(marks)). Test the last item, and an empty list.</div>`),
    },
    human: 'Tracing the program step by step, [[finding the line that causes the error]], and explaining the fix out loud.',
    skills: ['Tracing program flow', 'Finding logic errors', 'Designing test cases', 'Explaining code out loud'],
    why: [
      { b: 'Observable', s: 'Handwritten in class and explained out loud. The thinking is on the page and in the room.' },
      { b: 'Real', s: 'Off-by-one errors are among the most common bugs there are. Now students catch them on paper.' },
      { b: 'Lasting', s: 'AI writes code fast. Reading code you didn’t write, and proving it works, is the skill that lasts.' },
    ],
    evidence: { lead: 'The trace table, the marked line and fix, the test-case sheet, and the desk-check note:', frame: 'The bug was on line <span class="fill">___</span>. The test that catches it is <span class="fill">___</span>.' },
    css: (ctx) => DEMO_CSS(ctx) + `.code{padding:18px 24px;font:600 ${ctx.P ? 26 : 22}px/1.55 Mono;color:${ctx.C.ink}}.code .bugline{background:rgba(196,99,42,.16);border-radius:6px;margin:0 -8px;padding:0 8px}`,
  },
};
