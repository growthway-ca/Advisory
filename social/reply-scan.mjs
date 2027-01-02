// Reply scan for @mattparreira.bsky.social: finds fresh Bluesky posts worth replying to, by keyword and hashtag,
// on the five topics he wants to be known for. Reads only; nothing is posted.
// Usage: node social/reply-scan.mjs [hours=24] [extra keyword …]  → prints a shortlist by topic as JSON.
// Uses Bluesky's public AppView (api.bsky.app), no sign-in. If that host is blocked, fall back to the poster's
// discover call in BRIEF.md.
const hours = Number(process.argv[2]) || 24;
const extra = process.argv.slice(3);
const API = 'https://api.bsky.app/xrpc';
const since = new Date(Date.now() - hours * 3600e3).toISOString();

// Matt's five conversations (Dec. 27, 2026). A post has to be *about* one of these, not just mention a shop:
// `match` is the gate. Nice stories about local shops, holidays and hometowns are out; there's nothing to add to them.
const PILLARS = [
  { pillar: 'hardships of ownership', q: ['"small business owner" exhausted', '"business owner" burnout', '"running a business" hard', '"running a business" lonely',
      '"make payroll"', '"making payroll"', '"cash flow" business owner', '"my first employee"', '"first hire" business', '"hiring" "small business" hard', '"pay myself" business',
      '"personal guarantee" business', '"late payments" business', '"closing my business"', '"shut down my business"', '"as a business owner"', '"owner-operator"', '"raise my prices"', '"wearing all the hats"'],
    match: /\b(payroll|cash ?flow|burn(ed|t)?[- ]?out|exhaust\w*|lonely|overwhelm\w*|pay (myself|yourself)|personal guarantee|late pay\w*|unpaid invoices?|(first|new) (hire|employee)|hir(e|ing)|clos(e|ing) (my|our|the) (business|shop|store|company)|shut(ting)? down|rais(e|ing) (my|our) prices|margins?|overhead|debt|hard(er|est)?|struggl\w*|stress\w*|quit(ting)?|fail(ed|ing|ure)?|risk)\b/i },
  { pillar: 'buying a business', q: ['"buying a business"', '"buy a business"', '"bought a business"', '"bought the business"', '"buy an existing business"', '"acquire a business"', '"acquired a small business"',
      '"entrepreneurship through acquisition"', '"search fund"', '"searcher" acquisition', '"seller financing"', '"vendor take-back"', '"due diligence" "small business"', '"boring business"', '"boring businesses"',
      '"business for sale"', '"took over the business"', '"start or buy" business', '"SBA loan" buy business'],
    match: /\b(buy(ing)?|bought|acquir\w+|acquisition|took over|take over|search fund|searcher|seller financ\w+|vendor take[- ]?back|due diligence|for sale)\b/i },
  { pillar: 'succession and selling', q: ['"succession plan" business', '"succession planning"', '"sell my business"', '"selling my business"', '"sold my business"', '"business owners" retiring', '"silver tsunami"',
      '"no one to take over"', '"family business" "next generation"', '"family business" succession', '"exit plan" business owner', '"employee ownership" business', '"employee-owned" transition', '"retiring owner"', '"retiring owners"'],
    match: /\b(succession|sell(ing)?|sold|exit|retir\w+|take over|taking over|hand(ing)? (it )?(over|down)|next generation|employee[- ]own\w*|successor)\b/i },
  { pillar: 'new tech in old businesses', q: ['"small business" AI adoption', '"small businesses" AI', '"family business" AI', '"small business" automation', '"legacy business" technology', '"old school" business software',
      '"still use paper" business', '"spreadsheets" "small business"', '"digitize" business', '"modernize" "small business"', '"AI" trades business', '"AI" contractors plumbing', '"AI" "business owner"', '"productivity" "small business" canada',
      '"digital adoption" business', '"our CRM" "small business"'],
    match: /\b(AI|automat\w+|software|digit\w+|moderni[sz]\w+|technolog\w+|tech|spreadsheets?|paper|CRM|chatbots?|agents?|tools?|systems?)\b/ },
  { pillar: 'local founder communities', q: ['"startup ecosystem"', '"entrepreneurial ecosystem"', '"startup community"', '"founder community"', '"young entrepreneurs"', '"young entrepreneur"', '"student entrepreneurs"',
      '"youth entrepreneurship"', '"local entrepreneurs"', '"small town" entrepreneurs', '"rural entrepreneurship"', '"economic development" entrepreneurs', '"business incubator"', '"coworking" "small town"',
      '"entrepreneurs" canada talent', '"founders" canada', '"startups" canada leaving', '"brain drain" canada startups', '"mentorship" founders', '"first-time founder"'],
    match: /\b(ecosystem|communit\w+|young (entrepreneur|founder|business|people)\w*|students?|youth|incubator|accelerator|cowork\w*|co-work\w*|mentor\w*|economic development|talent|brain drain|founders?|entrepreneurs?)\b/i },
];
// Adjacent worlds (Matt, Dec. 27, 2026: "adjacent is always good so we expand the niche"). Same insight bar; `bridge` is what
// Matt can add. Tested on a week of posts first. Tried and dropped as noise: "new manager" and "community-owned" (football),
// "quit my job" and "career change" (jokes, personal news), "scope creep" (hobby projects), "micromanage" (family and games), "credit union", farm succession.
const ADJACENT = [
  { pillar: 'adjacent: founders building', bridge: 'finding customers from zero vs. buying a business that already has them',
    q: ['"building in public"', '"solo founder"', '"bootstrapped"', '"first customers"', '"talk to customers"', '"indie hackers"', '"product market fit"'],
    match: /\b(customers?|founders?|bootstrap\w*|clients?|revenue|onboard\w*|sell(ing)?|market fit)\b/i },
  { pillar: 'adjacent: managing people', bridge: 'what happens when the know-how lives in one head; managers as future owners',
    q: ['"middle managers"', '"middle manager"', '"institutional knowledge"', '"bus factor"', '"employee retention"', '"good boss"'],
    match: /\b(managers?|institutional knowledge|bus factor|retention|boss(es)?|staff|team)\b/i },
  { pillar: 'adjacent: AI and early careers', bridge: 'where young people learn judgement if AI does the junior work; small firms as the training ground',
    q: ['"entry-level jobs" AI', '"entry level jobs" AI', '"junior" developers AI', '"AI at work"', '"AI adoption" companies', '"AI" productivity workers'],
    match: /\b(entry[- ]level|juniors?|graduates?|AI at work|AI adoption|productivity|training|workflows?)\b/i },
  { pillar: 'adjacent: who owns it', bridge: 'private equity is often the only buyer who calls; employees, locals and young buyers as the alternative',
    q: ['"private equity" bought', '"private equity" vet', '"private equity" local', '"worker-owned"', '"worker co-op"', '"employee-owned"', '"corporate consolidation"', '"locally owned"'],
    match: /\b(private equity|worker[- ](owned|co-?op)|employee[- ]owned|consolidation|locally owned|bought (out|up|by)|new owners?)\b/i },
  { pillar: 'adjacent: pricing your own work', bridge: 'pricing nerve is an ownership skill; a business that underprices is hard to sell',
    q: ['"undercharging"', '"undercharge"', '"charge more" clients', '"late invoice"', '"unpaid invoice"', '"freelancers" rates', '"freelance" clients pay'],
    match: /\b(undercharg\w*|charg(e|ing)|rates?|invoices?|pric(e|es|ing)|clients?)\b/i },
  { pillar: 'adjacent: old systems', bridge: 'an outdated system is usually a workaround for something nobody wrote down',
    q: ['"legacy systems"', '"legacy system"', '"ERP" implementation', '"fax machine" office', '"technical debt" business', '"the way we\'ve always done it"'],
    match: /\b(legacy systems?|ERP|fax|technical debt|always done it)\b/i },
  { pillar: 'adjacent: restaurants and main streets', bridge: 'thin margins, rent and regulars; what keeps a street full of independent owners',
    q: ['"restaurant owner"', '"opening a restaurant"', '"empty storefronts"', '"downtown" revitalization', '"commercial rent"', '"third places"', '"third place" cafe'],
    match: /\b(restaurants?|storefronts?|downtown|commercial rent|third places?|regulars|landlords?)\b/i },
].map((n) => ({ ...n, adjacent: true }));
// What makes a reply possible: the person argues something, asks something, or describes a real decision or problem.
const ARGUES = /\b(because|should|shouldn't|why|how (do|did|can|to)|instead|problem|the (hard|real|biggest|worst|hardest) (part|thing|problem|reason|mistake)|nobody (tells|talks)|no one (tells|talks)|mistakes?|learned|lesson|realiz\w+|turns out|unpopular|most (people|owners|founders|businesses)|deciding|decided|considering|thinking (about|of)|worth it|regret|wish (i|we)|advice|struggl\w+|vs\.?|rather than|the truth|wrong|need(s)? to)\b/i;
const BIZ = /\b(business(es)?|compan(y|ies)|owners?|ownership|entrepreneur\w*|founders?|startups?|shop|store|firm|contractors?|trades?|clients?|employees?)\b/i;
// Pleasantries and hometown colour: a kind reply is all there is to say, so Matt can like these in the app instead.
const SMALLTALK = /\b(merry christmas|happy (new year|holidays|birthday)|boxing day|gift (card|guide|idea)s?|stocking|shop (local|small)|support (small|local)|small business saturday|thank you (for|to) (all|every|support)|my hometown|so excited|new arrivals?|now open|come (see|visit)|orders? (are )?(open|shipped))\b/i;
// Matt's lane: no politics. Skip anything that reads as a political thread.
const POLITICS = /\b(election|elections|poilievre|carney|trudeau|trump|liberals?|conservatives?|ndp|bloc|maga|tariffs?|parliament|senate|congress|democrats?|republicans?|minister|premier|governments?|housing crisis|ford government|vote|voting|ballot|riding|caucus|israel|gaza|ukraine|russia|putin|iran)\b/i;
const isNoise = (handle, text) => /brid\.gy|news|digest|daily|bot\b/i.test(handle) || !text.trim() || /^https?:\/\/\S+$/.test(text.trim())
  || /(giveaway|promo code|discount code|link in bio|dm me for|crypto|nft|onlyfans|like,? follow|follow and share|seo\b|backlinks?|website development|classified ads|free calculators|grow your business|book a call|dm for)/i.test(text);
// Selling to followers (new prints, shop links, sales) isn't a conversation: keep it out of the top.
const PROMO = /(in my shop|available (now|in|from)|shop is (now )?(open|closed)|ko-?fi|etsy|link in|% off|sale ends|pre-?order|new stock|restock|commissions? (are )?open|check it out|go pick)/i;
const NSFW = /\b(cock|dick|porn|nsfw|nude|horny|sex)\w*/i;
const CANADA = /\b(canada|canadian|ontario|quebec|québec|alberta|manitoba|saskatchewan|nova scotia|new brunswick|newfoundland|pei|yukon|nunavut|northwest territories|bc\b|british columbia|toronto|montreal|vancouver|calgary|edmonton|ottawa|winnipeg|halifax|barrie|hamilton|kitchener|london ont|victoria|regina|saskatoon|sudbury|thunder bay|kingston|moncton|fredericton|st\.? john'?s|charlottetown|whitehorse|yellowknife|iqaluit)\b|🇨🇦/i;
const OWNER = /\b(my|our) (small )?(business|shop|store|bakery|cafe|café|restaurant|salon|studio|company|clinic|garage|farm|practice)\b|\b(i|we) (own|run|started|opened|bought|sold|took over)\b/i;

const get = async (method, params) => {
  const url = new URL(`${API}/${method}`);
  for (const [k, v] of Object.entries(params)) for (const x of [].concat(v)) url.searchParams.append(k, x);
  let r = await fetch(url, { signal: AbortSignal.timeout(15000) });
  // Bluesky search throws the odd 5xx under load; two short retries recover nearly all of them.
  for (let i = 1; i <= 2 && r.status >= 500; i++) { await new Promise((ok) => setTimeout(ok, 800 * i)); r = await fetch(url, { signal: AbortSignal.timeout(15000) }); }
  if (!r.ok) throw new Error(`${method} ${r.status}`);
  return r.json();
};

// 1. Inbox first: replies to Matt's posts, and to his replies in other threads, from the last 3 days that he hasn't answered.
const ME = 'mattparreira.bsky.social';
const inbox = [];
try {
  const { feed = [] } = await get('app.bsky.feed.getAuthorFeed', { actor: ME, limit: 80, filter: 'posts_with_replies' });
  const mine = feed.map((f) => f.post).filter((p) => p.author.handle === ME && (p.replyCount ?? 0) > 0
    && Date.now() - Date.parse(p.record?.createdAt ?? p.indexedAt) < 3 * 864e5);
  for (const post of mine) {
    const { thread } = await get('app.bsky.feed.getPostThread', { uri: post.uri, depth: 2, parentHeight: 0 });
    for (const r of thread?.replies ?? []) {
      if (!r.post || r.post.author.handle === ME) continue;
      if ((r.replies ?? []).some((x) => x.post?.author.handle === ME)) continue; // already answered
      inbox.push({ author: r.post.author.handle, name: r.post.author.displayName ?? '', text: r.post.record?.text ?? '',
        likes: r.post.likeCount ?? 0, uri: r.post.uri, url: `https://bsky.app/profile/${r.post.author.handle}/post/${r.post.uri.split('/').pop()}`,
        on: (post.record?.text ?? '').slice(0, 140), at: r.post.record?.createdAt });
    }
  }
} catch (e) { console.error(`inbox: ${e.message}`); }

// 2. Keyword search.
const found = new Map();
const ANY = { pillar: 'extra', match: /./ };
const jobs = [...PILLARS, ...ADJACENT].flatMap((n) => n.q.map((q) => ({ q, niche: n }))).concat(extra.map((q) => ({ q, niche: ANY })));
const stats = {};
const runOne = async ({ q, niche, sort }) => {
  try {
    // Hashtags go in the tag filter (a bare "#tag" query is rejected).
    const params = q.startsWith('#') ? { q: q.slice(1), tag: q.slice(1) } : { q };
    const { posts = [] } = await get('app.bsky.feed.searchPosts', { ...params, sort, since, limit: 40, lang: 'en' });
    stats[q] = Math.max(stats[q] ?? 0, posts.length);
    for (const p of posts) if (!found.has(p.uri)) found.set(p.uri, { p, via: q, niche });
  } catch (e) { console.error(`search ${q} (${sort}): ${e.message}`); }
};
const todo = jobs.flatMap((j) => ['latest', 'top'].map((sort) => ({ ...j, sort })));
await Promise.all(Array.from({ length: 5 }, async () => { while (todo.length) await runOne(todo.shift()); }));
if (process.env.STATS) console.error(JSON.stringify(stats));

// Follower counts, 25 profiles per call.
const dids = [...new Set([...found.values()].map(({ p }) => p.author.did))];
const followers = new Map();
for (let i = 0; i < dids.length; i += 25) {
  try {
    const { profiles = [] } = await get('app.bsky.actor.getProfiles', { actors: dids.slice(i, i + 25) });
    for (const pr of profiles) followers.set(pr.did, { n: pr.followersCount ?? 0, bio: (pr.description ?? '').slice(0, 160) });
  } catch (e) { console.error(`profiles: ${e.message}`); }
}

const rows = [];
for (const { p, via, niche } of found.values()) {
  const text = p.record?.text ?? '';
  const handle = p.author.handle;
  const at = p.record?.createdAt ?? p.indexedAt;
  if (at < since || handle === 'mattparreira.bsky.social') continue;
  if (POLITICS.test(text) || NSFW.test(text) || isNoise(handle, text)) continue;
  if (PROMO.test(text) || SMALLTALK.test(text)) continue;
  // The gate: about business, about this pillar, and long enough to hold a thought.
  if ((!niche.adjacent && !BIZ.test(text)) || !niche.match.test(text) || text.length < 90) continue;
  // A headline and a link with no words of their own isn't a conversation.
  const own = text.replace(/https?:\/\/\S+|\b[\w-]+\.(com|ca|org|net|io|co)\S*|#\S+/g, '').trim();
  if (own.length < 80) continue;
  const argues = ARGUES.test(own);
  const f = followers.get(p.author.did) ?? { n: 0, bio: '' };
  const ageH = (Date.now() - Date.parse(at)) / 3600e3;
  const replies = p.replyCount ?? 0;
  let score = 0;
  if (argues) score += 4;                         // a claim, decision or problem: something to add to
  if (OWNER.test(text)) score += 3;               // someone speaking from their own business
  if (CANADA.test(text) || CANADA.test(f.bio)) score += 2;
  if (text.includes('?')) score += 1;             // they asked something
  if (own.length > 180) score += 1;               // room for a real thought
  if (!p.record?.reply) score += 1;               // a top-level post, not a reply deep in a thread
  if (replies <= 5) score += 1;                   // early: a reply gets seen
  if ((text.match(/#\w+/g) ?? []).length >= 3) score -= 3; // hashtag stuffing is nearly always marketing
  if (/https?:\/\/|\.(com|ca|io|co)\//.test(text) || p.embed?.external) score -= 1.5; // usually pushing the link
  score += Math.min(3, ((p.likeCount ?? 0) + 2 * (p.repostCount ?? 0) + 2 * replies) / 8); // people are already in it
  const tier = f.n < 1000 ? 'small' : f.n < 10000 ? 'mid' : 'large';
  if (niche.adjacent && !argues) continue;       // wider net, so a firmer gate
  rows.push({ pillar: niche.pillar, bridge: niche.bridge, argues, score: Math.round(score * 10) / 10, tier, followers: f.n, author: handle, name: p.author.displayName ?? '', bio: f.bio,
    age_h: Math.round(ageH * 10) / 10, likes: p.likeCount ?? 0, replies, reposts: p.repostCount ?? 0, is_reply: !!p.record?.reply,
    via, uri: p.uri, url: `https://bsky.app/profile/${handle}/post/${p.uri.split('/').pop()}`, text });
}
rows.sort((a, b) => b.score - a.score);
// Best few per pillar, one per author, so one topic (or one loud account) can't fill the list.
// People worth talking to regularly (checked by hand). Their own posts from the last 72 hours, whatever the keywords.
const WATCH = ['premarcu.bsky.social', 'zolotokrylin.bsky.social', 'rdukes.bsky.social', 'thomasjthompson.bsky.social', 'mendelmatt.bsky.social', 'mapcenter.com', 'bobminhas.bsky.social'];
const watch = [];
await Promise.all(WATCH.map(async (actor) => {
  try {
    const { feed = [] } = await get('app.bsky.feed.getAuthorFeed', { actor, limit: 20, filter: 'posts_no_replies' });
    let n = 0;
    for (const { post: p, reason } of feed) {
      const text = p.record?.text ?? '', at = p.record?.createdAt ?? p.indexedAt;
      if (reason || p.author.handle !== actor || Date.now() - Date.parse(at) > 72 * 3600e3 || text.length < 90 || POLITICS.test(text) || SMALLTALK.test(text) || ++n > 6) continue;
      watch.push({ author: actor, age_h: Math.round((Date.now() - Date.parse(at)) / 360e3) / 10, likes: p.likeCount ?? 0, replies: p.replyCount ?? 0,
        uri: p.uri, url: `https://bsky.app/profile/${actor}/post/${p.uri.split('/').pop()}`, text });
    }
  } catch (e) { console.error(`watch ${actor}: ${e.message}`); }
}));
watch.sort((a, b) => a.age_h - b.age_h);
const seen = new Set(), pillars = {};
for (const r of rows) {
  if (seen.has(r.author)) continue;
  const list = (pillars[r.pillar] ??= []);
  if (list.length < (r.bridge ? 5 : 8)) { list.push(r); seen.add(r.author); }
}
console.log(JSON.stringify({ since, inbox, scanned: found.size, kept: rows.length, watch, pillars }, null, 1));
