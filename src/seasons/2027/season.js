/* Court Atlas — the 2027 season: tournaments and top-10 rankings. This is the current season: scripts/fetch-draws.mjs refreshes
   draws.js next to this file, and build.mjs renders it at the site root.
   Tournaments: the events the 2026 season covered, on Wikipedia's 2027 ATP Tour and 2027 WTA Tour schedules (published calendar as of
   27 Nov 2026). The opening events' dates come from their own 2027 pages; for the rest only the calendar week is published (approx),
   so dates keep each event's 2026 start day and length. Changes from 2026: the ATP Canadian Open is in Toronto and the WTA's in
   Montreal, Stockholm moves to October and Brussels to November, the WTA Finals move to Charlotte and the Davis Cup Finals to Turin.
   w: the Wikipedia page expected for each tour's draw. Until a page exists, fetch-draws.mjs reports it as missing and the event
   shows its dates only. res: finals entered by hand; a final decided in a draw is filled in automatically.
   Rankings: Wikipedia, Current tennis rankings, as of 7 December 2026 (the 2026 year-end top 10). */
const YEAR = 2027;
// Date of the top-10 rankings in PLAYERS, and when this file was compiled
const RANK_DATE = '2026-12-07';
const COMPILED_DATE = '2027-01-01';
// Career Grand Slam counts (gs) in PLAYERS run through this event
const GS_THROUGH = '2026 US Open';

const T = [
 {id:'uc',name:'United Cup',city:'Perth & Sydney',co:'Australia',lat:-31.95,lon:115.86,s:'2027-01-01',e:'2027-01-10',lv:'Team',tour:'BOTH',sf:'hard',w:{Team:"2027 United Cup"},res:[]},
 {id:'bri',name:'Brisbane International',city:'Brisbane',co:'Australia',lat:-27.47,lon:153.03,s:'2027-01-03',e:'2027-01-10',lv:'250',tour:'ATP',sf:'hard',w:{ATP:"2027 Brisbane International – Men's singles"},res:[]},
 {id:'hk',name:'Hong Kong Open',city:'Hong Kong',co:'China',lat:22.32,lon:114.17,s:'2027-01-04',e:'2027-01-10',lv:'250',tour:'ATP',sf:'hard',w:{ATP:"2027 ATP Hong Kong Tennis Open – Singles"},res:[]},
 {id:'ade',name:'Adelaide International',city:'Adelaide',co:'Australia',lat:-34.93,lon:138.6,s:'2027-01-11',e:'2027-01-16',lv:'250',tour:'ATP',sf:'hard',w:{ATP:"2027 Adelaide International – Men's singles"},res:[]},
 {id:'auk',name:'ASB Classic',city:'Auckland',co:'New Zealand',lat:-36.85,lon:174.76,s:'2027-01-11',e:'2027-01-16',lv:'250',tour:'ATP',sf:'hard',w:{ATP:"2027 ASB Classic – Men's singles"},res:[]},
 {id:'ao',name:'Australian Open',city:'Melbourne',co:'Australia',lat:-37.82,lon:144.98,s:'2027-01-17',e:'2027-01-31',lv:'GS',tour:'BOTH',sf:'hard',w:{ATP:"2027 Australian Open – Men's singles",WTA:"2027 Australian Open – Women's singles"},res:[]},
 {id:'mpl',name:'Open Occitanie',city:'Montpellier',co:'France',lat:43.61,lon:3.88,s:'2027-02-01',e:'2027-02-07',lv:'250',tour:'ATP',sf:'hard',indoor:true,w:{ATP:"2027 Open Occitanie – Singles"},res:[],approx:true},
 {id:'dohw',name:'Qatar Open (WTA)',city:'Doha',co:'Qatar',lat:25.29,lon:51.53,s:'2027-02-07',e:'2027-02-13',lv:'1000',tour:'WTA',sf:'hard',w:{WTA:"2027 Qatar TotalEnergies Open – Singles"},res:[],approx:true},
 {id:'dal',name:'Dallas Open',city:'Dallas',co:'USA',lat:32.78,lon:-96.8,s:'2027-02-08',e:'2027-02-14',lv:'500',tour:'ATP',sf:'hard',indoor:true,w:{ATP:"2027 Dallas Open – Singles"},res:[],approx:true},
 {id:'rot',name:'Rotterdam Open',city:'Rotterdam',co:'Netherlands',lat:51.92,lon:4.48,s:'2027-02-08',e:'2027-02-14',lv:'500',tour:'ATP',sf:'hard',indoor:true,w:{ATP:"2027 ABN AMRO Open – Singles"},res:[],approx:true},
 {id:'bue',name:'Argentina Open',city:'Buenos Aires',co:'Argentina',lat:-34.6,lon:-58.38,s:'2027-02-08',e:'2027-02-14',lv:'250',tour:'ATP',sf:'clay',w:{ATP:"2027 Argentina Open – Singles"},res:[],approx:true},
 {id:'duxw',name:'Dubai Championships (WTA)',city:'Dubai',co:'UAE',lat:25.2,lon:55.27,s:'2027-02-14',e:'2027-02-20',lv:'1000',tour:'WTA',sf:'hard',w:{WTA:"2027 Dubai Tennis Championships – Women's singles"},res:[],approx:true},
 {id:'doha',name:'Qatar Open (ATP)',city:'Doha',co:'Qatar',lat:25.29,lon:51.53,s:'2027-02-15',e:'2027-02-20',lv:'500',tour:'ATP',sf:'hard',w:{ATP:"2027 Qatar ExxonMobil Open – Singles"},res:[],approx:true},
 {id:'rio',name:'Rio Open',city:'Rio de Janeiro',co:'Brazil',lat:-22.91,lon:-43.17,s:'2027-02-15',e:'2027-02-21',lv:'500',tour:'ATP',sf:'clay',w:{ATP:"2027 Rio Open – Singles"},res:[],approx:true},
 {id:'del',name:'Delray Beach Open',city:'Delray Beach',co:'USA',lat:26.46,lon:-80.07,s:'2027-02-15',e:'2027-02-21',lv:'250',tour:'ATP',sf:'hard',w:{ATP:"2027 Delray Beach Open – Singles"},res:[],approx:true},
 {id:'dub',name:'Dubai Championships (ATP)',city:'Dubai',co:'UAE',lat:25.2,lon:55.27,s:'2027-02-22',e:'2027-02-27',lv:'500',tour:'ATP',sf:'hard',w:{ATP:"2027 Dubai Tennis Championships – Men's singles"},res:[],approx:true},
 {id:'aca',name:'Mexican Open',city:'Acapulco',co:'Mexico',lat:16.85,lon:-99.82,s:'2027-02-22',e:'2027-02-27',lv:'500',tour:'ATP',sf:'hard',w:{ATP:"2027 Abierto Mexicano Telcel – Singles"},res:[],approx:true},
 {id:'scl',name:'Chile Open',city:'Santiago',co:'Chile',lat:-33.45,lon:-70.67,s:'2027-02-22',e:'2027-02-28',lv:'250',tour:'ATP',sf:'clay',w:{ATP:"2027 Chile Open – Singles"},res:[],approx:true},
 {id:'iw',name:'Indian Wells Open',city:'Indian Wells',co:'USA',lat:33.72,lon:-116.31,s:'2027-03-03',e:'2027-03-14',lv:'1000',tour:'BOTH',sf:'hard',w:{ATP:"2027 BNP Paribas Open – Men's singles",WTA:"2027 BNP Paribas Open – Women's singles"},res:[],approx:true},
 {id:'mia',name:'Miami Open',city:'Miami',co:'USA',lat:25.76,lon:-80.19,s:'2027-03-16',e:'2027-03-28',lv:'1000',tour:'BOTH',sf:'hard',w:{ATP:"2027 Miami Open – Men's singles",WTA:"2027 Miami Open – Women's singles"},res:[],approx:true},
 {id:'hou',name:"U.S. Men's Clay Court Championships",city:'Houston',co:'USA',lat:29.76,lon:-95.37,s:'2027-03-29',e:'2027-04-04',lv:'250',tour:'ATP',sf:'clay',w:{ATP:"2027 U.S. Men's Clay Court Championships – Singles"},res:[],approx:true},
 {id:'mrk',name:'Grand Prix Hassan II',city:'Marrakesh',co:'Morocco',lat:31.63,lon:-8.01,s:'2027-03-29',e:'2027-04-04',lv:'250',tour:'ATP',sf:'clay',w:{ATP:"2027 Grand Prix Hassan II – Singles"},res:[],approx:true},
 {id:'buc',name:'Romanian Open',city:'Bucharest',co:'Romania',lat:44.47,lon:26.08,s:'2027-03-29',e:'2027-04-04',lv:'250',tour:'ATP',sf:'clay',w:{ATP:"2027 Țiriac Open – Singles"},res:[],approx:true},
 {id:'mc',name:'Monte-Carlo Masters',city:'Monte Carlo',co:'Monaco',lat:43.74,lon:7.42,s:'2027-04-04',e:'2027-04-11',lv:'1000',tour:'ATP',sf:'clay',w:{ATP:"2027 Monte-Carlo Masters – Singles"},res:[],approx:true},
 {id:'bcn',name:'Barcelona Open',city:'Barcelona',co:'Spain',lat:41.39,lon:2.12,s:'2027-04-12',e:'2027-04-18',lv:'500',tour:'ATP',sf:'clay',w:{ATP:"2027 Barcelona Open Banc Sabadell – Singles"},res:[],approx:true},
 {id:'mun',name:'Bavarian Championships',city:'Munich',co:'Germany',lat:48.17,lon:11.61,s:'2027-04-12',e:'2027-04-18',lv:'500',tour:'ATP',sf:'clay',w:{ATP:"2027 BMW Open – Singles"},res:[],approx:true},
 {id:'mad',name:'Madrid Open',city:'Madrid',co:'Spain',lat:40.42,lon:-3.7,s:'2027-04-20',e:'2027-05-02',lv:'1000',tour:'BOTH',sf:'clay',w:{ATP:"2027 Mutua Madrid Open – Men's singles",WTA:"2027 Mutua Madrid Open – Women's singles"},res:[],approx:true},
 {id:'rom',name:'Italian Open',city:'Rome',co:'Italy',lat:41.93,lon:12.45,s:'2027-05-04',e:'2027-05-16',lv:'1000',tour:'BOTH',sf:'clay',w:{ATP:"2027 Italian Open – Men's singles",WTA:"2027 Italian Open – Women's singles"},res:[],approx:true},
 {id:'ham',name:'Hamburg Open',city:'Hamburg',co:'Germany',lat:53.57,lon:9.99,s:'2027-05-16',e:'2027-05-22',lv:'500',tour:'ATP',sf:'clay',w:{ATP:"2027 Hamburg Open – Men's singles"},res:[],approx:true},
 {id:'gva',name:'Geneva Open',city:'Geneva',co:'Switzerland',lat:46.2,lon:6.15,s:'2027-05-16',e:'2027-05-22',lv:'250',tour:'ATP',sf:'clay',w:{ATP:"2027 Geneva Open – Singles"},res:[],approx:true},
 {id:'rg',name:'Roland Garros',city:'Paris',co:'France',lat:48.85,lon:2.25,s:'2027-05-23',e:'2027-06-06',lv:'GS',tour:'BOTH',sf:'clay',w:{ATP:"2027 French Open – Men's singles",WTA:"2027 French Open – Women's singles"},res:[],approx:true},
 {id:'stu',name:'Stuttgart Open',city:'Stuttgart',co:'Germany',lat:48.79,lon:9.19,s:'2027-06-07',e:'2027-06-13',lv:'250',tour:'ATP',sf:'grass',w:{ATP:"2027 BOSS Open – Singles"},res:[],approx:true},
 {id:'shb',name:'Rosmalen Open',city:"'s-Hertogenbosch",co:'Netherlands',lat:51.72,lon:5.36,s:'2027-06-07',e:'2027-06-13',lv:'250',tour:'ATP',sf:'grass',w:{ATP:"2027 Libéma Open – Men's singles"},res:[],approx:true},
 {id:'hal',name:'Halle Open',city:'Halle (Westfalen)',co:'Germany',lat:52.06,lon:8.36,s:'2027-06-14',e:'2027-06-20',lv:'500',tour:'ATP',sf:'grass',w:{ATP:"2027 Halle Open – Singles"},res:[],approx:true},
 {id:'qcc',name:"Queen's Club Championships",city:'London',co:'United Kingdom',lat:51.49,lon:-0.21,s:'2027-06-14',e:'2027-06-20',lv:'500',tour:'ATP',sf:'grass',w:{ATP:"2027 Queen's Club Championships – Men's singles"},res:[],approx:true},
 {id:'mal',name:'Mallorca Championships',city:'Santa Ponsa',co:'Spain',lat:39.51,lon:2.48,s:'2027-06-20',e:'2027-06-26',lv:'250',tour:'ATP',sf:'grass',w:{ATP:"2027 Mallorca Championships – Singles"},res:[],approx:true},
 {id:'eas',name:'Eastbourne Open',city:'Eastbourne',co:'United Kingdom',lat:50.77,lon:0.28,s:'2027-06-21',e:'2027-06-27',lv:'250',tour:'ATP',sf:'grass',w:{ATP:"2027 Eastbourne Open – Men's singles"},res:[],approx:true},
 {id:'wim',name:'Wimbledon',city:'London',co:'United Kingdom',lat:51.43,lon:-0.21,s:'2027-06-28',e:'2027-07-11',lv:'GS',tour:'BOTH',sf:'grass',w:{ATP:"2027 Wimbledon Championships – Men's singles",WTA:"2027 Wimbledon Championships – Women's singles"},res:[],approx:true},
 {id:'bst',name:'Swedish Open',city:'Båstad',co:'Sweden',lat:56.43,lon:12.85,s:'2027-07-12',e:'2027-07-18',lv:'250',tour:'ATP',sf:'clay',w:{ATP:"2027 Swedish Open – Men's singles"},res:[],approx:true},
 {id:'gst',name:'Swiss Open',city:'Gstaad',co:'Switzerland',lat:46.47,lon:7.29,s:'2027-07-12',e:'2027-07-18',lv:'250',tour:'ATP',sf:'clay',w:{ATP:"2027 Swiss Open Gstaad – Singles"},res:[],approx:true},
 {id:'uma',name:'Croatia Open',city:'Umag',co:'Croatia',lat:45.43,lon:13.52,s:'2027-07-12',e:'2027-07-17',lv:'250',tour:'ATP',sf:'clay',w:{ATP:"2027 Croatia Open Umag – Singles"},res:[],approx:true},
 {id:'kit',name:'Austrian Open',city:'Kitzbühel',co:'Austria',lat:47.45,lon:12.39,s:'2027-07-19',e:'2027-07-24',lv:'250',tour:'ATP',sf:'clay',w:{ATP:"2027 Generali Open Kitzbühel – Singles"},res:[],approx:true},
 {id:'est',name:'Estoril Open',city:'Estoril',co:'Portugal',lat:38.71,lon:-9.4,s:'2027-07-19',e:'2027-07-25',lv:'250',tour:'ATP',sf:'clay',w:{ATP:"2027 Estoril Open – Singles"},res:[],approx:true},
 {id:'was',name:'Washington Open',city:'Washington, D.C.',co:'USA',lat:38.96,lon:-77.04,s:'2027-07-26',e:'2027-08-02',lv:'500',tour:'ATP',sf:'hard',w:{ATP:"2027 Mubadala DC Open – Men's singles"},res:[],approx:true},
 {id:'cab',name:'Los Cabos Open',city:'Los Cabos',co:'Mexico',lat:22.89,lon:-109.92,s:'2027-07-26',e:'2027-07-31',lv:'250',tour:'ATP',sf:'hard',w:{ATP:"2027 Los Cabos Open – Singles"},res:[],approx:true},
 {id:'can',name:'Canadian Open (ATP)',city:'Toronto',co:'Canada',lat:43.65,lon:-79.38,s:'2027-08-01',e:'2027-08-12',lv:'1000',tour:'ATP',sf:'hard',w:{ATP:"2027 National Bank Open – Men's singles"},res:[],approx:true},
 {id:'canw',name:'Canadian Open (WTA)',city:'Montreal',co:'Canada',lat:45.5,lon:-73.57,s:'2027-08-01',e:'2027-08-12',lv:'1000',tour:'WTA',sf:'hard',w:{WTA:"2027 National Bank Open – Women's singles"},res:[],approx:true},
 {id:'cin',name:'Cincinnati Open',city:'Mason, Ohio',co:'USA',lat:39.36,lon:-84.31,s:'2027-08-12',e:'2027-08-23',lv:'1000',tour:'BOTH',sf:'hard',w:{ATP:"2027 Cincinnati Open – Men's singles",WTA:"2027 Cincinnati Open – Women's singles"},res:[],approx:true},
 {id:'wsa',name:'Winston-Salem Open',city:'Winston-Salem',co:'USA',lat:36.1,lon:-80.24,s:'2027-08-22',e:'2027-08-28',lv:'250',tour:'ATP',sf:'hard',w:{ATP:"2027 Winston-Salem Open – Singles"},res:[],approx:true},
 {id:'uso',name:'US Open',city:'New York',co:'USA',lat:40.75,lon:-73.85,s:'2027-08-29',e:'2027-09-12',lv:'GS',tour:'BOTH',sf:'hard',w:{ATP:"2027 US Open – Men's singles",WTA:"2027 US Open – Women's singles"},res:[],approx:true},
 {id:'chd',name:'Chengdu Open',city:'Chengdu',co:'China',lat:30.57,lon:104.07,s:'2027-09-22',e:'2027-09-28',lv:'250',tour:'ATP',sf:'hard',w:{ATP:"2027 Chengdu Open – Singles"},res:[],approx:true},
 {id:'hgz',name:'Hangzhou Open',city:'Hangzhou',co:'China',lat:30.27,lon:120.16,s:'2027-09-22',e:'2027-09-28',lv:'250',tour:'ATP',sf:'hard',w:{ATP:"2027 Hangzhou Open – Singles"},res:[],approx:true},
 {id:'bei',name:'China Open (WTA)',city:'Beijing',co:'China',lat:39.9,lon:116.4,s:'2027-09-29',e:'2027-10-10',lv:'1000',tour:'WTA',sf:'hard',w:{WTA:"2027 China Open – Women's singles"},res:[],approx:true},
 {id:'beia',name:'China Open (ATP)',city:'Beijing',co:'China',lat:39.9,lon:116.4,s:'2027-09-29',e:'2027-10-05',lv:'500',tour:'ATP',sf:'hard',w:{ATP:"2027 China Open – Men's singles"},res:[],approx:true},
 {id:'tyo',name:'Japan Open',city:'Tokyo',co:'Japan',lat:35.64,lon:139.79,s:'2027-09-29',e:'2027-10-05',lv:'500',tour:'ATP',sf:'hard',w:{ATP:"2027 Japan Open Tennis Championships – Singles"},res:[],approx:true},
 {id:'sha',name:'Shanghai Masters',city:'Shanghai',co:'China',lat:31.23,lon:121.47,s:'2027-10-06',e:'2027-10-17',lv:'1000',tour:'ATP',sf:'hard',w:{ATP:"2027 Rolex Shanghai Masters – Singles"},res:[],approx:true},
 {id:'wuh',name:'Wuhan Open',city:'Wuhan',co:'China',lat:30.59,lon:114.3,s:'2027-10-11',e:'2027-10-17',lv:'1000',tour:'WTA',sf:'hard',w:{WTA:"2027 Wuhan Open – Singles"},res:[],approx:true},
 {id:'sto',name:'Stockholm Open',city:'Stockholm',co:'Sweden',lat:59.35,lon:18.08,s:'2027-10-17',e:'2027-10-23',lv:'250',tour:'ATP',sf:'hard',indoor:true,w:{ATP:"2027 Stockholm Open – Singles"},res:[],approx:true},
 {id:'ala',name:'Almaty Open',city:'Almaty',co:'Kazakhstan',lat:43.24,lon:76.89,s:'2027-10-18',e:'2027-10-24',lv:'250',tour:'ATP',sf:'hard',indoor:true,w:{ATP:"2027 Almaty Open – Singles"},res:[],approx:true},
 {id:'lyo',name:'Lyon Open',city:'Lyon',co:'France',lat:45.76,lon:4.84,s:'2027-10-18',e:'2027-10-24',lv:'250',tour:'ATP',sf:'hard',indoor:true,w:{ATP:"2027 Grand Prix Auvergne-Rhône-Alpes – Singles"},res:[],approx:true},
 {id:'tyow',name:'Pan Pacific Open',city:'Tokyo',co:'Japan',lat:35.64,lon:139.79,s:'2027-10-25',e:'2027-10-31',lv:'500',tour:'WTA',sf:'hard',w:{WTA:"2027 Toray Pan Pacific Open – Singles"},res:[],approx:true},
 {id:'bsl',name:'Swiss Indoors',city:'Basel',co:'Switzerland',lat:47.54,lon:7.62,s:'2027-10-25',e:'2027-10-31',lv:'500',tour:'ATP',sf:'hard',indoor:true,w:{ATP:"2027 Swiss Indoors – Singles"},res:[],approx:true},
 {id:'vie',name:'Vienna Open',city:'Vienna',co:'Austria',lat:48.2,lon:16.33,s:'2027-10-25',e:'2027-10-31',lv:'500',tour:'ATP',sf:'hard',indoor:true,w:{ATP:"2027 Erste Bank Open – Singles"},res:[],approx:true},
 {id:'par',name:'Paris Masters',city:'Paris (Nanterre)',co:'France',lat:48.9,lon:2.23,s:'2027-11-01',e:'2027-11-07',lv:'1000',tour:'ATP',sf:'hard',indoor:true,w:{ATP:"2027 Paris Masters – Singles"},res:[],approx:true},
 {id:'wtaf',name:'WTA Finals',city:'Charlotte',co:'USA',lat:35.23,lon:-80.84,s:'2027-11-07',e:'2027-11-14',lv:'Finals',tour:'WTA',sf:'hard',indoor:true,w:{WTA:"2027 WTA Finals – Singles"},res:[],approx:true},
 {id:'bru',name:'European Open',city:'Brussels',co:'Belgium',lat:50.85,lon:4.35,s:'2027-11-08',e:'2027-11-14',lv:'250',tour:'ATP',sf:'hard',indoor:true,w:{ATP:"2027 European Open – Singles"},res:[],approx:true},
 {id:'atpf',name:'ATP Finals',city:'Turin',co:'Italy',lat:45.07,lon:7.69,s:'2027-11-14',e:'2027-11-21',lv:'Finals',tour:'ATP',sf:'hard',indoor:true,w:{ATP:"2027 ATP Finals – Singles"},res:[],approx:true},
 {id:'dc',name:'Davis Cup Finals',city:'Turin',co:'Italy',lat:45.07,lon:7.69,s:'2027-11-23',e:'2027-11-28',lv:'Team',tour:'ATP',sf:'hard',indoor:true,w:{Team:"2027 Davis Cup Finals"},res:[],approx:true},
];

// Next season's first events, for the home page once this season is over (none yet)
const NEXT = [];

const PLAYERS = {
 ATP:[
  {rk:1,n:'Alexander Zverev',co:'Germany',pts:10350,b:'1997-04-20',h:'Right-handed · two-handed backhand',gs:2,racket:'Head Gravity series',style:'A 6 ft 6 in server with one of the best two-handed backhands on tour.'},
  {rk:2,n:'Jannik Sinner',co:'Italy',pts:7950,b:'2001-08-16',h:'Right-handed · two-handed backhand',gs:5,racket:'Head Speed series',style:'Takes the ball early from the baseline with low, flat, fast groundstrokes and keeps control of rallies.'},
  {rk:3,n:'Carlos Alcaraz',co:'Spain',pts:7600,b:'2003-05-05',h:'Right-handed · two-handed backhand',gs:7,racket:'Babolat Pure Aero 98',style:'All-court player who mixes an explosive forehand with drop shots and net rushes.'},
  {rk:4,n:'Ben Shelton',co:'USA',pts:5570,b:'2002-10-09',h:'Left-handed · two-handed backhand',gs:0,racket:'—',style:'A left-handed serve that regularly passes 140 mph is his biggest weapon.'},
  {rk:5,n:'Daniil Medvedev',co:'Russia',pts:4220,b:'1996-02-11',h:'Right-handed · two-handed backhand',gs:1,racket:'Tecnifibre TF40',style:'Defends from far behind the baseline and counterpunches with flat, deep returns.'},
  {rk:6,n:'Arthur Fils',co:'France',pts:3825,b:'2004-06-12',h:'Right-handed · two-handed backhand',gs:0,racket:'—',style:'Very fast racket-head speed produces one of the heaviest forehands on tour.'},
  {rk:7,n:'Flavio Cobolli',co:'Italy',pts:3680,b:'2002-05-06',h:'Right-handed · two-handed backhand',gs:0,racket:'—',style:'High-energy baseliner who is especially dangerous on clay.'},
  {rk:8,n:'Frances Tiafoe',co:'USA',pts:3590,b:'1998-01-20',h:'Right-handed · two-handed backhand',gs:0,racket:'—',style:'Athletic shotmaker who likes to finish points at the net.'},
  {rk:9,n:'Taylor Fritz',co:'USA',pts:3300,b:'1997-10-28',h:'Right-handed · two-handed backhand',gs:0,racket:'—',style:'Big first serve and flat, aggressive baseline hitting; at his best on hard courts.'},
  {rk:10,n:'Rafael Jódar',co:'Spain',pts:3234,b:'2006-09-17',h:'Right-handed · two-handed backhand',gs:0,racket:'—',style:'Tall, aggressive baseliner and 2024 US Open boys’ champion who broke into the top 10 in his first full season.'},
 ],
 WTA:[
  {rk:1,n:'Elena Rybakina',co:'Kazakhstan',pts:8099,b:'1999-06-17',h:'Right-handed · two-handed backhand',gs:3,racket:'—',style:'Compact technique that produces a huge serve and flat, penetrating groundstrokes.'},
  {rk:2,n:'Mirra Andreeva',co:'Russia',pts:7806,b:'2007-04-29',h:'Right-handed · two-handed backhand',gs:1,racket:'—',style:'Tactically sharp all-rounder who reached the top five as a teenager.'},
  {rk:3,n:'Aryna Sabalenka',co:'Belarus',pts:6685,b:'1998-05-05',h:'Right-handed · two-handed backhand',gs:4,racket:'Wilson Blade series',style:'Hits the heaviest ball on the WTA Tour from both wings.'},
  {rk:4,n:'Coco Gauff',co:'USA',pts:6163,b:'2004-03-13',h:'Right-handed · two-handed backhand',gs:2,racket:'—',style:'Exceptional court coverage, a strong backhand and a big first serve.'},
  {rk:5,n:'Jessica Pegula',co:'USA',pts:6160,b:'1994-02-24',h:'Right-handed · two-handed backhand',gs:0,racket:'—',style:'Takes the ball on the rise and creates sharp angles; a hard-court specialist.'},
  {rk:6,n:'Elina Svitolina',co:'Ukraine',pts:5921,b:'1994-09-12',h:'Right-handed · two-handed backhand',gs:0,racket:'—',style:'Consistent rallying and veteran match management.'},
  {rk:7,n:'Linda Nosková',co:'Czech Republic',pts:4743,b:'2004-11-17',h:'Right-handed · two-handed backhand',gs:1,racket:'—',style:'Fast-tempo, aggressive groundstrokes.'},
  {rk:8,n:'Karolína Muchová',co:'Czech Republic',pts:4665,b:'1996-08-21',h:'Right-handed · two-handed backhand',gs:0,racket:'—',style:'Varied game built on slices, touch and net play.'},
  {rk:9,n:'Iga Świątek',co:'Poland',pts:4188,b:'2001-05-31',h:'Right-handed · two-handed backhand',gs:6,racket:'Tecnifibre',style:'Former No. 1 whose heavy topspin forehand has dominated clay.'},
  {rk:10,n:'Marta Kostyuk',co:'Ukraine',pts:3910,b:'2002-06-28',h:'Right-handed · two-handed backhand',gs:0,racket:'—',style:'Aggressive returner with quick feet.'},
 ]
};
