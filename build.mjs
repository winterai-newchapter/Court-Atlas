// Builds the Court Atlas site from src/ into the workspace root.
// Seasons live in src/seasons/<year>/ (season.js: tournaments and rankings; draws.js: fetched draws). The newest season is
// the current one and is built at the root; every older season is an archive, built the same way into <year>/ from its
// frozen files, so its pages, tournament/ and player/ keep working. History, Past Champions, Rackets and Strings are
// not tied to a season and are built once, at the root.
// Topic pages come from src/pages/; tournament/<id>.html and player/<slug>.html are rendered here with src/views.js.
// Also writes sitemap.xml (lastmod from src/lastmod.json), robots.txt, llms.txt and .artifact/index.html, a head-less copy of the home page for publishing as a claude.ai artifact.
// Refresh the current season's draws first with: node scripts/fetch-draws.mjs (.github/workflows/refresh.yml does both every 15 minutes).
// Pages with poll:true, and the pages of tournaments in progress, also refresh results in the browser with live.js.
import fs from 'fs';
import crypto from 'crypto';
const OUT = '.';
// Canonical origin for <link rel="canonical">, Open Graph and structured data. Change it if the site moves.
const SITE = 'https://winterai-newchapter.github.io/Court-Atlas/';
const BRAND = 'Court Atlas';

// Seasons, oldest first. To start a new season, add src/seasons/<year>/season.js (and run fetch-draws.mjs): the one it replaces becomes an archive.
const SEASONS = fs.readdirSync('src/seasons').filter(y => /^\d{4}$/.test(y) && fs.existsSync(`src/seasons/${y}/season.js`)).sort();
const CURRENT = SEASONS.at(-1);
// Where a season's pages go: the current one at the root, the others in <year>/
const dirOf = y => y === CURRENT ? '' : `${y}/`;

// season:true pages are built for every season; the rest once, at the root
const PAGES = [
  {f:'season',  t:'Season Map', map:true, live:true, poll:true, season:true,
   title:y => `${y} Tennis Tournament Map & Results | Court Atlas`,
   desc:y => `Every ${y} ATP and WTA tournament on a world map, with finals, scores, live draws and the next matches of events in progress.`},
  {f:'history', t:'History',
   title:'Tennis History Timeline, 1874 to 2026 | Court Atlas',
   desc:'Key moments in tennis from Wingfield’s 1874 patent to electronic line calling, plus the all-time Grand Slam singles title leaders.'},
  {f:'archive', t:'Past Champions',
   title:'Grand Slam Singles Champions Since 2000 (ATP & WTA) | Court Atlas',
   desc:'Every Australian Open, Roland Garros, Wimbledon and US Open singles champion since 2000, with a most-majors leaderboard by era.'},
  {f:'rackets', t:'Rackets',
   title:'Tennis Racket Specs: Head Size, Weight & Pattern | Court Atlas',
   desc:'Head size, strung weight and string pattern for popular Babolat, Head, Wilson, Yonex and Tecnifibre frames, and which pros use them.'},
  {f:'strings', t:'Strings',
   title:'Tennis String Finder: Best Strings & Tension | Court Atlas',
   desc:'Answer seven questions to get a string type, gauge and tension for your game, then compare popular strings and hybrids and learn when to restring.'},
  {f:'players', t:'Players', live:true, season:true,
   title:y => `ATP & WTA Top 10 Players ${y}: Form & Records | Court Atlas`,
   desc:y => `Profiles of the ${y} ATP and WTA top 10 with recent form, win rate by surface and Elo, plus a page for every player in the covered draws.`},
  {f:'stats',   t:'Statistics', live:true, season:true,
   title:y => `${y} Tennis Stats: Ranking Points & Titles | Court Atlas`,
   desc:y => `Charts of ${y} ATP and WTA ranking points, title counts across covered tournaments and career Grand Slam titles for the top 10.`},
];
const pick = (x, y) => typeof x === 'function' ? x(y) : x;
const HOME = {title:y => `Court Atlas: ${y} ATP & WTA Tennis Season Map, Draws & Results`,
  desc:y => `Follow the ${y} tennis season: a world map of ATP and WTA tournaments, live draws with win probabilities, player form and past champions.`};
const ASSETS = ['styles.css','data.js','draws.js','common.js','views.js','map.js','parse.js','live.js'];
// Icons and the Open Graph card, made once from src/ (not rebuilt): copied as they are, to the root only
const IMAGES = ['favicon.svg','favicon-192.png','apple-touch-icon.png','og.png'];
// Each season's copy of the scripts: data.js is the shared data followed by the season's season.js, draws.js is the season's draws
// ROOT_UP leads from the season's folder to the root, where the pages that are not tied to a season are.
const assetSrc = y => Object.fromEntries(ASSETS.map(f => [f, f === 'data.js' ? `${fs.readFileSync('src/data.js', 'utf8')}\n${fs.readFileSync(`src/seasons/${y}/season.js`, 'utf8')}\n// Set by build.mjs: from this season's pages to the root\nconst ROOT_UP = '${dirOf(y) ? '../' : ''}';\n`
  : f === 'draws.js' ? fs.readFileSync(`src/seasons/${y}/draws.js`, 'utf8') : fs.readFileSync(`src/${f}`, 'utf8')]));
// Asset URLs carry a content hash (?v=…) so browsers and CDNs that cache CSS/JS for hours still load each new build
const md5 = x => crypto.createHash('md5').update(x).digest('hex').slice(0, 8);

// The same data and view code the browser runs, evaluated here to render static pages of season y
const load = y => { const A = assetSrc(y); return new Function(['data.js','draws.js','common.js','views.js'].map(f => A[f]).join('\n;\n')
  + '\nreturn {YEAR, RANKED, CHAMPS, STRING_DB, STRING_TYPE, STRING_FAQ, STRING_NEWS, STRING_NEWS_CHECKED, STRING_SOURCES, buyLinks, affNote, stringSwatch, T, LV, SF, ST, PEOPLE, DRAWS, SRC, FETCHED, TOP, MATCHES, PLAYERS, RACKETS, setBase, methodNote, tournamentBody, playerBody, status, range, pTour, record, esc, et, pName, pWiki, drawKeys,'
  + ' timelineHtml, recordsHtml, slam4Html, racketTable, champsTable, champsBoard, slamBoard, recentList, storylines, storyCard, statsHtml, statsSrc, topPlayers, playerCards, playerDetail};')(); };
// Season being built: year, output folder, whether it is an archive, its view code, and its asset versions. Set by buildSeason().
let S, V, VER;
const asset = (base, f) => `${base}${f}?v=${VER[f]}`;

// Writes HTML into the element with the given id: its text or empty content is replaced, so crawlers that do not run
// JavaScript see what the page script would draw. The scripts still re-render it in the browser.
function prerender(html, fills){
  for (const [id, content] of Object.entries(fills)){
    const re = new RegExp(`(id="${id}"[^>]*>)[^<]*(</)`);
    if (!re.test(html)) throw new Error(`prerender: no empty #${id}`);
    html = html.replace(re, (_, open, close) => open + content + close);
  }
  return html;
}

const FONTS = base => `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;800&family=Public+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap">
<link rel="stylesheet" href="${asset(base, 'styles.css')}">`;
// base: from the page to its season's folder. Pages that are not tied to a season sit at the root, one level up from an archive.
const up = () => S.dir ? '../' : '';
const header = (cur, base = '') => `<header class="top"><div class="wrap">
  <a class="brand" href="${base}index.html"><b>Court Atlas</b><span>${S.year} season</span></a>
  <nav id="nav">${PAGES.map(p => `<a href="${base}${p.season ? '' : up()}${p.f}.html"${p.f === cur ? ' class="on" aria-current="page"' : ''}>${p.t}</a>`).join('')}</nav>
</div></header>${S.archive ? `
<div class="archbar"><div class="wrap"><p>You are viewing the <b>${S.year} season archive</b>: results as they stood when the season ended. <a href="${base}${up()}index.html">Go to the ${CURRENT} season →</a></p></div></div>` : ''}`;
const footer = base => `<footer><p>Data: Wikipedia and manufacturer specs. Win probabilities are an <a href="${base}players.html#method">Elo estimate</a>.</p>
<p class="seasons">Seasons: ${[...SEASONS].reverse().map(y => `<a href="${base}${up()}${dirOf(y)}index.html"${y === S.year ? ' aria-current="page"' : ''}>${y}</a>`).join(' · ')}</p></footer>`;
const scripts = (p, base) => [p.map && 'map.js', 'data.js', p.live && 'draws.js', 'common.js', p.live && 'views.js', p.poll && 'parse.js', p.poll && 'live.js']
  .filter(Boolean).map(f => `<script src="${asset(base, f)}"></script>`).join('\n');

const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const crumbsLd = crumbs => ({'@context':'https://schema.org', '@type':'BreadcrumbList',
  itemListElement: crumbs.map(([name, path], i) => ({'@type':'ListItem', position:i + 1, name, item:SITE + path}))});
const crumbsHtml = (crumbs, base) => `<p class="crumb">${crumbs.map(([n, path], i) => i === crumbs.length - 1
  ? `<span aria-current="page">${V.esc(n)}</span>` : `<a href="${base}${path || 'index.html'}">${V.esc(n)}</a><span aria-hidden="true">/</span>`).join('')}</p>`;
const WEBSITE = {'@context':'https://schema.org', '@type':'WebSite', '@id':`${SITE}#website`, name:BRAND, url:SITE, inLanguage:'en', description:HOME.desc(CURRENT)};
// Stands in for the page's last-modified date until write() knows it (see LASTMOD below)
const MODIFIED = '%%MODIFIED%%';

function doc({title, desc, path, head, body, jsonld = [], type = 'website', search}){
  const url = SITE + path, base = '../'.repeat(path.split('/').length - 1);
  // Every page states when it last changed; a ProfilePage carries the date itself
  const page = jsonld.some(o => o['@type'] === 'ProfilePage') ? [] : [{'@context':'https://schema.org', '@type':'WebPage', '@id':url, url, name:title,
    description:desc, inLanguage:'en', isPartOf:{'@id':`${SITE}#website`}, dateModified:MODIFIED}];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${V.esc(title)}</title>
${search ? `<meta name="claude:search" content="${attr(search)}">
` : ''}<meta name="description" content="${attr(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Court Atlas: the ${S.year} ATP and WTA tournaments on a world map">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="icon" href="${base}favicon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
${[...jsonld, ...page].map(ld).join('\n')}
${head}
</head>
<body>
${body}
</body>
</html>
`;
}
// Last-modified dates for the sitemap and dateModified, kept per page in src/lastmod.json with a hash of the page.
// A page gets today's date (US Eastern) only when its content changed: asset hashes and the draw fetch time are ignored,
// so a refresh that changes one draw does not mark all 490 pages as new.
const LASTMOD_FILE = 'src/lastmod.json';
const LASTMOD = fs.existsSync(LASTMOD_FILE) ? JSON.parse(fs.readFileSync(LASTMOD_FILE, 'utf8')) : {};
const TODAY_ET = new Intl.DateTimeFormat('en-CA', {timeZone:'America/New_York'}).format(new Date());
const urls = [];
const write = (path, html) => {
  const volatile = [V.FETCHED, V.et(V.FETCHED)];
  const stable = volatile.reduce((h, v) => h.split(v).join(''), html.replace(/\?v=[0-9a-f]{8}/g, ''));
  const h = crypto.createHash('md5').update(stable).digest('hex');
  if (LASTMOD[path]?.h !== h) LASTMOD[path] = {h, d:TODAY_ET};
  fs.mkdirSync(`${OUT}/${path}`.replace(/\/[^/]*$/, ''), {recursive:true});
  fs.writeFileSync(`${OUT}/${path}`, html.split(MODIFIED).join(LASTMOD[path].d));
  urls.push(path);
};

for (const f of IMAGES) fs.copyFileSync(`src/${f}`, `${OUT}/${f}`);
// Serve files as they are: no Jekyll build on GitHub Pages
fs.writeFileSync(`${OUT}/.nojekyll`, '');

// Tokens in src/pages/ filled per season: %YEAR%, %RANKED% (date of the top-10 rankings), %CHAMPS_TO% (latest year on Past Champions)
const tokens = src => src.replace(/%YEAR%/g, S.year).replace(/%RANKED%/g, V.RANKED).replace(/%CHAMPS_TO%/g, Math.max(...Object.keys(V.CHAMPS.ATP).map(Number)));
// In an archive, a template's links to the pages that are not tied to a season go up to the root
const readPage = f => { const src = tokens(fs.readFileSync(`src/pages/${f}.html`, 'utf8'));
  return S.archive ? src.replace(new RegExp(`href="(${PAGES.filter(p => !p.season).map(p => p.f).join('|')})\\.html`, 'g'), 'href="../$1.html') : src; };

// String library table and FAQ, rendered as static HTML so search engines and AI crawlers can read them
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const newsDate = d => { const [y, m, dd] = d.split('-'); return !m ? y : dd ? `${MONTHS[m - 1].slice(0, 3)} ${+dd}, ${y}` : `${MONTHS[m - 1]} ${y}`; };
// The news section sits at the top of the page, so only the newest items show; the rest fold away.
const NEWS_SHOWN = 3;
function fill(src){
  const stringLib = `<div class="panel tablebox" style="padding:8px 14px"><table id="lib"><thead><tr><th>String</th><th>Type</th><th>Shape</th><th class="n">Gauges (mm)</th><th>Price</th><th>Good for</th><th>Shop</th></tr></thead><tbody>${V.STRING_DB.map(x => `<tr data-ty="${x.ty}"><td><div class="sname">${V.stringSwatch(x)}<div><b>${V.esc(x.n)}</b><div class="ex">${V.esc(x.note)}</div></div></div></td><td>${V.STRING_TYPE[x.ty]}</td><td>${V.esc(x.sh)}</td><td class="n">${x.g.map(g => g.toFixed(2)).join(' / ')}</td><td class="num">${'$'.repeat(x.tier)}</td><td>${x.tags.map(t => `<span class="chip">${t}</span>`).join(' ')}</td><td><div class="buys">${V.buyLinks(x)}</div></td></tr>`).join('')}</tbody></table></div>`;
  const stringFaq = V.STRING_FAQ.map(([q, a]) => `<details class="round faq"><summary>${V.esc(q)}</summary><p>${V.esc(a)}</p></details>`).join('');
  // String news and sources, rendered from STRING_NEWS / STRING_SOURCES in data.js
  const newsItem = x => { const s = V.STRING_SOURCES[x.src];
    return `<li class="panel"><p class="eyebrow"><span class="chip">${V.esc(x.kind)}</span> <time datetime="${x.d}">${newsDate(x.d)}</time> · ${V.esc(s.n)}</p><h3><a href="${attr(x.url)}" target="_blank" rel="noopener">${V.esc(x.n)}</a></h3><p>${V.esc(x.sum)}</p></li>`; };
  const olderNews = V.STRING_NEWS.slice(NEWS_SHOWN);
  const stringNews = `<ol class="snews">${V.STRING_NEWS.slice(0, NEWS_SHOWN).map(newsItem).join('')}</ol>`
    + (olderNews.length ? `<details class="snews-more"><summary>Show ${olderNews.length} earlier item${olderNews.length > 1 ? 's' : ''}</summary><ol class="snews">${olderNews.map(newsItem).join('')}</ol></details>` : '');
  const stringSources = `<div class="explain">${Object.values(V.STRING_SOURCES).map(s => `<div><p class="eyebrow">${V.esc(s.kind)}${s.aff ? ' · earns from sales' : ''}</p><h3><a href="${attr(s.url)}" target="_blank" rel="noopener">${V.esc(s.n)}</a></h3><p>${s.who ? V.esc(s.who) + '. ' : ''}${V.esc(s.good)}</p><p><b>Keep in mind:</b> ${V.esc(s.watch)}</p></div>`).join('')}</div>`;
  const newsChecked = (() => { const [y, m, d] = V.STRING_NEWS_CHECKED.split('-'); return `${MONTHS[m - 1]} ${+d}, ${y}`; })();
  // Function replacers, so a "$$" in the inserted HTML (price tiers) is not read as a replacement pattern
  return src.replace('<!--STRING_LIB-->', () => stringLib).replace('<!--STRING_FAQ-->', () => stringFaq).replace('<!--STRING_NEWS-->', () => stringNews).replace('<!--STRING_SOURCES-->', () => stringSources).replace(/<!--NEWS_CHECKED-->/g, () => newsChecked).replace(/<!--AFF_NOTE-->/g, () => V.affNote() ? V.affNote() + ' ' : '');
}

// Content each topic page's script draws, rendered here in its first state (no filter, nothing selected)
const ARCH = {tour:'all', era:'all', who:null, col:-1};
const PRERENDER = {
  season: () => ({asof:V.et(V.FETCHED)}),
  history: () => ({timeline:V.timelineHtml(), recTable:V.recordsHtml(), slam4:V.slam4Html()}),
  archive: () => { const b = V.champsBoard(ARCH); return {champs:V.champsTable(ARCH), lbTitle:b.title, lbCap:b.cap, lb:b.html}; },
  rackets: () => ({racketTable:V.racketTable()}),
  players: () => { const ps = V.topPlayers(['ATP','WTA']); return {playerGrid:V.playerCards(['ATP','WTA'], ps[0].n), pdetail:V.playerDetail(ps[0])}; },
  stats: () => ({statsGrid:V.statsHtml('all'), statsSrc:V.statsSrc()}),
};
const pageLd = {
  season: () => ({'@context':'https://schema.org', '@type':'ItemList', name:`${S.year} tennis tournaments`,
    itemListElement: V.T.map((t, i) => ({'@type':'ListItem', position:i + 1, url:`${SITE}${S.dir}tournament/${t.id}.html`, name:t.name}))}),
  strings: () => ({'@context':'https://schema.org', '@type':'FAQPage',
    mainEntity: V.STRING_FAQ.map(([q, a]) => ({'@type':'Question', name:q, acceptedAnswer:{'@type':'Answer', text:a}}))}),
  players: () => ({'@context':'https://schema.org', '@type':'ItemList', name:`ATP and WTA top 10, ${V.RANKED}`,
    itemListElement: Object.keys(V.TOP).map((s, i) => ({'@type':'ListItem', position:i + 1, url:`${SITE}${S.dir}player/${s}.html`, name:V.TOP[s].n}))}),
};
// Breadcrumbs start at Home; an archived season's pages add the season between Home and the page
const seasonCrumbs = () => S.archive ? [['Home', ''], [`${S.year} season`, `${S.dir}index.html`]] : [['Home', '']];

function buildSeason(year){
  S = {year:+year, dir:dirOf(year), archive:year !== CURRENT};
  V = load(year);
  const A = assetSrc(year);
  VER = Object.fromEntries(ASSETS.map(f => [f, md5(A[f])]));
  fs.mkdirSync(`${OUT}/${S.dir || '.'}`, {recursive:true});
  for (const f of ASSETS) fs.writeFileSync(`${OUT}/${S.dir}${f}`, A[f]);
  V.setBase('');

  // Home page, with the parts its script fills written in. Now playing stays script-only: it is about this minute.
  const stories = V.storylines();
  let main = prerender(readPage('index'), {asof:V.et(V.FETCHED), kSeason:V.T.length, kRackets:V.RACKETS.length,
    kPts:V.PLAYERS.ATP[0].pts.toLocaleString('en-US'), board:V.slamBoard(), recent:V.recentList(), stories:stories.map(V.storyCard).join('')});
  if (stories.length) main = main.replace(/(<section id="news"[^>]*?) hidden>/, '$1>');
  const homeBody = `${header('')}
<main class="wrap">
${main}
</main>
<div class="wrap">${footer('')}</div>`;
  const homeHead = `${FONTS('')}\n${scripts({map:true, live:true, poll:true}, '')}`;
  write(`${S.dir}index.html`, doc({title:pick(HOME.title, S.year), desc:pick(HOME.desc, S.year), path:S.dir, head:homeHead, body:homeBody,
    jsonld:S.archive ? [crumbsLd(seasonCrumbs())] : [WEBSITE],
    // Search text for the claude.ai artifact this home page is published as
    search:S.archive ? null : `A tennis season guide: a world map of the ${S.year} ATP and WTA tournaments with draws, results and Elo win probabilities, player profiles and statistics. Also a Grand Slam champions archive, a tennis history timeline, racket specs and a string finder, with earlier seasons kept as archives. Bold condensed headlines over a pale green-grey page, like a sports almanac.`}));
  if (!S.archive){
    fs.mkdirSync('.artifact', {recursive:true});
    fs.writeFileSync('.artifact/index.html', `<title>${BRAND}</title>\n${homeHead}\n${homeBody}\n`);
  }

  // Static index of every player with a page, injected into players.html so each profile is one plain link away
  const byTour = tour => Object.keys(V.PEOPLE).filter(s => V.pTour(s) === tour).sort((a, b) => V.pName(a).localeCompare(V.pName(b)));
  const allPlayers = ['ATP','WTA'].map(tour => `<details class="round allp"><summary>${tour === 'ATP' ? 'ATP men' : 'WTA women'} <span class="ex">${byTour(tour).length} players</span></summary><ul class="plinks">${byTour(tour).map(s => `<li><a class="pl" href="player/${s}.html">${V.esc(V.pName(s))}</a></li>`).join('')}</ul></details>`).join('');
  // Static index of every tournament page, for the season map (whose list is drawn by script)
  const allTournaments = `<div class="panel" style="padding:6px 0"><ul class="plinks tlist">${[...V.T].sort((a, b) => a.s.localeCompare(b.s)).map(t => {
    const won = t.res.length ? ` · won by ${t.res.map(r => r.w).join(' and ')}` : '';
    return `<li><i class="dot ${t.sf}"></i> <a href="tournament/${t.id}.html">${V.esc(t.name)}</a><span class="ex">${V.range(t)}${t.approx ? ' (tentative)' : ''} · ${V.SF[t.sf]} · ${V.esc(t.city)}${V.esc(won)}</span></li>`;
  }).join('')}</ul></div>`;

  // Topic pages: every page for the current season, only the season's own pages for an archive
  const pages = PAGES.filter(p => p.season || !S.archive);
  pages.forEach((p, i) => {
    const prev = pages[i-1], next = pages[i+1];
    const np = `<nav class="nextprev" aria-label="More topics">
  ${prev ? `<a href="${prev.f}.html"><small>← Previous</small><b>${prev.t}</b></a>` : `<a href="index.html"><small>← Back to</small><b>Home</b></a>`}
  ${next ? `<a class="next" href="${next.f}.html"><small>Next →</small><b>${next.t}</b></a>` : `<a class="next" href="index.html"><small>Back to →</small><b>Home</b></a>`}
</nav>`;
    const path = `${S.dir}${p.f}.html`, crumbs = [...seasonCrumbs(), [p.t, path]];
    const src = prerender(fill(readPage(p.f).replace('<!--ALL_PLAYERS-->', allPlayers)
      .replace('<!--ALL_TOURNAMENTS-->', allTournaments).replace('<!--METHOD-->', V.methodNote())), PRERENDER[p.f]?.() || {});
    write(path, doc({title:pick(p.title, S.year), desc:pick(p.desc, S.year), path, head:`${FONTS('')}\n${scripts(p, '')}`,
      jsonld:[crumbsLd(crumbs), ...(pageLd[p.f] ? [pageLd[p.f]()] : [])],
      body:`${header(p.f)}
<main class="wrap page">
${crumbsHtml(crumbs, up())}
${src}
${np}
</main>
<div class="wrap">${footer('')}</div>`}));
  });

  // Tournament and player pages: static HTML. A tournament in progress also loads the scripts and re-renders its body as results come in.
  const sub = (cur, crumbs, body) => `${header(cur, '../')}
<main class="wrap page">
${crumbsHtml(crumbs, `../${up()}`)}
${body}
</main>
<div class="wrap">${footer('../')}</div>`;
  V.setBase('../');
  const EVSTATUS = 'https://schema.org/EventScheduled';
  for (const t of V.T){
    const st = V.status(t), tours = t.tour === 'BOTH' ? 'ATP & WTA' : t.tour;
    const hasDraw = V.drawKeys(t).some(k => !k.endsWith('/Team'));
    const lead = st === 'live' ? 'live draw, next matches with win probabilities and results so far'
      : st === 'done' ? `${t.res.length ? `final result (won by ${t.res.map(r => r.w).join(' and ')})` : 'results'}${hasDraw ? ', full draw and every player' : ''}`
      : hasDraw ? 'draw, players and first-round win probabilities' : 'dates, venue and surface';
    const title = `${t.name} ${S.year}: ${st === 'up' ? 'Draw, Dates & Preview' : st === 'live' ? 'Live Draw & Predictions' : 'Results & Draw'} | ${BRAND}`;
    const desc = `${t.name} ${S.year} (${tours} ${V.LV[t.lv].n}, ${V.SF[t.sf].toLowerCase()} court, ${t.city}, ${V.range(t)}${t.approx ? ', tentative' : ''}): ${lead}.`;
    const path = `${S.dir}tournament/${t.id}.html`;
    const crumbs = [...seasonCrumbs(), ['Season Map', `${S.dir}season.html`], [t.name, path]];
    const event = {'@context':'https://schema.org', '@type':'SportsEvent', name:`${t.name} ${S.year}`, sport:'Tennis', url:SITE + path,
      startDate:t.s, endDate:t.e, eventStatus:EVSTATUS, eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode', description:desc,
      location:{'@type':'Place', name:t.city, address:{'@type':'PostalAddress', addressLocality:t.city, addressCountry:t.co}, geo:{'@type':'GeoCoordinates', latitude:t.lat, longitude:t.lon}},
      ...(Object.keys(t.w || {}).length ? {sameAs:Object.keys(t.w).map(k => V.SRC[`${t.id}/${k}`]?.u).filter(Boolean)} : {})};
    // Only the current season follows results live
    const live = st === 'live' && hasDraw && !S.archive;
    const body = live ? `<p class="livestamp" id="livestamp" hidden></p>
<div id="tbody">${V.tournamentBody(t)}</div>
<script>setBase('../'); liveWatch(() => { $('#tbody').innerHTML = tournamentBody(TBY['${t.id}']); }, '${t.id}');</script>` : V.tournamentBody(t);
    write(path, doc({title, desc, path, jsonld:[crumbsLd(crumbs), event],
      head:live ? `${FONTS('../')}\n${scripts({live:true, poll:true}, '../')}` : FONTS('../'), body:sub('season', crumbs, body)}));
  }
  for (const s of Object.keys(V.PEOPLE)){
    const name = V.pName(s), top = V.TOP[s], r = V.record(s), tour = V.pTour(s);
    const title = `${name}: ${S.year} Results, Form & H2H | ${BRAND}`;
    const desc = `${name}${top ? `, world No. ${top.rk} (${tour})` : ` (${tour})`}: ${r.w}–${r.l} in covered ${S.year} draws, last 10 matches, win rate on hard, clay and grass, head-to-head records and Elo rating.`;
    const path = `${S.dir}player/${s}.html`;
    const crumbs = [...seasonCrumbs(), ['Players', `${S.dir}players.html`], [name, path]];
    const person = {'@type':'Person', name, url:SITE + path, sameAs:[V.pWiki(s)],
      ...(top ? {birthDate:top.b, nationality:{'@type':'Country', name:top.co}} : {})};
    const profile = {'@context':'https://schema.org', '@type':'ProfilePage', url:SITE + path, name:title, dateModified:MODIFIED, mainEntity:person};
    write(path, doc({title, desc, path, type:'profile', head:FONTS('../'), jsonld:[crumbsLd(crumbs), profile],
      body:sub('players', crumbs, V.playerBody(s))}));
  }
  return {year, T:V.T, PEOPLE:Object.keys(V.PEOPLE).length, TOP:V.TOP, FETCHED:V.FETCHED};
}

// Archives first, so the current season's view code is loaded last
const built = SEASONS.map(buildSeason);
const cur = built.at(-1), past = built.slice(0, -1).reverse();

// A root tournament or player page this build did not write is left over from an earlier season. Old links to it
// keep working: it becomes a redirect to the newest archived copy (left out of the sitemap), or is removed if there is none.
let moved = 0, removed = 0;
for (const folder of ['tournament', 'player']){
  for (const f of fs.existsSync(folder) ? fs.readdirSync(folder) : []){
    const path = `${folder}/${f}`;
    if (!f.endsWith('.html') || urls.includes(path)) continue;
    const to = past.map(p => `${dirOf(p.year)}${path}`).find(x => urls.includes(x));
    if (!to){ fs.unlinkSync(path); removed++; continue; }
    fs.writeFileSync(path, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Moved to the ${to.split('/')[0]} season archive | ${BRAND}</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${SITE}${to}">
<meta http-equiv="refresh" content="0; url=../${to}">
</head>
<body>
<p>This page is now in the <a href="../${to}">${to.split('/')[0]} season archive</a>.</p>
</body>
</html>
`);
    moved++;
  }
}

fs.writeFileSync(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `<url><loc>${SITE}${u.replace(/(^|\/)index\.html$/, '$1')}</loc><lastmod>${LASTMOD[u].d}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
fs.writeFileSync(LASTMOD_FILE, JSON.stringify(Object.fromEntries(Object.entries(LASTMOD).filter(([k]) => urls.includes(k)).sort()), null, 0).replace(/},/g, '},\n') + '\n');
// llms.txt (llmstxt.org): a plain-text map of the site for AI assistants and answer engines
const md = s => String(s).replace(/[[\]]/g, '');
fs.writeFileSync(`${OUT}/llms.txt`, `# ${BRAND}

> ${HOME.desc(CURRENT)} Draws and results come from Wikipedia and refresh every 15 minutes during tournaments; win probabilities are a Court Atlas Elo estimate, not betting odds.

Draws last fetched ${cur.FETCHED}. Every page links to the Wikipedia pages it draws on. Shop links on the Strings page are affiliate links.

## Topics

- [Home](${SITE}): ${HOME.desc(CURRENT)}
${PAGES.map(p => `- [${p.t}](${SITE}${p.f}.html): ${pick(p.desc, CURRENT)}`).join('\n')}

## ${CURRENT} tournaments

${[...cur.T].sort((a, b) => a.s.localeCompare(b.s)).map(t => `- [${md(t.name)} ${CURRENT}](${SITE}tournament/${t.id}.html): ${t.tour === 'BOTH' ? 'ATP & WTA' : t.tour} ${V.LV[t.lv].n}, ${V.SF[t.sf].toLowerCase()}, ${t.city}, ${V.range(t)}${t.approx ? ' (tentative)' : ''}${t.res.length ? `; won by ${t.res.map(r => r.w).join(' and ')}` : ''}`).join('\n')}

## Top 10 players (rankings of ${V.RANKED})

${Object.keys(cur.TOP).map(s => `- [${md(cur.TOP[s].n)}](${SITE}player/${s}.html): world No. ${cur.TOP[s].rk} (${cur.TOP[s].tour}), ${cur.TOP[s].co}`).join('\n')}

## Past seasons

${past.map(p => `- [${p.year} season](${SITE}${dirOf(p.year)}): archived results, draws and player pages for ${p.T.length} tournaments and ${p.PEOPLE} players`).join('\n')}

## Optional

- [All ${cur.PEOPLE} player pages](${SITE}players.html): results, last 10 matches, surface win rates, head-to-head and Elo for every player in the covered draws
- [Sitemap](${SITE}sitemap.xml)
`);
console.log(`built ${urls.length} pages (${built.map(b => `${b.year}${b.year === CURRENT ? ' current' : ' archive'}: ${b.T.length} tournaments, ${b.PEOPLE} players`).join('; ')}), sitemap.xml, robots.txt, llms.txt${moved + removed ? `; ${moved} old root pages now redirect to an archive, ${removed} removed` : ''}`);
