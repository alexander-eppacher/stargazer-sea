/*
 * Jahreszeiten und Feste – welches Thema hat das Meer heute?
 * Normales Skript (kein Modul): Das Ladebild braucht es schon, bevor three.js geladen ist.
 * main.js nimmt dieselben Werte (window.SeaSeason).
 *
 * Testen: ?datum=2026-12-24 (Datum erzwingen), ?saison=advent|winter|nikolaus|weihnachten|silvester|spaetwinter|
 *         valentin|fasching|ostern|fruehling|sommer|herbst|halloween|keine, ?advent=0..4 (Kranz mit so vielen Kerzen)
 */
(function () {
  var params = new URLSearchParams(location.search);
  var datum = params.get('datum') || '';
  var FORCED_DATE = /^\d{4}-\d{2}-\d{2}$/.test(datum) ? datum : null;
  function today() { return FORCED_DATE ? new Date(FORCED_DATE + 'T12:00:00') : new Date(); }

  var NAMES = {
    fruehling: 'spring', ostern: 'easter', sommer: 'summer', herbst: 'autumn', fasching: 'carnival', karneval: 'carnival',
    silvester: 'newyear', neujahr: 'newyear', weihnachten: 'xmas', nikolaus: 'nikolaus', krampus: 'nikolaus',
    valentin: 'valentine', valentinstag: 'valentine', spaetwinter: 'latewinter', advent: 'advent',
  };

  /** Ostersonntag (gregorianisch, nach Gauß/Meeus). */
  function easterSunday(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    var f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    var month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day, 12);
  }

  /*
   * Kalendarische Jahreszeiten nach dem Sonnenstand: Tag-und-Nacht-Gleichen und Sonnenwenden
   * (Meeus, „Astronomical Algorithms“, Kap. 27; auf wenige Minuten genau). Ergebnis als Monat*100+Tag in Ortszeit.
   */
  var EQ = [ // [JDE0-Polynom für März, Juni, September, Dezember]
    [2451623.80984, 365242.37404, 0.05169, -0.00411, -0.00057],
    [2451716.56767, 365241.62603, 0.00325, 0.00888, -0.00030],
    [2451810.21715, 365242.01767, -0.11575, 0.00337, 0.00078],
    [2451900.05952, 365242.74049, -0.06223, -0.00823, 0.00032],
  ];
  var EQ_TERMS = [
    [485, 324.96, 1934.136], [203, 337.23, 32964.467], [199, 342.08, 20.186], [182, 27.85, 445267.112],
    [156, 73.14, 45036.886], [136, 171.52, 22518.443], [77, 222.54, 65928.934], [74, 296.72, 3034.906],
    [70, 243.58, 9037.513], [58, 119.81, 33718.147], [52, 297.17, 150.678], [50, 21.02, 2281.226],
    [45, 247.54, 29929.562], [44, 325.15, 31555.956], [29, 60.93, 4443.417], [18, 155.12, 67555.328],
    [17, 288.79, 4562.452], [16, 198.04, 62894.029], [14, 199.76, 31436.921], [12, 95.39, 14577.848],
    [12, 287.11, 31931.756], [12, 320.81, 34777.259], [9, 227.73, 1222.114], [8, 15.45, 16859.074],
  ];
  var RAD = Math.PI / 180, startsCache = {};
  function seasonStart(y, k) {
    var Y = (y - 2000) / 1000, c = EQ[k];
    var jde0 = c[0] + Y * (c[1] + Y * (c[2] + Y * (c[3] + Y * c[4])));
    var T = (jde0 - 2451545) / 36525, W = (35999.373 * T - 2.47) * RAD;
    var dl = 1 + 0.0334 * Math.cos(W) + 0.0007 * Math.cos(2 * W), S = 0;
    for (var i = 0; i < EQ_TERMS.length; i++) S += EQ_TERMS[i][0] * Math.cos((EQ_TERMS[i][1] + EQ_TERMS[i][2] * T) * RAD);
    var when = new Date((jde0 + (0.00001 * S) / dl - 2440587.5) * 86400000 - 69000); // JDE → Uhrzeit (ΔT ≈ 69 s)
    return (when.getMonth() + 1) * 100 + when.getDate();
  }
  /** Frühlings-, Sommer-, Herbst- und Winteranfang eines Jahres, z. B. 2026: { spring: 320, summer: 621, autumn: 923, winter: 1221 }. */
  function seasonStarts(y) {
    return startsCache[y] || (startsCache[y] = { spring: seasonStart(y, 0), summer: seasonStart(y, 1), autumn: seasonStart(y, 2), winter: seasonStart(y, 3) });
  }

  /**
   * Erst die Feste, sonst die kalendarische Jahreszeit.
   * Winter bis 6. Jänner noch mit Christbaum, danach Spätwinter mit Schneemännern.
   */
  function seasonFor(d) {
    d = d || today();
    var forced = params.get('saison');
    if (forced) return forced === 'keine' ? null : NAMES[forced] || forced;
    var m = d.getMonth() + 1, day = d.getDate(), md = m * 100 + day, s = seasonStarts(d.getFullYear());
    if (md === 1231 || md === 101) return 'newyear';
    if (md >= 1224 && md <= 1226) return 'xmas';
    if (md === 1205 || md === 1206) return 'nikolaus';
    if (md >= 1201 && md <= 1223) return 'advent';
    if (md >= 1015 && md <= 1102) return 'halloween';
    // Tage bis/seit Ostersonntag: Fasching vom Unsinnigen Donnerstag bis Faschingsdienstag, Ostern zwei Wochen davor bis Ostermontag
    var days = Math.round((new Date(d.getFullYear(), m - 1, day, 12) - easterSunday(d.getFullYear())) / 86400000);
    if (days >= -52 && days <= -47) return 'carnival'; // fällt der 14.2. in den Fasching, kommen die Herzen dazu (love)
    if (md === 214) return 'valentine';
    if (days >= -14 && days <= 1) return 'easter';
    if (md >= s.winter || md <= 106) return 'winter';
    if (md >= s.autumn) return 'autumn';
    if (md >= s.summer) return 'summer';
    if (md >= s.spring) return 'spring';
    return 'latewinter';
  }

  /**
   * Adventskranz vom 1. bis 24. Dezember: wie viele Kerzen brennen (0–4)? null = kein Kranz.
   * Jeden Adventsonntag eine mehr – liegt der 1. Advent noch im November, brennt am 1.12. schon eine.
   */
  function adventCandles(d) {
    if (params.has('advent')) return Math.min(4, Math.max(0, parseInt(params.get('advent'), 10) || 0));
    d = d || today();
    if (d.getMonth() !== 11 || d.getDate() > 24) return null;
    var y = d.getFullYear(), day = new Date(y, 11, d.getDate(), 12);
    var dec24 = new Date(y, 11, 24, 12);
    var fourth = new Date(y, 11, 24 - dec24.getDay(), 12); // 4. Advent: der Sonntag vor dem 25.12.
    var n = 0;
    for (var k = 1; k <= 4; k++) if (day >= new Date(y, 11, fourth.getDate() - (4 - k) * 7, 12)) n++;
    return n;
  }

  /** Valentinstag – auch wenn er mitten im Fasching liegt (dann Fasching mit Herzen). */
  function isValentine(d) { d = d || today(); return d.getMonth() === 1 && d.getDate() === 14; }
  function loveFor(season, d) { return season === 'valentine' || (season === 'carnival' && isValentine(d)); }

  /** Das Thema für Schild und Ladebild: die Saison (mit ?saison=winter&advent=2 auch Advent). */
  function themeFor(season, advent) {
    if (advent != null && season === 'winter') return 'advent';
    return season;
  }

  /*
   * Aussehen je Thema:
   *   fog  – Wasserfarbe am Tag (normal 0x4aaedb), tint – Farbstich übers ganze Bild, sat – Sättigung (1 = normal),
   *   sand – Farbe des Sandbodens, emoji – Symbol fürs Schild, fall – was im Ladebild durchs Wasser schwebt.
   */
  var SNOW = 0xeef3f8;
  var THEMES = {
    winter: { fog: 0x78bfe2, tint: [0.97, 1.0, 1.06], sat: 1, sand: SNOW, emoji: '❄️', fall: 'snow' },
    advent: { fog: 0x6cb2da, tint: [1.06, 0.99, 0.92], sat: 1, sand: SNOW, emoji: '🕯️', fall: 'snow' },
    nikolaus: { fog: 0x6cb0d8, tint: [1.06, 0.98, 0.93], sat: 1, sand: SNOW, emoji: '😈', fall: 'snow' },
    xmas: { fog: 0x68acd6, tint: [1.09, 1.0, 0.88], sat: 1.05, sand: SNOW, emoji: '🎄', fall: 'gold' },
    newyear: { fog: 0x4d8ed2, tint: [1.0, 0.97, 1.07], sat: 1.08, sand: SNOW, emoji: '🎆', fall: 'confetti' },
    latewinter: { fog: 0x86c6e0, tint: [0.96, 1.0, 1.08], sat: 0.95, sand: SNOW, emoji: '⛄', fall: 'snow' },
    valentine: { fog: 0xc79bd2, tint: [1.09, 0.94, 1.01], sat: 1.05, sand: 0xf7d9d4, emoji: '💘', fall: 'hearts' },
    carnival: { fog: 0x56b2e8, tint: [1.03, 1.0, 1.03], sat: 1.15, sand: 0xf4d9a0, emoji: '🎭', fall: 'confetti' },
    easter: { fog: 0x6acfcf, tint: [1.02, 1.05, 0.97], sat: 1.06, sand: 0xf3e3aa, emoji: '🐣', fall: 'petals' },
    spring: { fog: 0x5ccbbe, tint: [1.0, 1.06, 0.96], sat: 1.06, sand: 0xeee0a6, emoji: '🌸', fall: 'petals' },
    summer: { fog: 0x2bb7e8, tint: [1.05, 1.02, 0.94], sat: 1.14, sand: 0xfadb8e, emoji: '☀️', fall: null },
    autumn: { fog: 0x6aa69c, tint: [1.13, 1.0, 0.83], sat: 1.04, sand: 0xe0bd86, emoji: '🍂', fall: 'leaves' },
    halloween: { fog: 0x4b5790, tint: [1.0, 0.9, 1.13], sat: 1.05, sand: 0xcab192, emoji: '🎃', fall: 'bats' },
  };

  // Einstellung „Jahreszeiten & Feste“ aus: das normale Meer ohne Saison-Deko (?saison=… geht trotzdem)
  var off = false;
  try { off = !params.get('saison') && JSON.parse(localStorage.getItem('stargazer.einstellungen') || '{}').seasons === false; } catch (e) { off = false; }
  var season = off ? null : seasonFor(), advent = off ? null : adventCandles(), theme;
  // ?saison=… zum Ausprobieren: Kranz nur bei Advent, Nikolaus und Weihnachten (?advent=0..4 bestimmt die Kerzen)
  if (params.get('saison') && !params.has('advent')) advent = season === 'advent' ? (advent == null ? 0 : advent) : season === 'nikolaus' ? (advent || 1) : season === 'xmas' ? 4 : null;
  theme = themeFor(season, advent);
  window.SeaSeason = {
    today: today, forcedDate: FORCED_DATE, seasonFor: seasonFor, adventCandles: adventCandles, isValentine: isValentine, loveFor: loveFor,
    seasonStarts: seasonStarts, themeFor: themeFor, off: off, season: season, advent: advent, love: loveFor(season), theme: theme, themes: THEMES, look: THEMES[theme] || null,
  };
})();
