/* Court Atlas data shared by every season: levels, surfaces, history, rackets, strings and past Grand Slam champions.
   Each season's tournaments, rankings and draws are in src/seasons/<year>/ (season.js, draws.js). */
const LV = {GS:{n:'Grand Slam',r:9},Finals:{n:'Season Finals',r:7.5},'1000':{n:'1000',r:7},Team:{n:'Team event',r:6},'500':{n:'500',r:5.5},'250':{n:'250',r:4.5}};
const SF = {hard:'Hard',clay:'Clay',grass:'Grass'};

const HISTORY = [
 {y:'1874',t:'Wingfield patents lawn tennis',d:'Major Walter Clopton Wingfield sold boxed sets of a game he called "Sphairistikè", splitting the modern game off from real tennis.'},
 {y:'1877',t:'The first Wimbledon',d:'The All England Club held its first Championships. The 15-30-40 scoring and court dimensions were fixed around this time.',big:true},
 {y:'1881',t:'U.S. National Championships begin',d:'The forerunner of the US Open. It moved to Flushing Meadows and hard courts in 1978.'},
 {y:'1891',t:'French Championships begin',d:'Open only to members of French clubs until 1925. Stade Roland Garros opened in 1928.'},
 {y:'1900',t:'Davis Cup founded',d:'Started as a USA vs. Great Britain match. The women’s competition, now the Billie Jean King Cup, followed in 1963.'},
 {y:'1905',t:'Australasian Championships',d:'The forerunner of the Australian Open. It moved from grass to hard courts at Melbourne Park in 1988.'},
 {y:'1938',t:'Don Budge wins the first calendar Grand Slam',d:'All four majors in one year. Among men, only Rod Laver (1962, 1969) has done it since.'},
 {y:'1968',t:'The Open Era begins',d:'Professionals were allowed into the majors, putting amateurs and pros in the same draws.',big:true},
 {y:'1972–73',t:'ATP, WTA and computer rankings',d:'The ATP formed in 1972 and Billie Jean King led the founding of the WTA in 1973. ATP computer rankings started that year, and the US Open paid men and women equally for the first time.'},
 {y:'1988',t:'Steffi Graf’s Golden Slam',d:'All four majors plus Olympic gold in Seoul, the year tennis returned as a full Olympic sport.',big:true},
 {y:'2006',t:'Hawk-Eye challenges arrive',d:'Electronic review debuted in Miami and at the US Open and changed how calls are disputed.'},
 {y:'2022',t:'One final-set tiebreak for all majors',d:'All four Grand Slams adopted a 10-point tiebreak at 6–6 in the deciding set.'},
 {y:'2025',t:'Wimbledon replaces line judges',d:'After 148 years, every court switched to electronic line calling.'},
 {y:'2026',t:'Alcaraz completes the career Grand Slam',d:'He won the Australian Open at 22. Later that year Zverev won Roland Garros and the US Open back to back.',big:true},
];
const RECORDS = [
 ['Men','Novak Djokovic','Serbia',24],['Men','Rafael Nadal','Spain',22],['Men','Roger Federer','Switzerland',20],
 ['Women','Margaret Court','Australia',24],['Women','Serena Williams','USA',23],['Women','Steffi Graf','Germany',22],
];
const SLAMS = [
 {n:'Australian Open',sf:'hard',d:'January · Melbourne · since 1905 · hard (GreenSet)'},
 {n:'Roland Garros',sf:'clay',d:'May–June · Paris · since 1891 · red clay'},
 {n:'Wimbledon',sf:'grass',d:'June–July · London · since 1877 · grass, all-white dress code'},
 {n:'US Open',sf:'hard',d:'Aug–Sept · New York · since 1881 · hard (Laykold)'},
];
const RACKETS = [
 {m:'Babolat Pure Aero 98',h:98,w:305,p:'16×20',who:'Carlos Alcaraz'},
 {m:'Babolat Pure Drive',h:100,w:300,p:'16×19',who:''},
 {m:'Head Speed MP',h:100,w:300,p:'16×19',who:'Jannik Sinner (Speed line)'},
 {m:'Head Speed Pro',h:100,w:310,p:'18×20',who:'Novak Djokovic (Speed line)'},
 {m:'Head Gravity Pro',h:100,w:315,p:'18×20',who:'Alexander Zverev (Gravity line)'},
 {m:'Wilson Pro Staff 97',h:97,w:315,p:'16×19',who:''},
 {m:'Wilson Blade 98 16×19',h:98,w:305,p:'16×19',who:'Aryna Sabalenka (Blade line)'},
 {m:'Wilson Clash 100',h:100,w:295,p:'16×19',who:''},
 {m:'Yonex EZONE 98',h:98,w:305,p:'16×19',who:''},
 {m:'Yonex VCORE 98',h:98,w:305,p:'16×19',who:''},
 {m:'Tecnifibre TF40 305',h:98,w:305,p:'16×19',who:'Daniil Medvedev'},
];
/* pr: price tier 1–4; usd: approximate US retail price of one 12 m set, October 2026 */
const STRINGS = [
 {k:'syn',pr:1,usd:[4,8],t:'Synthetic gut',ex:'Prince Synthetic Gut, Gamma Synthetic Gut',p:3,c:3,s:2,cf:3,d:3,kg:[23,25],who:'Beginners and anyone who wants a cheap, all-round string.',note:'Solid nylon core. Cheap, balanced, and a good starting point.'},
 {k:'multi',pr:3,usd:[12,22],t:'Multifilament',ex:'Wilson NXT, Tecnifibre X-One Biphase',p:4,c:3,s:2,cf:4,d:2,kg:[23,25],who:'Players with arm or elbow pain, and anyone who wants easy depth.',note:'Hundreds of twisted fibres give a gut-like feel that is easy on the elbow.'},
 {k:'gut',pr:4,usd:[35,50],t:'Natural gut',ex:'Babolat VS Touch, Luxilon Natural Gut',p:5,c:3,s:3,cf:5,d:2,kg:[24,26],who:'Players who want the best feel and arm comfort and don’t mind the price.',note:'Made from cow intestine. Holds tension best of any string and costs the most.'},
 {k:'soft',pr:2,usd:[10,18],t:'Soft polyester',ex:'Babolat RPM Soft, Solinco Hyper-G Soft',p:3,c:4,s:4,cf:2,d:4,kg:[21,23],who:'Club players with fast topspin swings who break softer strings.',note:'A softer poly that keeps most of the spin and control with less shock.'},
 {k:'poly',pr:2,usd:[8,20],t:'Polyester (mono)',ex:'Luxilon ALU Power, Babolat RPM Blast, Solinco Hyper-G',p:2,c:5,s:5,cf:1,d:5,kg:[21,23],who:'Strong, advanced players with long, fast swings and healthy arms.',note:'Used by most tour players. Loses tension quickly, so it needs frequent restringing.'},
 {k:'hybrid',pr:3,usd:[10,30],t:'Hybrid',ex:'Poly mains + multifilament crosses, or gut mains + poly crosses (Federer’s setup)',p:4,c:4,s:4,cf:4,d:4,kg:[22,24],who:'Players who want poly’s control and spin with a softer feel.',note:'Different strings in the mains and crosses to combine their strengths.'},
];

/* String library for the Strings guide and String Finder.
   ty: poly | multi | gut | syn | hybrid · tier: relative price per set, 1 (cheapest) to 4 · g: gauges in mm sold by the maker
   tags drive the String Finder: spin, control, power, comfort, durability, feel, value. Ratings are editorial, not lab data.
   col: a common colour of the string, [mains, crosses] for a hybrid · pf: cross-section (round | oct | hex | sq) · together they draw the library picture, a coiled set with no brand marks.
   img: optional product photo URL; when set it replaces the swatch. Use only images you may publish, e.g. from an approved affiliate feed.
   amz: Amazon ASIN of a single set of one gauge. */
const STRING_DB = [
 {n:'Babolat RPM Blast', b:'Babolat', ty:'poly', sh:'Octagonal', g:[1.20,1.25,1.30,1.35], tier:2, tags:['spin','control','durability'], note:'Eight-sided poly built for heavy topspin; associated with Rafael Nadal. Firm, so not for sore arms.', col:['#26272b'], pf:'oct', amz:'B00CIYKVMS'},
 {n:'Luxilon ALU Power', b:'Luxilon', ty:'poly', sh:'Round, smooth', g:[1.25,1.30], tier:3, tags:['control','feel','power'], note:'The tour benchmark poly: crisp, precise and livelier than most. Loses tension fast, so restring often.', col:['#b8bdc3'], pf:'round', amz:'B002GUIZSQ'},
 {n:'Solinco Hyper-G', b:'Solinco', ty:'poly', sh:'Square', g:[1.20,1.25,1.30], tier:2, tags:['spin','control','value'], note:'Square co-poly with strong bite on the ball at a mid price. A popular step up from RPM Blast.', col:['#3fae49'], pf:'sq', amz:'B0170OYCPC'},
 {n:'Solinco Tour Bite', b:'Solinco', ty:'poly', sh:'Square, sharp edges', g:[1.20,1.25,1.30], tier:2, tags:['spin','control','durability'], note:'One of the most aggressive spin strings. Very firm: best for big swingers with healthy arms.', col:['#c4c8cd'], pf:'sq', amz:'B003TWL2CG'},
 {n:'Yonex Poly Tour Pro', b:'Yonex', ty:'poly', sh:'Round', g:[1.20,1.25,1.30], tier:2, tags:['comfort','control','feel'], note:'One of the softer co-polys. A good first poly or a choice for players who find most poly harsh.', col:['#e3df2c'], pf:'round', amz:'B00JG99FPW'},
 {n:'Babolat RPM Soft', b:'Babolat', ty:'poly', sh:'Octagonal', g:[1.25,1.30], tier:2, tags:['spin','comfort'], note:'A softer take on RPM Blast for club players who want spin without as much stiffness.', col:['#8b9097'], pf:'oct', amz:'B0B76SRHVT'},
 {n:'Head Lynx Tour', b:'Head', ty:'poly', sh:'Hexagonal', g:[1.25,1.30], tier:2, tags:['spin','control','value'], note:'Six-sided co-poly with good spin and tension holding for the price.', col:['#cdb88a'], pf:'hex', amz:'B08NHLR8K8'},
 {n:'Tecnifibre Razor Code', b:'Tecnifibre', ty:'poly', sh:'Round', g:[1.20,1.25,1.30], tier:2, tags:['control','durability'], note:'A low-power, control-first co-poly that holds tension well for a poly.', col:['#f2f2ee'], pf:'round', amz:'B07YHZM1MD'},
 {n:'Wilson NXT', b:'Wilson', ty:'multi', sh:'Round', g:[1.24,1.30], tier:2, tags:['comfort','power','feel'], note:'A long-standing multifilament: soft, powerful and easy on the elbow.', col:['#eadfbf'], pf:'round', amz:'B015TJ1W6M'},
 {n:'Tecnifibre X-One Biphase', b:'Tecnifibre', ty:'multi', sh:'Round', g:[1.24,1.30], tier:3, tags:['comfort','power','feel'], note:'Premium multifilament often described as the closest thing to gut. Frays and breaks sooner than poly.', col:['#e1c98f'], pf:'round', amz:'B00EB5T2WM'},
 {n:'Tecnifibre NRG2', b:'Tecnifibre', ty:'multi', sh:'Round', g:[1.24,1.32], tier:3, tags:['comfort','power'], note:'A very soft multifilament for players with arm trouble or a short, compact swing.', col:['#ece3c6'], pf:'round', amz:'B07Y6SCHTN'},
 {n:'Babolat VS Touch', b:'Babolat', ty:'gut', sh:'Round', g:[1.25,1.30,1.35], tier:4, tags:['comfort','power','feel'], note:'Natural gut: the most comfortable string with the best tension holding. Expensive and dislikes moisture.', col:['#d6b264'], pf:'round', amz:'B081214B2N'},
 {n:'Wilson Natural Gut', b:'Wilson', ty:'gut', sh:'Round', g:[1.25,1.30], tier:4, tags:['comfort','power','feel'], note:'Natural gut used in Wilson’s Champion’s Choice hybrid. Best for arm-sensitive players who can afford it.', col:['#dcbf7c'], pf:'round', amz:'B01MRAISSI'},
 {n:'Prince Synthetic Gut Duraflex', b:'Prince', ty:'syn', sh:'Round', g:[1.25,1.30], tier:1, tags:['value','comfort'], note:'The classic budget all-rounder. Fine for beginners, juniors and players who rarely break strings.', col:['#f3f1ea'], pf:'round', amz:'B0026RMAXK'},
 {n:'Gamma Synthetic Gut', b:'Gamma', ty:'syn', sh:'Round', g:[1.25,1.30], tier:1, tags:['value'], note:'Cheap, consistent, available everywhere. A sensible default for a first restring.', col:['#f5f5f3'], pf:'round', amz:'B001QTH6Y2'},
 {n:'Wilson Champion’s Choice', b:'Wilson', ty:'hybrid', sh:'Gut + textured poly', g:[1.30,1.25], tier:4, tags:['feel','control','comfort'], note:'Natural gut mains with Luxilon ALU Power Rough crosses: the hybrid Roger Federer used.', col:['#d6b264','#b8bdc3'], pf:'round', amz:'B00GKQGUXE'},
];
const STRING_TYPE = {poly:'Polyester', multi:'Multifilament', gut:'Natural gut', syn:'Synthetic gut', hybrid:'Hybrid'};

/* Shopping links: every string links straight to its Amazon product page (amz in STRING_DB).
   amazonTag: your Associates tracking ID (e.g. 'tennisroam-20'); leave it empty and links still work but earn nothing. */
const SHOP = {amazonTag:'tennisroam-20'};

/* String news for the Strings page, newest first. Updated by hand or by the weekly string-news routine.
   d: ISO date (YYYY-MM or YYYY-MM-DD, as the source prints it) · src: a key of STRING_SOURCES · kind: Review | Release | Test | Roundup
   n: the string or topic · sum: one factual sentence in Court Atlas words (no quotes longer than a few words) · url: the article itself,
   or the source's string archive when the article URL is not known. Keep about 8–12 items; drop the oldest. */
const STRING_NEWS_CHECKED = '2026-11-19';
const STRING_NEWS = [
 {d:'2026-11', src:'tw', kind:'Review', n:'Babolat RPM Blast', sum:'Tennis Warehouse re-reviewed the eight-sided co-poly and scored it 8.3 overall, with spin (9) far ahead of power (5.2). Still firm and quick to lose tension, so not a beginner string.', url:'https://www.tennis-warehouse.com/learning_center/string_reviews/BABRPMreview.html?pcode=BRPMB16'},
 {d:'2026-07-13', src:'nerd', kind:'Review', n:'Toroline Cash', sum:'A control-first poly developed with doubles player Julien Cash. The reviewer found it works for singles as well as doubles.', url:'https://www.tennisnerd.net/category/gear/strings/string-reviews'},
 {d:'2026-06-20', src:'nerd', kind:'Review', n:'Tecnifibre Razor Spin', sum:'A four-sided version of Razor Code for more bite. After a full playtest the reviewer liked it despite usually disliking square strings.', url:'https://www.tennisnerd.net/category/gear/strings/string-reviews'},
 {d:'2026-05-04', src:'nerd', kind:'Review', n:'HEAD Velocity MLT', sum:'A durable multifilament that leans toward control rather than power. Recommended for players moving off poly or nursing a sore arm.', url:'https://www.tennisnerd.net/category/gear/strings/string-reviews'},
 {d:'2026', src:'nerd', kind:'Test', n:'Best strings for spin, 2026 playtest', sum:'HighString Zeus came out on top, a round poly with strong spin and control that held tension into hours 12–14; Restring Zero and Silvester Hepta-Plus were close behind.', url:'https://www.tennisnerd.net/gear/strings/the-5-best-tennis-strings-for-spin-2026-playtest/63943'},
 {d:'2026', src:'tc', kind:'Roundup', n:'Best tennis strings for 2026', sum:'Category picks: Luxilon ALU Power (poly), Solinco Hyper-G Soft (soft poly), Wilson NXT (multifilament), Babolat Touch VS (gut), Prince Synthetic Gut, Wilson Champion’s Choice (hybrid).', url:'https://tenniscompanion.org/best-tennis-strings/'},
 {d:'2026-03', src:'nerd', kind:'Review', n:'Luxilon Element Soft', sum:'Tested in a Wilson Blade 98: a softer feel than Luxilon’s other polys without turning bouncy. One to try if ALU Power feels too harsh.', url:'https://www.tennisnerd.net/category/gear/strings/string-reviews'},
 {d:'2026-03', src:'nerd', kind:'Review', n:'Genesis Infinite Blue 1.23', sum:'A thin, crisp, spin-friendly poly the reviewer thinks gets too little attention.', url:'https://www.tennisnerd.net/category/gear/strings/string-reviews'},
 {d:'2026-01-23', src:'nerd', kind:'Release', n:'Yonex Poly Tour Force', sum:'A new Yonex poly in ruby red or black, aimed at medium to fast swings.', url:'https://www.tennisnerd.net/gear/strings/yonex-polytour-force/62955'},
 {d:'2025-10-08', src:'tw', kind:'Test', n:'Tennis Warehouse adds Zenniz court data', sum:'Tennis Warehouse began measuring its racket and string playtests with Zenniz smart-court tracking, the first big retailer to put objective on-court numbers in reviews.', url:'https://www.si.com/onsi/serve/news/tennis-warehouse-transforms-online-reviews-smart-court-analytics'},
];

/* Where the string news comes from, and how to read each source. aff: earns money from sales or links */
const STRING_SOURCES = {
 twu: {n:'Tennis Warehouse University', who:'Crawford Lindsey', url:'https://twu.tennis-warehouse.com/learning_center/', kind:'Lab data', aff:false,
   good:'The most scientific source. Lindsey co-wrote a tennis physics book with Howard Brody and Rod Cross, and the lab measures every string’s stiffness, tension loss and spin potential on its own machines.',
   watch:'Objective, but the numbers take some work to interpret.'},
 tw: {n:'Tennis Warehouse reviews', who:'TW playtest team', url:'https://www.tennis-warehouse.com/reviewedstrings.html', kind:'Playtests', aff:true,
   good:'Structured, scored playtests from a team of regular testers, now backed by Zenniz on-court tracking data.',
   watch:'Tennis Warehouse sells the strings it reviews.'},
 nerd: {n:'Tennisnerd', who:'Jonas Eriksson and team', url:'https://www.tennisnerd.net/category/gear/strings', kind:'Reviews & video', aff:true,
   good:'Europe-based blog and YouTube channel that plays new and small brands early and describes feel unusually well.',
   watch:'Subjective impressions from a few testers.'},
 tc: {n:'TennisCompanion', who:'Jon Crim', url:'https://tenniscompanion.org/best-tennis-strings/', kind:'Best-of lists', aff:true,
   good:'Category “best” picks scored for power, spin, control, feel, comfort and durability.',
   watch:'Earns commission through its shop links, as it discloses.'},
 tribe: {n:'The Tennis Tribe', who:'', url:'https://thetennistribe.com/', kind:'Picks by level', aff:true,
   good:'Recommendations sorted by playing level, handy for beginners and improvers.',
   watch:'Also funded by affiliate links.'},
 community: {n:'Stringforum.net & Talk Tennis', who:'Player community', url:'https://www.stringforum.net/', kind:'User ratings', aff:false,
   good:'Stringforum’s database of player ratings and the Talk Tennis forum, where serious players report long-term durability and tension loss.',
   watch:'Opinions vary widely; look for patterns across many posts.'},
};

/* Questions for the Strings FAQ, rendered as HTML and as FAQPage structured data */
const STRING_FAQ = [
 ['What tennis string should a beginner use?', 'A synthetic gut or a multifilament at a mid tension, around 24–25 kg (53–55 lbs). Both are cheap or comfortable enough that you can learn what you like before spending more. Avoid stiff polyester until your swing is long and fast enough to use it.'],
 ['Is polyester string bad for your arm?', 'It can be. Polyester is the stiffest common string and goes dead quickly, which sends more shock to the arm. If you have elbow, wrist or shoulder pain, switch to multifilament or natural gut, or at least use a soft co-poly strung 1–2 kg lower.'],
 ['How often should I restring my racket?', 'A common rule is to restring as many times a year as you play per week, so three times a week means about three restrings a year. Polyester loses tension faster than other materials, so many poly users restring every 15–20 hours of play even if the string has not broken.'],
 ['What tension should I string at?', 'Start in the middle of the range printed on your racket, often 23–26 kg (50–58 lbs). Go 1–2 kg lower for more power, comfort and a softer feel, especially with polyester. Go higher only if the ball is flying long and your arm feels fine.'],
 ['What is the difference between 16 and 17 gauge?', '16 gauge is about 1.26–1.33 mm and 17 gauge about 1.18–1.25 mm. Thinner 17 gauge strings bite the ball more and feel livelier, but they break sooner. If you break strings often, go thicker.'],
 ['What is a hybrid string setup?', 'Using one string in the mains (the long, vertical strings) and another in the crosses. Common setups pair a durable, spin-friendly poly in the mains with a softer multifilament or gut in the crosses for comfort, or the reverse, as Roger Federer did with gut mains and poly crosses.'],
 ['Do shaped strings really add spin?', 'Shaped and textured polys can grip the ball a little more, but most extra spin comes from strings snapping back into place after sliding, which smooth polys also do well. String material, tension and an open string pattern matter more than shape.'],
];

/* Grand Slam singles champions 2000–2026, in order [Australian Open, Roland Garros, Wimbledon, US Open]. null = not held. The current season comes from T. */
const PAST_SLAMS = {
 ATP:{
  2000:['Andre Agassi','Gustavo Kuerten','Pete Sampras','Marat Safin'],
  2001:['Andre Agassi','Gustavo Kuerten','Goran Ivanišević','Lleyton Hewitt'],
  2002:['Thomas Johansson','Albert Costa','Lleyton Hewitt','Pete Sampras'],
  2003:['Andre Agassi','Juan Carlos Ferrero','Roger Federer','Andy Roddick'],
  2004:['Roger Federer','Gastón Gaudio','Roger Federer','Roger Federer'],
  2005:['Marat Safin','Rafael Nadal','Roger Federer','Roger Federer'],
  2006:['Roger Federer','Rafael Nadal','Roger Federer','Roger Federer'],
  2007:['Roger Federer','Rafael Nadal','Roger Federer','Roger Federer'],
  2008:['Novak Djokovic','Rafael Nadal','Rafael Nadal','Roger Federer'],
  2009:['Rafael Nadal','Roger Federer','Roger Federer','Juan Martín del Potro'],
  2010:['Roger Federer','Rafael Nadal','Rafael Nadal','Rafael Nadal'],
  2011:['Novak Djokovic','Rafael Nadal','Novak Djokovic','Novak Djokovic'],
  2012:['Novak Djokovic','Rafael Nadal','Roger Federer','Andy Murray'],
  2013:['Novak Djokovic','Rafael Nadal','Andy Murray','Rafael Nadal'],
  2014:['Stan Wawrinka','Rafael Nadal','Novak Djokovic','Marin Čilić'],
  2015:['Novak Djokovic','Stan Wawrinka','Novak Djokovic','Novak Djokovic'],
  2016:['Novak Djokovic','Novak Djokovic','Andy Murray','Stan Wawrinka'],
  2017:['Roger Federer','Rafael Nadal','Roger Federer','Rafael Nadal'],
  2018:['Roger Federer','Rafael Nadal','Novak Djokovic','Novak Djokovic'],
  2019:['Novak Djokovic','Rafael Nadal','Novak Djokovic','Rafael Nadal'],
  2020:['Novak Djokovic','Rafael Nadal',null,'Dominic Thiem'],
  2021:['Novak Djokovic','Novak Djokovic','Novak Djokovic','Daniil Medvedev'],
  2022:['Rafael Nadal','Rafael Nadal','Novak Djokovic','Carlos Alcaraz'],
  2023:['Novak Djokovic','Novak Djokovic','Carlos Alcaraz','Novak Djokovic'],
  2024:['Jannik Sinner','Carlos Alcaraz','Carlos Alcaraz','Jannik Sinner'],
  2025:['Jannik Sinner','Carlos Alcaraz','Jannik Sinner','Carlos Alcaraz'],
  2026:['Carlos Alcaraz','Alexander Zverev','Jannik Sinner','Alexander Zverev'],
 },
 WTA:{
  2000:['Lindsay Davenport','Mary Pierce','Venus Williams','Venus Williams'],
  2001:['Jennifer Capriati','Jennifer Capriati','Venus Williams','Venus Williams'],
  2002:['Jennifer Capriati','Serena Williams','Serena Williams','Serena Williams'],
  2003:['Serena Williams','Justine Henin','Serena Williams','Justine Henin'],
  2004:['Justine Henin','Anastasia Myskina','Maria Sharapova','Svetlana Kuznetsova'],
  2005:['Serena Williams','Justine Henin','Venus Williams','Kim Clijsters'],
  2006:['Amélie Mauresmo','Justine Henin','Amélie Mauresmo','Maria Sharapova'],
  2007:['Serena Williams','Justine Henin','Venus Williams','Justine Henin'],
  2008:['Maria Sharapova','Ana Ivanovic','Venus Williams','Serena Williams'],
  2009:['Serena Williams','Svetlana Kuznetsova','Serena Williams','Kim Clijsters'],
  2010:['Serena Williams','Francesca Schiavone','Serena Williams','Kim Clijsters'],
  2011:['Kim Clijsters','Li Na','Petra Kvitová','Samantha Stosur'],
  2012:['Victoria Azarenka','Maria Sharapova','Serena Williams','Serena Williams'],
  2013:['Victoria Azarenka','Serena Williams','Marion Bartoli','Serena Williams'],
  2014:['Li Na','Maria Sharapova','Petra Kvitová','Serena Williams'],
  2015:['Serena Williams','Serena Williams','Serena Williams','Flavia Pennetta'],
  2016:['Angelique Kerber','Garbiñe Muguruza','Serena Williams','Angelique Kerber'],
  2017:['Serena Williams','Jeļena Ostapenko','Garbiñe Muguruza','Sloane Stephens'],
  2018:['Caroline Wozniacki','Simona Halep','Angelique Kerber','Naomi Osaka'],
  2019:['Naomi Osaka','Ashleigh Barty','Simona Halep','Bianca Andreescu'],
  2020:['Sofia Kenin','Iga Świątek',null,'Naomi Osaka'],
  2021:['Naomi Osaka','Barbora Krejčíková','Ashleigh Barty','Emma Raducanu'],
  2022:['Ashleigh Barty','Iga Świątek','Elena Rybakina','Iga Świątek'],
  2023:['Aryna Sabalenka','Iga Świątek','Markéta Vondroušová','Coco Gauff'],
  2024:['Aryna Sabalenka','Iga Świątek','Barbora Krejčíková','Aryna Sabalenka'],
  2025:['Madison Keys','Coco Gauff','Iga Świątek','Aryna Sabalenka'],
  2026:['Elena Rybakina','Mirra Andreeva','Linda Nosková','Elena Rybakina'],
 },
};
