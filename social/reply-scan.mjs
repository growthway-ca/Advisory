// Reply scan for @mattparreira.bsky.social: finds fresh Bluesky posts worth replying to, by keyword and hashtag,
// including small accounts (sorted newest first, not by popularity). Reads only; nothing is posted.
// Usage: node social/reply-scan.mjs [hours=6] [extra keyword …]  → prints a ranked shortlist as JSON.
// Uses Bluesky's public AppView (api.bsky.app), no sign-in. If that host is blocked, fall back to the poster's
// discover call in BRIEF.md.
const hours = Number(process.argv[2]) || 6;
const extra = process.argv.slice(3);
const API = 'https://api.bsky.app/xrpc';
const since = new Date(Date.now() - hours * 3600e3).toISOString();

// Owners talking about their own business, plus the Canadian-business conversation. Quoted phrases match exactly.
const QUERIES = [
  '"my small business"', '"our small business"', '"small business owner"', '"small business owners"', '"small business" canada',
  '"small businesses" canada', '"running a business"', '"run a small business"', '"business owners" canada',
  '"family business"', '"selling my business"', '"sell my business"', '"buying a business"', '"bought a business"',
  '"took over the business"', '"new owners"', '"under new ownership"', '"closing our doors"', '"after 30 years"',
  '"after 40 years"', '"retiring" shop owner', 'succession small business', '"main street" businesses', '"shop local"',
  '"local business" canada', '"small town" business', '"rural business"', 'entrepreneur canada', '"self-employed" canada',
  '"my employees"', '"payroll" small business', '"cash flow" small business', '"hiring" small business',
  '"my landlord" shop', '"quit my job" business', '"started my business"', '"opened my shop"', '"opened our" store',
  '#smallbusiness', '#shoplocal', '#smallbiz', '#familybusiness', '#cdnbiz', '#canadianbusiness', '#entrepreneurship',
  ...extra,
];
// Adjacent niches: people outside the business crowd whose world runs on small businesses. Each has a bridge, the
// angle Matt replies from, so the reply still sounds like him. At most 1-2 of these per scan.
const NICHES = [
  { niche: 'trades', bridge: 'who takes over the shop when the tradesperson retires; apprentices as future owners',
    q: ['"my apprentice"', '"skilled trades"', 'electrician apprentice', 'plumber "my own business"', '"red seal"', 'welder shop'],
    match: /\b(apprentice|trades?|electrician|plumb|welder|carpent|mechanic|hvac|red seal|journeyman)\b/i },
  { niche: 'farming', bridge: 'farm succession and the businesses a farm town needs to stay alive',
    q: ['"family farm"', 'farm succession', '"next generation" farm', 'farmers market vendor', '"our farm"'],
    match: /\b(farm|farmer|harvest|barn|cattle|crop|orchard|market vendor)\b/i },
  { niche: 'small towns', bridge: 'what a town loses when its main street businesses close without a buyer',
    q: ['"small town" canada', '"my hometown"', '"main street" closing', '"downtown" storefronts empty', 'rural canada'],
    match: /\b(small town|hometown|main street|downtown|rural|village|storefront)\b/i },
  { niche: 'co-ops and employee ownership', bridge: 'employees or the community buying the business as a succession route',
    q: ['"employee ownership"', '"worker co-op"', '"co-operative" business', '"employee-owned"', '"community owned"'],
    match: /\b(employee[- ]own|co-?op|cooperative|worker[- ]own|community[- ]own)/i },
  { niche: 'career changers', bridge: 'buying an existing business as the alternative to starting from zero',
    q: ['"quit my job" to start', '"career change" 40', '"leave corporate"', '"second career"', '"laid off" start a business'],
    match: /\b(quit my job|career change|second career|laid off|corporate|side hustle|burn(ed|t) out)\b/i },
  { niche: 'working parents', bridge: 'building or owning a business around a young family (Matt\'s own life)',
    q: ['"working parent" business', '"working dad"', '"mompreneur" OR "dadpreneur"', '"parental leave" business', '"daycare" small business'],
    match: /\b(parent|dad|mom|mum|kids|daycare|parental leave|toddler)\b/i },
  { niche: 'newcomers', bridge: 'newcomers to Canada as buyers and builders of businesses',
    q: ['newcomer canada business', 'immigrant entrepreneur canada', '"new to canada" job'],
    match: /\b(newcomer|immigrant|new to canada|permanent resident)\b/i },
  { niche: 'hockey and Canadian life', bridge: 'the everyday businesses behind Canadian life: rinks, skate guys, snow removal',
    q: ['"skate sharpening"', '"hockey parent"', '"snow removal" business', '"minor hockey"', 'rink canteen'],
    match: /\b(skate|hockey|rink|snow ?(removal|plow|plough)|zamboni|tim hortons)\b/i },
  { niche: 'personal finance', bridge: 'owning a cash-flowing business as a long-term plan, plainly and without hype',
    q: ['"financial independence" canada', '"early retirement" canada', 'canadian personal finance', '"tfsa" business'],
    match: /\b(financial independence|fire\b|early retirement|tfsa|rrsp|net worth|index fund)/i },
];
// Matt's lane: no politics. Skip anything that reads as a political thread.
const POLITICS = /\b(election|elections|poilievre|carney|trudeau|trump|liberals?|conservatives?|ndp|bloc|maga|tariffs?|parliament|senate|congress|democrats?|republicans?|minister|premier|governments?|housing crisis|ford government|vote|voting|ballot|riding|caucus|israel|gaza|ukraine|russia|putin|iran)\b/i;
const isNoise = (handle, text) => /brid\.gy|news|digest|daily|bot\b/i.test(handle) || !text.trim() || /^https?:\/\/\S+$/.test(text.trim())
  || /(giveaway|promo code|discount code|link in bio|dm me for|crypto|nft|onlyfans|like,? follow|follow and share|seo\b|backlinks?|website development|classified ads|free calculators|grow your business|book a call|dm for)/i.test(text);
// Selling to followers (new prints, shop links, sales) isn't a conversation: keep it out of the top.
const PROMO = /(in my shop|available (now|in|from)|shop is (now )?(open|closed)|ko-?fi|etsy|link in|% off|sale ends|pre-?order|new stock|restock|commissions? (are )?open|check it out|go pick)/i;
const TOPIC = /\b(customers?|clients?|employees?|staff|payroll|hiring|cash ?flow|rent|lease|landlord|margins?|suppliers?|succession|retir(e|ing|ement)|owner|ownership|small business(es)?|entrepreneurs?|founders?|startup|main street|downtown|storefront|inventory|bookkeep|accountant|bank loan|line of credit)\b/i;
const ECON = /\b(business|shop|store|closing|closed|sold|sell(ing)?|buy(ing)?|bought|economy|jobs?|work(ers?)?|career|retir\w*|succession|own(er|ers|ership)?|apprentice\w*|wages?|prices?|costs?|money|income|hire|hiring|customers?|inherit\w*|take over|took over|next generation)\b/i;
const NSFW = /\b(cock|dick|porn|nsfw|nude|horny|sex)\w*/i;
const CANADA = /\b(canada|canadian|ontario|quebec|québec|alberta|manitoba|saskatchewan|nova scotia|new brunswick|newfoundland|pei|yukon|nunavut|northwest territories|bc\b|british columbia|toronto|montreal|vancouver|calgary|edmonton|ottawa|winnipeg|halifax|barrie|hamilton|kitchener|london ont|victoria|regina|saskatoon|sudbury|thunder bay|kingston|moncton|fredericton|st\.? john'?s|charlottetown|whitehorse|yellowknife|iqaluit)\b|🇨🇦/i;
const OWNER = /\b(my|our) (small )?(business|shop|store|bakery|cafe|café|restaurant|salon|studio|company|clinic|garage|farm|practice)\b|\b(i|we) (own|run|started|opened|bought|sold|took over)\b/i;

const get = async (method, params) => {
  const url = new URL(`${API}/${method}`);
  for (const [k, v] of Object.entries(params)) for (const x of [].concat(v)) url.searchParams.append(k, x);
  const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`${method} ${r.status}`);
  return r.json();
};

// 1. Inbox first: replies to Matt's own posts from the last 3 days that he hasn't answered.
const ME = 'mattparreira.bsky.social';
const inbox = [];
try {
  const { feed = [] } = await get('app.bsky.feed.getAuthorFeed', { actor: ME, limit: 40, filter: 'posts_and_author_threads' });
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
const jobs = [...QUERIES.map((q) => ({ q, niche: null })), ...NICHES.flatMap((n) => n.q.map((q) => ({ q, niche: n })))];
for (const { q, niche } of jobs) {
  for (const sort of ['latest', 'top']) {
    try {
      // Hashtags go in the tag filter (a bare "#tag" query is rejected).
      const params = q.startsWith('#') ? { q: q.slice(1), tag: q.slice(1) } : { q };
      const { posts = [] } = await get('app.bsky.feed.searchPosts', { ...params, sort, since, limit: 40, lang: 'en' });
      for (const p of posts) if (!found.has(p.uri)) found.set(p.uri, { p, via: q, niche });
    } catch (e) { console.error(`search ${q} (${sort}): ${e.message}`); }
  }
}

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
  const promo = PROMO.test(text);
  // Adjacent posts must be in the niche *and* touch work or money; otherwise it's just someone's hometown memory.
  const topical = OWNER.test(text) || TOPIC.test(text) || (niche && niche.match.test(text) && ECON.test(text));
  if (!topical) continue;
  const f = followers.get(p.author.did) ?? { n: 0, bio: '' };
  const ageH = (Date.now() - Date.parse(at)) / 3600e3;
  const replies = p.replyCount ?? 0;
  let score = 0;
  if (CANADA.test(text) || CANADA.test(f.bio)) score += 3;
  if (OWNER.test(text)) score += 3;               // an owner talking about their own business: the best conversations
  if (!p.record?.reply) score += 1;               // a top-level post, not a reply deep in a thread
  if (replies <= 3) score += 2;                   // early: a reply gets seen
  if (ageH <= 3) score += 1;
  if (text.includes('?')) score += 1;             // they asked something
  if (promo) score -= 5;
  score += Math.min(2, ((p.likeCount ?? 0) + 2 * (p.repostCount ?? 0)) / 10); // some traction, capped so it doesn't dominate
  const tier = f.n < 1000 ? 'small' : f.n < 10000 ? 'mid' : 'large';
  rows.push({ niche: niche?.niche ?? null, bridge: niche?.bridge ?? null, score: Math.round(score * 10) / 10, tier, followers: f.n, author: handle, name: p.author.displayName ?? '', bio: f.bio,
    age_h: Math.round(ageH * 10) / 10, likes: p.likeCount ?? 0, replies, reposts: p.repostCount ?? 0, is_reply: !!p.record?.reply,
    via, uri: p.uri, url: `https://bsky.app/profile/${handle}/post/${p.uri.split('/').pop()}`, text });
}
rows.sort((a, b) => b.score - a.score);
// Keep the mix: the best small-account conversations are never crowded out by big ones.
const pick = (t, n) => rows.filter((r) => r.tier === t && !r.niche).slice(0, n);
const out = { since, inbox, scanned: found.size, kept: rows.length, small: pick('small', 15), adjacent: rows.filter((r) => r.niche).slice(0, 12), mid: pick('mid', 8), large: pick('large', 5) };
console.log(JSON.stringify(out, null, 1));
