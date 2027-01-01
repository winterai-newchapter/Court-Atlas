/* Match records, Elo model and HTML builders. Used by the browser pages and by build.mjs,
   which renders the static tournament/ and player/ pages with the same functions. Needs data.js, draws.js and common.js. */
let BASE = '';
const setBase = b => { BASE = b; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const slugify = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/ø/g, 'o').replace(/đ/g, 'd')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const TBY = Object.fromEntries(T.map(t => [t.id, t]));
const TOP = {};
['ATP','WTA'].forEach(tour => PLAYERS[tour].forEach(p => { TOP[slugify(p.n)] = {...p, tour}; }));
// Early in a season some of the top 10 are in no covered draw yet: list them anyway, so their cards and pages link up
for (const s in TOP) if (!PEOPLE[s]) PEOPLE[s] = [TOP[s].n, ''];
const TOURLABEL = {ATP:'ATP singles', WTA:'WTA singles'};

const pName = s => PEOPLE[s] ? PEOPLE[s][0] : s;
const wikiUrl = title => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_'));
const pWiki = s => wikiUrl(PEOPLE[s][2] || PEOPLE[s][0]);
const pHref = s => `${BASE}player/${s}.html`;
const tHref = t => `${BASE}tournament/${t.id}.html`;
const pLink = (s, label) => PEOPLE[s] ? `<a class="pl" href="${pHref(s)}">${esc(label || pName(s))}</a>` : esc(label || s);
// For names typed into data.js (finals, rankings): link when the player appears in a covered draw
const nameLink = n => PEOPLE[slugify(n)] ? pLink(slugify(n), n) : esc(n);

const MON3 = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
// Dates from the season file (src/seasons/<year>/season.js), written out for display
const COMPILED = longDate(COMPILED_DATE), RANKED = longDate(RANK_DATE);
// US Eastern time, e.g. "Oct 11, 10:32 AM ET": EDT or EST is picked from the date
const ET = new Intl.DateTimeFormat('en-US', {timeZone:'America/New_York', month:'short', day:'numeric', hour:'numeric', minute:'2-digit'});
const et = iso => `${ET.format(new Date(iso))} ET`;

/* ---------- sources ---------- */
const RANK_SRC = {ATP:wikiUrl('ATP rankings'), WTA:wikiUrl('WTA rankings')};
const srcTitle = u => decodeURIComponent(u.split('/wiki/')[1]).replace(/_/g, ' ');
// One attribution line per page or card, however many draws it draws on: a link per draw (labelled by tour when
// there are several) and the latest change among them. The page titles sit in tooltips.
const resKeys = t => t.res.map(r => `${t.id}/${r.t === 'Mixed' ? 'Team' : r.t}`);
const srcLine = (...keys) => {
  const ks = [...new Set(keys.flat())].filter(k => SRC[k]);
  if (!ks.length) return `<p class="src">Source: entered by hand from Wikipedia’s ${YEAR} season pages · compiled ${COMPILED}</p>`;
  const a = (k, label) => `<a href="${SRC[k].u}" rel="external" title="${esc(srcTitle(SRC[k].u))}">${label}</a>`;
  const at = ks.map(k => SRC[k].at).sort().pop();
  return `<p class="src">Source: ${ks.length === 1 ? a(ks[0], 'Wikipedia') : `Wikipedia (${ks.map(k => a(k, k.split('/')[1])).join(', ')})`} · updated <time datetime="${at}">${et(at)}</time></p>`;
};
const srcStatic = (links, note) => `<p class="src">Source: ${links.map(([u, l]) => `<a href="${u}" rel="external">${esc(l)}</a>`).join(', ')}${note ? ` · ${note}` : ''}</p>`;

/* ---------- matches ---------- */
const ROUND_ORDER = ['first round','second round','third round','fourth round','round robin','quarterfinals','semifinals','final'];
const rIx = label => { const i = ROUND_ORDER.indexOf(label.toLowerCase()); return i < 0 ? 99 : i; };
// MATCHES, BYP and ELO are filled by reindex() below, and rebuilt in place when live.js brings in newer draws
const MATCHES = [];
const played = m => m.w >= 0;
const counts = m => m.w >= 0 && !m.wo;       // walkovers are listed but never counted
const winner = m => m.w === 0 ? m.a : m.b;
const loser = m => m.w === 0 ? m.b : m.a;
const opp = (m, s) => m.a === s ? m.b : m.a;
const BYP = {};
const pMatches = s => BYP[s] || [];
// Tour from the player's matches, else from a draw they are entered in (a bye, or a draw not started), else the top 10
const pTour = s => (pMatches(s)[0] || {}).tour || (Object.keys(DRAWS).find(k => DRAWS[k].e && s in DRAWS[k].e) || '').split('/')[1] || (TOP[s] || {}).tour || '';

function record(s, f = () => true){
  let w = 0, l = 0;
  pMatches(s).filter(m => counts(m) && f(m)).forEach(m => winner(m) === s ? w++ : l++);
  return {w, l, n:w + l, pct:w + l ? w / (w + l) : null};
}
const surfaceRec = s => Object.fromEntries(['hard','clay','grass'].map(sf => [sf, record(s, m => m.t.sf === sf)]));
const recent = (s, n = 10) => pMatches(s).filter(counts).slice(-n).reverse();
const h2h = (a, b) => pMatches(a).filter(m => opp(m, a) === b);
const titles = s => pMatches(s).filter(m => played(m) && m.round.toLowerCase() === 'final' && winner(m) === s);

/* ---------- Elo ----------
   Everyone starts at 1500. Each counted match of the season moves both players by K·(result − expected),
   K = 250 / (matches played + 5)^0.4, so ratings settle as a player's sample grows (the FiveThirtyEight tennis Elo).
   A separate rating is kept per surface; a prediction blends overall and surface ratings 50/50. */
const ELO0 = 1500;
const ELO = {};
const eloOf = s => ELO[s] || (ELO[s] = {r:ELO0, n:0, sf:{hard:{r:ELO0, n:0}, clay:{r:ELO0, n:0}, grass:{r:ELO0, n:0}}});
const expect = (ra, rb) => 1 / (1 + Math.pow(10, (rb - ra) / 400));
const kf = n => 250 / Math.pow(n + 5, .4);
const eloStep = (a, b) => { const e = expect(a.r, b.r), ka = kf(a.n), kb = kf(b.n); a.r += ka * (1 - e); b.r -= kb * (1 - e); a.n++; b.n++; };
const blended = (s, sf) => { const e = eloOf(s); return .5 * e.r + .5 * e.sf[sf].r; };
function predict(a, b, sf){
  const ra = blended(a, sf), rb = blended(b, sf);
  return {p:expect(ra, rb), ra, rb, ea:eloOf(a), eb:eloOf(b), thin:eloOf(a).n < 8 || eloOf(b).n < 8};
}
const eloRank = tour => Object.keys(ELO).filter(s => pTour(s) === tour && ELO[s].n >= 10).sort((x, y) => ELO[y].r - ELO[x].r);

/* ---------- team events (Davis Cup Finals, from TIES) ---------- */
const NATION = {ARG:'Argentina', AUS:'Australia', AUT:'Austria', BEL:'Belgium', BRA:'Brazil', CAN:'Canada', CHI:'Chile', COL:'Colombia',
  CRO:'Croatia', CZE:'Czechia', DEN:'Denmark', ESP:'Spain', FIN:'Finland', FRA:'France', GBR:'Great Britain', GER:'Germany', GRE:'Greece',
  HUN:'Hungary', ITA:'Italy', JPN:'Japan', KAZ:'Kazakhstan', KOR:'South Korea', NED:'Netherlands', NOR:'Norway', POL:'Poland',
  POR:'Portugal', SRB:'Serbia', SUI:'Switzerland', SWE:'Sweden', USA:'United States'};
const nation = c => NATION[c] || c;

function reindex(){
  MATCHES.length = 0;
  for (const k in BYP) delete BYP[k];
  for (const k in ELO) delete ELO[k];
  for (const [key, dr] of Object.entries(DRAWS)){
    const [id, tour] = key.split('/'), t = TBY[id];
    dr.m.forEach(([ri, a, b, w, sc]) => MATCHES.push({key, t, tour, round:dr.rounds[ri], ro:rIx(dr.rounds[ri]), a, b, w, sc, wo:sc === 'w/o'}));
    // A final decided in the draw counts as the result even before it is entered by hand in data.js
    const fin = dr.m.find(([ri, , , w]) => w >= 0 && dr.rounds[ri].toLowerCase() === 'final');
    if (fin && !t.res.some(r => r.t === tour)){
      const [, a, b, w, sc] = fin;
      t.res.push({t:tour, w:pName(w === 0 ? a : b), r:pName(w === 0 ? b : a), sc});
    }
  }
  // Likewise a decided Davis Cup Finals tie: the winning nation becomes the team result
  for (const [key, tv] of Object.entries(typeof TIES !== 'undefined' ? TIES : {})){
    const t = TBY[key.split('/')[0]], fin = tv.ties.find(x => x.r.toLowerCase() === 'final' && x.w >= 0);
    if (!t || !fin || t.res.some(r => r.t === 'Team')) continue;
    const [w, l] = fin.w === 0 ? [fin.a, fin.b] : [fin.b, fin.a];
    t.res.push({t:'Team', w:nation(w), r:nation(l), sc:`${Math.max(fin.sa, fin.sb)}–${Math.min(fin.sa, fin.sb)}`});
  }
  MATCHES.sort((x, y) => d(x.t.s) - d(y.t.s) || x.t.id.localeCompare(y.t.id) || x.ro - y.ro);
  MATCHES.forEach(m => [m.a, m.b].forEach(s => (BYP[s] = BYP[s] || []).push(m)));
  MATCHES.filter(counts).forEach(m => {
    // The winner's chance just before the match, kept for the upsets list
    m.pre = expect(blended(winner(m), m.t.sf), blended(loser(m), m.t.sf));
    const W = eloOf(winner(m)), L = eloOf(loser(m));
    eloStep(W, L); eloStep(W.sf[m.t.sf], L.sf[m.t.sf]);
  });
}
reindex();

/* ---------- draw state ---------- */
const drawKeys = t => Object.keys(DRAWS).filter(k => k.startsWith(t.id + '/'));
const pending = key => MATCHES.filter(m => m.key === key && m.w < 0);
function entrants(key){
  const dr = DRAWS[key], ms = MATCHES.filter(m => m.key === key);
  const num = s => /^\d+$/.test(dr.e[s]) ? +dr.e[s] : 999;
  return Object.keys(dr.e).map(s => {
    const lost = ms.find(m => played(m) && loser(m) === s);
    const won = ms.find(m => played(m) && m.round.toLowerCase() === 'final' && winner(m) === s);
    const next = ms.find(m => m.w < 0 && (m.a === s || m.b === s));
    return {s, seed:dr.e[s], lost, won, next, out:!!lost};
  }).sort((x, y) => num(x.s) - num(y.s) || x.out - y.out || pName(x.s).localeCompare(pName(y.s)));
}

/* ---------- HTML pieces ---------- */
const pct = x => x === null ? '—' : Math.round(x * 100) + '%';
const formChips = s => `<span class="form">${recent(s, 10).reverse().map(m => {
  const w = winner(m) === s;
  return `<i class="${w ? 'w' : 'l'}" title="${w ? 'Won' : 'Lost'} vs ${esc(pName(opp(m, s)))} · ${esc(m.t.name)}, ${esc(m.round)}${m.sc ? ' · ' + esc(m.sc) : ''}">${w ? 'W' : 'L'}</i>`;
}).join('')}</span>`;
const surfaceTable = s => {
  const r = surfaceRec(s);
  return `<div class="sfrec">${['hard','clay','grass'].map(sf => `<div><span><i class="dot ${sf}"></i>${SF[sf]}</span><span class="track"><span class="fill ${sf}" style="width:${r[sf].pct === null ? 0 : r[sf].pct * 100}%"></span></span><b class="mono">${pct(r[sf].pct)}</b><span class="ex mono">${r[sf].w}–${r[sf].l}</span></div>`).join('')}</div>`;
};
const r0 = x => Math.round(x);
// A pending match with both players known: probability bar plus the full working
function predCard(m){
  const sf = m.t.sf, P = predict(m.a, m.b, sf), pa = P.p, pb = 1 - pa;
  const sa = surfaceRec(m.a)[sf], sb = surfaceRec(m.b)[sf], ra = record(m.a), rb = record(m.b);
  const ms = h2h(m.a, m.b).filter(counts), wa = ms.filter(x => winner(x) === m.a).length;
  const seed = s => { const e = DRAWS[m.key].e[s]; return e ? ` <span class="ex">(${esc(e)})</span>` : ''; };
  return `<div class="pred">
  <p class="eyebrow">${esc(m.round)} · ${esc(m.tour)}</p>
  <div class="pn"><span>${pLink(m.a)}${seed(m.a)}</span><b class="mono">${pct(pa)}</b></div>
  <div class="pbar" role="img" aria-label="Win probability: ${esc(pName(m.a))} ${pct(pa)}, ${esc(pName(m.b))} ${pct(pb)}"><span style="width:${pa * 100}%"></span></div>
  <div class="pn"><span>${pLink(m.b)}${seed(m.b)}</span><b class="mono">${pct(pb)}</b></div>
  ${P.thin ? '<p class="ex warn">Low confidence: one player has fewer than 8 rated matches.</p>' : ''}
  <details class="why"><summary>How this is calculated</summary>
    <table class="basis"><thead><tr><th></th><th>${esc(pName(m.a))}</th><th>${esc(pName(m.b))}</th></tr></thead><tbody>
      <tr><td>Overall Elo</td><td class="mono">${r0(P.ea.r)} <span class="ex">(${P.ea.n} m)</span></td><td class="mono">${r0(P.eb.r)} <span class="ex">(${P.eb.n} m)</span></td></tr>
      <tr><td>${SF[sf]}-court Elo</td><td class="mono">${r0(P.ea.sf[sf].r)} <span class="ex">(${P.ea.sf[sf].n} m)</span></td><td class="mono">${r0(P.eb.sf[sf].r)} <span class="ex">(${P.eb.sf[sf].n} m)</span></td></tr>
      <tr><td>Blended (50/50)</td><td class="mono"><b>${r0(P.ra)}</b></td><td class="mono"><b>${r0(P.rb)}</b></td></tr>
      <tr><td>${YEAR} record</td><td class="mono">${ra.w}–${ra.l}</td><td class="mono">${rb.w}–${rb.l}</td></tr>
      <tr><td>${SF[sf]}-court record</td><td class="mono">${sa.w}–${sa.l} · ${pct(sa.pct)}</td><td class="mono">${sb.w}–${sb.l} · ${pct(sb.pct)}</td></tr>
      <tr><td>Head-to-head</td><td class="mono">${wa}</td><td class="mono">${ms.length - wa}</td></tr>
      <tr><td>Last 10</td><td>${formChips(m.a)}</td><td>${formChips(m.b)}</td></tr>
    </tbody></table>
    <p class="ex">P(${esc(pName(m.a))}) = 1 / (1 + 10<sup>(${r0(P.rb)} − ${r0(P.ra)}) / 400</sup>) = <b>${pct(pa)}</b>. Records, head-to-head and form are shown for context; they already feed the Elo ratings and are not added again. <a href="${BASE}players.html#method">About the model</a></p>
  </details>
</div>`;
}
// A pending match in two short lines, for the home page: names and round, then the split bar. predCard has the working.
const RABBR = {'first round':'R1','second round':'R2','third round':'R3','fourth round':'R4',quarterfinals:'QF',semifinals:'SF',final:'F'};
function predRow(m){
  const pa = predict(m.a, m.b, m.t.sf).p, pb = 1 - pa;
  const side = (s, p) => { const e = DRAWS[m.key].e[s]; return `<span class="${p > .5 ? 'fav' : ''}">${pLink(s)}${e ? ` <span class="ex">(${esc(e)})</span>` : ''}</span>`; };
  return `<li class="prow">
  <div class="pnames">${side(m.a, pa)}<span class="ex mono" title="${esc(m.round)} · ${esc(m.tour)}">${RABBR[m.round.toLowerCase()] || esc(m.round)}</span>${side(m.b, pb)}</div>
  <div class="pline"><b class="mono">${pct(pa)}</b><div class="pbar" role="img" aria-label="Win probability: ${esc(pName(m.a))} ${pct(pa)}, ${esc(pName(m.b))} ${pct(pb)}"><span style="width:${pa * 100}%"></span></div><b class="mono">${pct(pb)}</b></div>
</li>`;
}

/* ---------- storylines ----------
   Newsworthy results picked from the draws of the last two weeks: upsets by seeding, world ranking (top 10) or the
   Elo odds before the match, and long runs by qualifiers, wildcards and unseeded players. Generated, not press reports. */
const ENTRY = {Q:'Qualifier', WC:'Wildcard', LL:'Lucky loser', PR:'Protected-ranking entry'};
const REACHED = {quarterfinals:'the quarterfinals', semifinals:'the semifinals', final:'the final'};
function storylines(n = 6, days = 14){
  const fresh = t => status(t) !== 'up' && TODAY - d(t.e) <= days * 864e5;
  const age = t => status(t) === 'live' ? 0 : (TODAY - d(t.e)) / 864e5 * .03;
  const seedNo = (key, s) => /^\d+$/.test(DRAWS[key].e[s]) ? +DRAWS[key].e[s] : 99;
  const who = (key, s) => { const e = DRAWS[key].e[s]; return `${ENTRY[e] ? ENTRY[e] + ' ' : ''}${pName(s)}`; };
  const out = [];
  MATCHES.filter(m => counts(m) && fresh(m.t) && m.pre < .5).forEach(m => {
    const w = winner(m), l = loser(m), nw = seedNo(m.key, w), nl = seedNo(m.key, l);
    const rl = (TOP[l] || {}).rk, rw = (TOP[w] || {}).rk;
    const bySeed = nl < 99 && nw > nl && (nw === 99 || nw - nl >= 5), byRank = rl && !(rw && rw < rl);
    if (!bySeed && !byRank) return;
    const big = nl <= 4 || rl <= 5, fin = m.round.toLowerCase() === 'final';
    out.push({m, t:m.t, tag:'Upset', key:`${m.key}/${w}`,
      score:(1 - m.pre) + (nl <= 4 ? .3 : nl <= 8 ? .15 : 0) + (rl ? (11 - rl) * .03 : 0) + m.ro * .04 + (nw === 99 ? .1 : 0) - age(m.t),
      h:`${who(m.key, w)} ${fin ? 'beats' : big ? 'knocks out' : 'upsets'} ${rl ? `world No. ${rl}` : `No. ${nl} seed`} ${pName(l)}${fin ? ' for the title' : ''}`,
      p:`${m.round} · ${m.sc}. Court Atlas’s Elo gave ${pName(w)} a ${pct(m.pre)} chance before the match.`});
  });
  // Long runs: an unseeded player, qualifier or wildcard reaching the quarterfinals or further
  T.filter(fresh).forEach(t => drawKeys(t).filter(k => !k.endsWith('/Team')).forEach(key => entrants(key).forEach(e => {
    if (seedNo(key, e.s) < 99) return;
    const ms = MATCHES.filter(m => m.key === key && (m.a === e.s || m.b === e.s)), last = ms[ms.length - 1];
    const far = last && REACHED[last.round.toLowerCase()];
    if (!far) return;
    const tag = ENTRY[DRAWS[key].e[e.s]] ? 'Long run' : 'Unseeded run';
    out.push({t, tag, key:`${key}/${e.s}`, score:.6 + last.ro * .08 + (e.won ? .3 : 0) + (ENTRY[DRAWS[key].e[e.s]] ? .1 : 0) - age(t),
      h:e.won ? `${who(key, e.s)} wins ${t.name} unseeded` : `${who(key, e.s)} ${e.out ? 'reached' : 'is into'} ${far} in ${t.city}`,
      p:`${record(e.s, m => m.key === key).w} wins in the draw${e.won ? '' : e.out ? `, then lost to ${pName(winner(e.lost))}` : `, next ${pName(opp(e.next, e.s)) || 'opponent to be decided'}`}.`});
  })));
  // Best first, one story per player and event, at most three per event so one draw does not fill the list
  const per = {}, seen = new Set();
  return out.sort((a, b) => b.score - a.score).filter(x => {
    if (seen.has(x.key) || (per[x.t.id] || 0) >= 3) return false;
    seen.add(x.key); per[x.t.id] = (per[x.t.id] || 0) + 1; return true;
  }).slice(0, n);
}
const storyCard = x => `<li><a class="story" href="${tHref(x.t)}">
  <span class="eyebrow"><span class="tag">${x.tag}</span>${esc(x.t.name)}</span>
  <h3>${esc(x.h)}</h3>
  <p>${esc(x.p)}</p>
</a></li>`;

const matchLine = (m, focus) => {
  if (!played(m)) return `<li><span>${pLink(m.a)} <span class="ex">vs</span> ${pLink(m.b)}</span><span class="st up">Not played</span></li>`;
  const w = winner(m), l = loser(m);
  return `<li class="${focus ? (w === focus ? 'won' : 'lost') : ''}"><span><b>${pLink(w)}</b> <span class="ex">d.</span> ${pLink(l)}</span><span class="mono ex">${esc(m.sc || '—')}</span></li>`;
};
/* ---------- team events (Davis Cup Finals, from TIES) ---------- */
const tieKey = t => typeof TIES !== 'undefined' && TIES[`${t.id}/Team`] ? `${t.id}/Team` : null;
const WD = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const dayLabel = s => s ? `${WD[d(s).getDay()]}, ${fmt(s)}` : 'Date TBA';
const isoDay = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
const tieWin = x => x.w === 0 ? x.a : x.w === 1 ? x.b : '';
// Ties in bracket order, each side named; sides still to be decided name the ties that feed them
function tieRounds(key){
  const {order, ties} = TIES[key];
  const by = r => ties.filter(x => x.r.toLowerCase() === r);
  const qf = by('quarterfinals').sort((x, y) => order.indexOf(x.a) - order.indexOf(y.a)), sf = by('semifinals'), fi = by('final');
  const from = f => !f ? {c:'', l:'TBD'} : tieWin(f) ? {c:tieWin(f), l:nation(tieWin(f))}
    : f.a && f.b ? {c:'', l:`${nation(f.a)} or ${nation(f.b)}`} : {c:'', l:`${f.r.replace(/s$/, '')} winner`};
  const side = (c, f) => c ? {c, l:nation(c)} : from(f);
  return [
    ...qf.map(x => ({...x, A:side(x.a), B:side(x.b)})),
    ...sf.map((x, i) => ({...x, A:side(x.a, qf[2 * i]), B:side(x.b, qf[2 * i + 1])})),
    ...fi.map(x => ({...x, A:side(x.a, sf[0]), B:side(x.b, sf[1])})),
    ...ties.filter(x => ![...qf, ...sf, ...fi].includes(x)).map(x => ({...x, A:side(x.a), B:side(x.b)})),
  ];
}
const tieLive = x => x.w < 0 && (x.sa !== null || x.rb.some(r => r.sc));
const tieLine = x => {
  if (x.w >= 0){
    const [W, L] = x.w === 0 ? [x.A, x.B] : [x.B, x.A];
    return `<li><span><span class="ex mono">${dayLabel(x.d)}</span> <b>${esc(W.l)}</b> <span class="ex">d.</span> ${esc(L.l)}</span><span class="mono ex">${Math.max(x.sa, x.sb)}–${Math.min(x.sa, x.sb)}</span></li>`;
  }
  const tag = tieLive(x) ? `<span class="st live">Live ${x.sa ?? 0}–${x.sb ?? 0}</span>` : `<span class="st up">${x.d === isoDay(TODAY) ? 'Today' : 'Not played'}</span>`;
  return `<li><span><span class="ex mono">${dayLabel(x.d)}</span> ${esc(x.A.l)} <span class="ex">vs</span> ${esc(x.B.l)}</span>${tag}</li>`;
};
const rubberLine = (x, r, i) => {
  const lbl = `<span class="ex">${r.a.length > 1 || r.b.length > 1 || i === 2 ? 'Doubles' : `Singles ${i + 1}`}:</span>`;
  const ns = ps => ps.map(nameLink).join(' / ');
  if (r.w >= 0){
    const [wp, lp, wc] = r.w === 0 ? [r.a, r.b, x.A.c] : [r.b, r.a, x.B.c];
    return `<li><span>${lbl} <b>${ns(wp)}</b> <span class="ex">(${esc(wc)}) d.</span> ${ns(lp)}</span><span class="mono ex">${esc(r.sc)}</span></li>`;
  }
  if (r.np) return `<li><span>${lbl} ${ns(r.a)} <span class="ex">vs</span> ${ns(r.b)}</span><span class="ex">Not needed</span></li>`;
  if (r.a.length && r.b.length) return `<li><span>${lbl} ${ns(r.a)} <span class="ex">vs</span> ${ns(r.b)}</span>${r.sc ? `<span class="mono ex">${esc(r.sc)}</span>` : '<span class="st up">Not played</span>'}</li>`;
  return `<li><span>${lbl} <span class="ex">Players named on the day</span></span></li>`;
};
// Where each team stands: champion, out (and where), or its next tie
function teamStatus(key, c){
  const ts = tieRounds(key).filter(x => x.A.c === c || x.B.c === c);
  const lost = ts.find(x => x.w >= 0 && tieWin(x) !== c), next = ts.find(x => x.w < 0);
  if (lost) return {out:true, txt:`Lost ${lost.r.replace(/s$/, '').toLowerCase()} to ${nation(tieWin(lost))}`};
  if (next) return {out:false, txt:`${next.r}: ${dayLabel(next.d)}`};
  return {out:false, txt:ts.some(x => x.r.toLowerCase() === 'final' && tieWin(x) === c) ? '🏆 Champion' : 'In'};
}
const teamsLeft = key => TIES[key].teams.filter(x => !teamStatus(key, x.c).out).length;
function tiesSection(t, key){
  const all = tieRounds(key), {teams, order} = TIES[key];
  const rounds = [...new Set(all.map(x => x.r))];
  const sorted = [...teams].sort((x, y) => order.indexOf(x.c) - order.indexOf(y.c));
  return `<section class="tsec" id="ties">
  <div class="sec-head"><div><p class="eyebrow">${teams.length} teams · ${teamsLeft(key)} still in</p><h2>Ties and schedule</h2></div></div>
  <p class="ex">Every tie is played in one day: two singles rubbers, then doubles if it is 1–1. First to two rubbers goes through.</p>
  ${rounds.map(r => `<h3 class="subh">${esc(r)}</h3>${all.filter(x => x.r === r).map(x => `<details class="round"${x.w < 0 && x.A.c && x.B.c || x.d === isoDay(TODAY) ? ' open' : ''}><summary>${esc(x.A.l)} <span class="ex">vs</span> ${esc(x.B.l)} <span class="ex">· ${dayLabel(x.d)}${x.w >= 0 ? ` · ${esc(nation(tieWin(x)))} won ${Math.max(x.sa, x.sb)}–${Math.min(x.sa, x.sb)}` : tieLive(x) ? ` · live ${x.sa ?? 0}–${x.sb ?? 0}` : ''}</span></summary><ul class="mlist">${x.A.c && x.B.c ? x.rb.map((rb, i) => rubberLine(x, rb, i)).join('') : '<li><span class="ex">Teams set once the earlier ties are played.</span></li>'}</ul></details>`).join('')}`).join('')}
  <h3 class="subh">Teams</h3>
  ${sorted.map(x => { const s = teamStatus(key, x.c); return `<details class="round"><summary>${x.seed ? `<span class="ex mono">${esc(x.seed)}</span> ` : ''}<b>${esc(nation(x.c))}</b> <span class="ex">· ${esc(s.txt)}${x.cap ? ` · captain ${esc(x.cap)}` : ''}</span></summary>
  <ul class="mlist">${x.p.map(([n, sr, dr]) => `<li><span>${nameLink(n)}</span><span class="mono ex">${sr ? `singles No. ${sr}` : ''}${sr && dr ? ' · ' : ''}${dr ? `doubles No. ${dr}` : ''}</span></li>`).join('')}</ul></details>`; }).join('')}
</section>`;
}
// The ties for a home-page card: the earliest round still being played, then when the later rounds are
function tieCard(key){
  const all = tieRounds(key), cur = all.find(x => x.w < 0);
  if (!cur) return '';
  const later = [...new Set(all.filter(x => x.r !== cur.r && all.indexOf(x) > all.indexOf(cur)).map(x => x.r))]
    .map(r => { const ds = [...new Set(all.filter(x => x.r === r).map(x => x.d))].filter(Boolean).sort(); return `${r} ${ds.length > 1 ? `${fmt(ds[0])}–${d(ds.at(-1)).getDate()}` : ds.length ? fmt(ds[0]) : 'TBA'}`; });
  return `<h5 class="subh">${esc(cur.r)}</h5><ul class="mlist">${all.filter(x => x.r === cur.r).sort((x, y) => x.d.localeCompare(y.d)).map(tieLine).join('')}</ul>${later.length ? `<span class="ex">Then: ${esc(later.join(' · '))}</span>` : ''}`;
}

const methodNote = () => `<div class="panel method" id="method">
  <h3>How the win probabilities work</h3>
  <p>Every completed match in the ${YEAR} draws this site covers (${MATCHES.filter(counts).length.toLocaleString('en-US')} matches from ${Object.keys(DRAWS).length} Wikipedia draw pages, walkovers excluded) updates an Elo rating. Everyone starts at ${ELO0}; after each match the winner gains and the loser drops K × (1 − expected score), with K = 250 / (matches played + 5)<sup>0.4</sup>, so a player’s rating moves less as their record grows. A separate rating is kept for hard, clay and grass. For a match, each player’s overall and surface ratings are averaged, and the chance of winning is 1 / (1 + 10<sup>(opponent − player) / 400</sup>).</p>
  <p class="ex">Limits: only covered tournaments count (no Challengers, qualifying or most 250s), every rating starts fresh in January, and injuries or retirements mid-event are not modelled. Treat the numbers as an estimate, not a forecast.</p>
</div>`;

/* ---------- live topic page content ----------
   What the home, Players and Statistics pages show, written into the static HTML by build.mjs for crawlers that
   do not run JavaScript, and re-rendered by the pages as results come in or a filter changes. */
const TOURNAME = {ATP:'ATP men', WTA:'WTA women'};
// Home: the four Slam champions and the last three and next three events
const slamBoard = () => SLAM_IDS.map(id => TBY[id]).map(t => `<div>
  <span class="slam"><i class="dot ${t.sf}"></i>${t.name}</span>
  ${['ATP','WTA'].map(tour => { const r = t.res.find(x => x.t === tour); return `<span class="w">${r ? nameLink(r.w) : `<span class="ex">${status(t) === 'up' ? range(t) : 'In progress'}</span>`} <small>${tour}</small></span>`; }).join('\n  ')}
</div>`).join('');
function recentList(){
  const sorted = [...T].sort((a,b) => d(a.s) - d(b.s));
  const done = sorted.filter(t => status(t) === 'done').slice(-3), next = sorted.filter(t => status(t) !== 'done').slice(0, 3);
  return [...done, ...next].map(t => {
    const st = status(t), sub = t.res[0] ? `Won by ${t.res.map(r => r.w).join(' · ')}` : `${range(t)} · ${t.city}`;
    return `<a href="${tHref(t)}"><i class="dot ${t.sf}"></i><span><span class="nm">${t.name}</span><br><span class="sub">${sub}</span></span><span class="st ${st}">${ST[st]}</span></a>`;
  }).join('')
  // Once the season is over, fill the upcoming slots with next season's first events (NEXT in season.js; no pages yet, so they link to Wikipedia).
  // Not in an archive (ROOT_UP set): next season has its own pages by then, linked from the archive banner.
  + (typeof NEXT === 'undefined' || ROOT_UP ? [] : NEXT.filter(t => TODAY <= d(t.e)).slice(0, 3 - next.length)).map(t =>
    `<a href="${wikiUrl(t.w)}" rel="external"><i class="dot ${t.sf}"></i><span><span class="nm">${t.name} ${d(t.s).getFullYear()}</span><br><span class="sub">${range(t)}${t.approx ? ' (tentative)' : ''} · ${t.city}</span></span><span class="st ${status(t)}">${ST[status(t)]}</span></a>`).join('');
}
// Statistics: ranking points and covered titles per tour, then career majors. v is 'all', 'ATP' or 'WTA'.
function statsHtml(v){
  const tours = v === 'all' ? ['ATP','WTA'] : [v];
  const panel = (title, cap, bars, wide) => `<div class="panel chart"${wide ? ' style="grid-column:1/-1"' : ''}><h3>${title}</h3><p class="cap">${cap}</p><div class="hbars">${bars}</div></div>`;
  const titles = tour => {
    const c = {};
    T.forEach(t => t.res.forEach(r => { if (r.t === tour){ (c[r.w] = c[r.w] || {n:r.w, v:0, ev:[]}); c[r.w].v++; c[r.w].ev.push(t.name); } }));
    return Object.values(c).sort((a,b) => b.v - a.v || a.n.localeCompare(b.n)).slice(0,10);
  };
  const slams = tours.flatMap(t => PLAYERS[t].map(p => ({...p, t}))).filter(p => p.gs > 0).sort((a,b) => b.gs - a.gs);
  return tours.map(tour =>
      panel(`${tour} ranking points`, `Top 10, rankings of ${RANKED}`,
        hbarsHtml(PLAYERS[tour].map(p => ({n:`${p.rk}. ${p.n}`, v:p.pts, tip:`${p.n} · ${p.co} · ${p.pts.toLocaleString('en-US')} pts`})), 12000, [0,3000,6000,9000,12000], ''))
    + panel(`${tour} titles in covered events`, `Only the ${T.length} tournaments this site covers (Slams, 1000s, 500s and some 250s), not the full ${YEAR} season`,
        hbarsHtml(titles(tour).map(r => ({n:r.n, v:r.v, tip:`${r.n} · ${r.ev.join(', ')}`})), 6, [0,2,4,6], ''))).join('')
    + panel(`Career Grand Slam singles titles, current top 10${tours.length > 1 ? 's' : ''}`, `Through the ${GS_THROUGH}, ${tours.length > 1 ? 'ATP and WTA combined' : TOURNAME[v]} · <a href="${BASE}${ROOT_UP}archive.html">every champion since 2000 →</a>`,
        hbarsHtml(slams.map(p => ({n:tours.length > 1 ? `${p.n} (${p.t})` : p.n, v:p.gs, tip:`${p.n} · ${p.gs} major titles`})), 8, [0,2,4,6,8], ''), true);
}
const statsSrc = () => srcStatic([[RANK_SRC.ATP, 'Wikipedia, ATP rankings'], [RANK_SRC.WTA, 'Wikipedia, WTA rankings']], `ranking points of ${RANKED} · compiled ${COMPILED}`)
  + `<p class="src">Titles: the finals on each <a href="${BASE}season.html">tournament page</a>, each linked to its Wikipedia draw (fetched ${et(FETCHED)}). Career majors: <a href="${wikiUrl("List of Grand Slam men's singles champions")}" rel="external">men’s</a> and <a href="${wikiUrl("List of Grand Slam women's singles champions")}" rel="external">women’s</a> champions lists on Wikipedia, through the ${GS_THROUGH}.</p>`;
// Players: the top-10 cards and the profile panel of the selected player (a PLAYERS entry with its tour)
const topPlayers = tours => tours.flatMap(t => PLAYERS[t].map(p => ({...p, tour:t})));
function playerFinals(p){
  const out = [];
  T.forEach(t => t.res.forEach(r => {
    if (r.w === p.n) out.push({t, won:true, o:r.r, sc:r.sc});
    else if (r.r === p.n) out.push({t, won:false, o:r.w, sc:r.sc});
  }));
  return out.sort((a,b) => d(a.t.s) - d(b.t.s));
}
const playerCards = (tours, sel) => tours.map(t => `${tours.length > 1 ? `<h2 class="grouph">${TOURNAME[t]}</h2>` : ''}<div class="players" data-tour="${t}">${topPlayers([t]).map(p => {
    const w = playerFinals(p).filter(x => x.won).length, r = record(slugify(p.n));
    return `<button type="button" class="pc" aria-pressed="${p.n === sel}" data-k="${p.n}">
      <div class="ptop"><div><h3>${p.n}</h3><div class="en">${p.co}</div></div><div class="rank">${p.rk}</div></div>
      <div class="kv"><span>Points<b>${p.pts.toLocaleString('en-US')}</b></span><span>W–L (covered)<b>${r.w}–${r.l}</b></span><span>Titles (covered)<b>${w}</b></span></div>
    </button>`;
  }).join('')}</div>`).join('');
function playerDetail(p){
  const f = playerFinals(p), s = slugify(p.n);
  return `<div>
      <p class="eyebrow">World No. ${p.rk} · ${p.tour}</p><h3><a class="pl" href="${pHref(s)}">${p.n}</a></h3>
      <p style="margin-top:10px;max-width:52ch">${p.style}</p>
      <dl class="facts">
        <div><dt>Country</dt><dd>${p.co}</dd></div>
        <div><dt>Age</dt><dd class="num">${age(p.b)} <span class="ex">(born ${fmt(p.b)}, ${p.b.slice(0,4)})</span></dd></div>
        <div><dt>Plays</dt><dd>${p.h}</dd></div>
        <div><dt>Ranking points</dt><dd class="num">${p.pts.toLocaleString('en-US')}</dd></div>
        <div><dt>Career major singles titles</dt><dd class="num">${p.gs}</dd></div>
        <div><dt>Racket</dt><dd>${p.racket}</dd></div>
        <div><dt>Elo rating</dt><dd class="num">${Math.round(eloOf(s).r)} <span class="ex">from ${eloOf(s).n} covered matches</span></dd></div>
      </dl>
      <a class="slamlink" href="${pHref(s)}">Full profile: head-to-head and every ${YEAR} result →</a>
      ${srcStatic([[pWiki(s), `Wikipedia, ${PEOPLE[s][2] || p.n}`], [RANK_SRC[p.tour], `Wikipedia, ${p.tour} rankings`]], `rankings of ${RANKED} · compiled ${COMPILED}`)}
    </div>
    <div class="tablebox">
      <p class="eyebrow" style="margin-bottom:6px">Last 10 matches</p>
      ${formChips(s)}
      <p class="eyebrow" style="margin:14px 0 6px">Win rate by surface, ${YEAR}</p>
      ${surfaceTable(s)}
      <p class="eyebrow" style="margin:14px 0 6px">${YEAR} finals (covered events)</p>
      ${f.length ? `<table><thead><tr><th>Tournament</th><th>Result</th><th>Opponent</th><th>Score</th></tr></thead><tbody>${f.map(x => `<tr><td><i class="dot ${x.t.sf}"></i> <a href="${tHref(x.t)}">${x.t.name}</a> <span class="ex mono">${fmt(x.t.e)}</span></td><td>${x.won ? '<b>Won</b>' : 'Runner-up'}</td><td>${nameLink(x.o)}</td><td class="mono ex">${x.sc}</td></tr>`).join('')}</tbody></table>` : `<p class="ex">No ${YEAR} finals among the tournaments covered on this site.</p>`}
      <p class="src">Form and surface records: ${pMatches(s).filter(counts).length} matches from ${new Set(pMatches(s).map(m => m.key)).size} Wikipedia draw pages, fetched ${et(FETCHED)}. <a href="${pHref(s)}#sources">Every source</a></p>
    </div>`;
}

/* ---------- full pages ---------- */
function tournamentBody(t){
  const st = status(t), keys = drawKeys(t), tk = tieKey(t);
  const res = t.res.length ? `<div class="panel tbox"><h2>Final${t.res.length > 1 ? 's' : ''}</h2><div class="res">${t.res.map(r => `<span class="tour">${r.t}</span><span>🏆 <b>${nameLink(r.w)}</b> <span class="ex">d.</span> ${nameLink(r.r)}</span><span class="score">${esc(r.sc)}</span>`).join('')}</div>
    ${t.note ? `<p class="ex">${esc(t.note)}</p>` : ''}
</div>` : '';
  const draws = keys.filter(k => !k.endsWith('/Team')).map(key => {
    const tour = key.split('/')[1], dr = DRAWS[key], pend = pending(key), ent = entrants(key);
    const alive = ent.filter(e => !e.out).length;
    const rounds = dr.rounds.map((r, i) => ({r, ms:MATCHES.filter(m => m.key === key && m.round === r)})).filter(x => x.ms.length);
    const cur = [...rounds].reverse().find(x => x.ms.some(played));
    return `<section class="tsec" id="${tour.toLowerCase()}">
  <div class="sec-head"><div><p class="eyebrow">${ent.length} players · ${alive} still in</p><h2>${TOURLABEL[tour]}</h2></div></div>
  ${pend.filter(m => m.a && m.b).length ? `<h3 class="subh">${st === 'up' ? 'First matches' : 'Next matches'}</h3><div class="preds">${pend.slice(0, st === 'up' ? 8 : 16).map(predCard).join('')}</div>` : ''}
  <h3 class="subh">Players</h3>
  <ul class="entrants">${ent.map(e => `<li class="${e.out ? 'out' : 'in'}"><span class="sd mono">${esc(e.seed)}</span>${pLink(e.s)} <span class="ex mono">${esc(PEOPLE[e.s][1])}</span><span class="ex">${e.won ? '🏆 Champion' : e.lost ? `Lost ${esc(e.lost.round.toLowerCase())}` : e.next ? `Next: ${esc(e.next.round.toLowerCase())}` : 'In'}</span></li>`).join('')}</ul>
  <h3 class="subh">Draw by round</h3>
  ${[...rounds].reverse().map(x => `<details class="round"${x === cur || x.ms.some(m => !played(m)) ? ' open' : ''}><summary>${esc(x.r)} <span class="ex">${x.ms.filter(played).length}/${x.ms.length} played</span></summary><ul class="mlist">${x.ms.map(m => matchLine(m)).join('')}</ul></details>`).join('')}
</section>`;
  }).join('');
  const none = !keys.filter(k => !k.endsWith('/Team')).length && t.lv !== 'Team'
    ? `<div class="panel tbox"><p>${st === 'done' ? 'The full draw for this event is not in the covered data yet.' : 'The draw has not been published yet. Players and match predictions appear here once it is out.'}${t.approx ? ' Dates are tentative and may change.' : ''}</p></div>` : '';
  return `<div class="page-head">
  <p class="eyebrow">${esc(t.city)}, ${esc(t.co)} · ${t.tour === 'BOTH' ? 'ATP &amp; WTA' : t.tour} ${LV[t.lv].n}</p>
  <h1>${esc(t.name)}</h1>
  <div class="meta"><span class="st ${st}">${ST[st]}</span><span class="chip mono">${range(t)}, ${YEAR}${t.approx ? ' (tentative)' : ''}</span><span class="chip"><i class="dot ${t.sf}"></i>${SF[t.sf]}${t.indoor ? ' · indoor' : ''}</span>${keys.filter(k => !k.endsWith('/Team')).map(k => `<a class="chip" href="#${k.split('/')[1].toLowerCase()}">${TOURLABEL[k.split('/')[1]]} draw ↓</a>`).join('')}${tk ? '<a class="chip" href="#ties">Ties &amp; schedule ↓</a>' : ''}</div>
</div>
${res}${none}${tk ? tiesSection(t, tk) : ''}${draws}
${draws.includes('class="pred"') ? `<section>${methodNote()}</section>` : ''}
<p class="tlinks"><a class="slamlink" href="${BASE}season.html#${t.id}">See it on the season map →</a>${t.lv === 'GS' ? ` <a class="slamlink" href="${BASE}${ROOT_UP}archive.html#${t.id}">${esc(t.name)} champions since 2000 →</a>` : ''}</p>
${srcLine(keys, resKeys(t), tk || [])}`;
}

function playerBody(s){
  const [name, flag] = PEOPLE[s], top = TOP[s], tour = pTour(s);
  const all = record(s), ms = pMatches(s), nxt = ms.filter(m => m.w < 0 && m.a && m.b), e = eloOf(s);
  const tl = titles(s), rk = eloRank(tour).indexOf(s);
  const opps = {};
  ms.filter(counts).forEach(m => { const o = opp(m, s); (opps[o] = opps[o] || {o, w:0, l:0, last:m}); winner(m) === s ? opps[o].w++ : opps[o].l++; opps[o].last = m; });
  const oppRows = Object.values(opps).sort((x, y) => (y.w + y.l) - (x.w + x.l) || MATCHES.indexOf(y.last) - MATCHES.indexOf(x.last));
  const byT = [];
  ms.forEach(m => { let g = byT.find(x => x.key === m.key); if (!g) byT.push(g = {key:m.key, t:m.t, ms:[]}); g.ms.push(m); });
  const keysUsed = [...new Set(ms.map(m => m.key))];
  return `<div class="page-head">
  <p class="eyebrow">${tour}${top ? ` · World No. ${top.rk}` : ''}${flag ? ` · ${esc(top ? top.co : flag)}` : ''}</p>
  <h1>${esc(name)}</h1>
  ${top ? `<p>${esc(top.style)}</p>` : ''}
</div>
<section class="pgrid">
  <div class="panel tbox">
    <h2>${YEAR} at a glance</h2>
    <dl class="facts">
      <div><dt>Win–loss (covered events)</dt><dd class="num">${all.w}–${all.l} <span class="ex">${pct(all.pct)}</span></dd></div>
      <div><dt>Titles (covered events)</dt><dd class="num">${tl.length}${tl.length ? ` <span class="ex">${tl.map(m => esc(m.t.name)).join(', ')}</span>` : ''}</dd></div>
      <div><dt>Elo rating</dt><dd class="num">${r0(e.r)} <span class="ex">${rk >= 0 ? `No. ${rk + 1} on the ${tour} tour by Elo` : `from ${e.n} matches`}</span></dd></div>
      ${top ? `<div><dt>Ranking points</dt><dd class="num">${top.pts.toLocaleString('en-US')} <span class="ex">${RANKED}</span></dd></div>
      <div><dt>Age</dt><dd class="num">${age(top.b)} <span class="ex">(born ${fmt(top.b)}, ${top.b.slice(0, 4)})</span></dd></div>
      <div><dt>Plays</dt><dd>${esc(top.h)}</dd></div>
      <div><dt>Career major singles titles</dt><dd class="num">${top.gs}</dd></div>
      <div><dt>Racket</dt><dd>${esc(top.racket)}</dd></div>` : ''}
    </dl>
  </div>
  <div class="panel tbox">
    <h2>Win rate by surface</h2>
    ${surfaceTable(s)}
    <h3 class="subh">Last 10 matches</h3>
    ${formChips(s)}
    <ul class="mlist">${recent(s, 10).map(m => `<li class="${winner(m) === s ? 'won' : 'lost'}"><span><b>${winner(m) === s ? 'W' : 'L'}</b> vs ${pLink(opp(m, s))} <span class="ex">· <a href="${tHref(m.t)}">${esc(m.t.name)}</a>, ${esc(m.round.toLowerCase())}</span></span><span class="mono ex">${esc(m.sc)}</span></li>`).join('')}</ul>
  </div>
</section>
${nxt.length ? `<section><div class="sec-head"><div><p class="eyebrow">${esc(nxt[0].t.name)}</p><h2>Next match</h2></div></div><div class="preds">${nxt.map(predCard).join('')}</div></section>` : ''}
<section>
  <div class="sec-head"><div><p class="eyebrow">Covered ${YEAR} draws</p><h2>Head-to-head</h2></div></div>
  <div class="panel tablebox" style="padding:8px 14px"><table><thead><tr><th>Opponent</th><th class="n">W–L</th><th>Last meeting</th></tr></thead><tbody>
  ${oppRows.map(r => `<tr><td>${pLink(r.o)}</td><td class="n mono">${r.w}–${r.l}</td><td><span class="ex"><a href="${tHref(r.last.t)}">${esc(r.last.t.name)}</a>, ${esc(r.last.round.toLowerCase())} · ${winner(r.last) === s ? 'won' : 'lost'} ${esc(r.last.sc)}</span></td></tr>`).join('')}
  </tbody></table></div>
</section>
<section>
  <div class="sec-head"><div><p class="eyebrow">${ms.length} matches</p><h2>All ${YEAR} results</h2></div></div>
  ${[...byT].reverse().map(g => `<details class="round"><summary><a href="${tHref(g.t)}">${esc(g.t.name)}</a> <span class="ex">${range(g.t)} · ${g.ms.map(m => m.w < 0 ? '·' : winner(m) === s ? 'W' : 'L').join(' ')}</span></summary><ul class="mlist">${g.ms.map(m => matchLine(m, s)).join('')}</ul></details>`).join('')}
</section>
<section>
  <div class="panel tbox srcbox" id="sources">
    <h3>Sources</h3>
    <p class="src">Profile: <a href="${pWiki(s)}" rel="external">Wikipedia, ${esc(PEOPLE[s][2] || name)}</a>${top ? ` · ranking: <a href="${RANK_SRC[tour]}" rel="external">Wikipedia, ${tour} rankings</a> of ${RANKED} · compiled ${COMPILED}` : ''}</p>
    <p class="src">Matches, form, surface records and Elo come from these draw pages, fetched <time datetime="${FETCHED}">${et(FETCHED)}</time>:</p>
    <ul class="srclist">${keysUsed.map(k => `<li><a href="${SRC[k].u}" rel="external">${esc(srcTitle(SRC[k].u))}</a> <span class="ex">revised ${et(SRC[k].at)}</span></li>`).join('')}</ul>
  </div>
</section>`;
}
