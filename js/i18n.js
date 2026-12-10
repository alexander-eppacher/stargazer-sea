/*
 * Sprachen: Deutsch und Englisch.
 * Normales Skript (kein Modul), damit schon der Ladebildschirm übersetzt ist.
 *
 * Welche Sprache? 1. ?lang=de|en in der Adresse  2. die zuletzt gewählte (Umschalter oben links)
 *                 3. die Sprache des Browsers (Deutsch -> de, sonst en)
 *
 * Texte im HTML:  data-i18n="schluessel"            -> Text
 *                 data-i18n-html="schluessel"       -> HTML
 *                 data-i18n-attr="placeholder:schluessel,title:schluessel2"
 * Texte im Code:  I18N.t('schluessel', { name: 'x' })  ({name} wird ersetzt; Funktionen bekommen die Werte)
 */
(function () {
  var KEY = 'stargazer.sprache';
  var LANGS = ['de', 'en'];
  var NB = '\u00a0'; // Zahl und Einheit nicht trennen ("18 h")

  /** "a" oder "an" vor einem englischen Wort */
  function an(word) { return /^[aeiou]/i.test(word || '') ? 'an' : 'a'; }
  function ord(n) {
    var s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' })[n % 10] || 'th';
    return n + s;
  }

  var DICT = {
    de: {
      // Ladebildschirm
      'load.dive': 'Tauche ab',
      'load.three': 'Lade three.js',
      'load.sea': 'Lade das Meer',
      'load.gl': 'Starte 3D-Grafik',
      'load.reef': 'Baue das Riff',
      'load.reefDone': 'Riff fertig',
      'load.crabs': 'Krabben ziehen ein',
      'load.font': 'Lade Schrift',
      'load.stars': 'Zähle die Sterne',
      'load.shaders': 'Bereite Shader vor',
      'load.warm': 'Male das erste Bild',
      'load.almost': 'Gleich geht\'s los',
      'load.done': 'Fertig!',
      'load.skip': 'Tippen zum Überspringen',
      'err.file': '[ic:crab] Die Seite wurde direkt als Datei geöffnet –<br>das blockiert der Browser.<br><br>' +
        'Starte im Projektordner einen kleinen Server:<br>' +
        '<code style="color:#ffd27a">python3 -m http.server 8000</code><br>' +
        'und öffne dann <code style="color:#ffd27a">http://localhost:8000</code>',
      'err.dive': '[ic:crab] Fehler beim Abtauchen:',
      'err.slow': '[ic:crab] Das dauert ungewöhnlich lange…<br>Prüfe deine Internetverbindung<br>oder lade die Seite neu.',
      'gl.title': '[ic:crab] Keine 3D-Grafik verfügbar',
      'gl.text': 'Dein Browser hat WebGL ausgeschaltet oder blockiert<br>(passiert oft in Remote-Desktop-Sitzungen oder ohne Grafiktreiber).',
      'gl.firefox': '<b>Firefox:</b> <code>about:config</code> öffnen → <code>webgl.force-enabled</code> auf <code>true</code> setzen → Seite neu laden.',
      'gl.chrome': '<b>Chrome/Edge:</b> Einstellungen → System → „Grafikbeschleunigung verwenden“ einschalten.<br>Falls das nicht reicht: <code>chrome://flags/#ignore-gpu-blocklist</code> aktivieren und neu starten.',
      'gl.check': 'Prüfen kannst du es auf <code>https://get.webgl.org</code>',

      // Oberfläche
      'lang.label': 'Sprache',
      'title.sub': 'Krabben leben hier',
      'star.label': 'Jeder Stern wird zur Krabbe',
      'star.mine': 'Meine Krabbe',
      'sign.line': 'Jeder Stern wird zur Krabbe',
      'town.snack': 'Algen-Imbiss',
      'town.reef': 'Sternenriff',
      'town.lane': 'Muschelgasse',
      'town.chest': 'Schatzkiste',
      'town.hall': 'Rathaus',
      'town.shop': 'Laden',
      'town.post': 'Post',
      'town.observatory': 'Sternwarte',
      'town.wreck': 'Wrack-Café',
      'town.bath': 'Blubberbad',
      'town.playground': 'Spielplatz',
      'album.title': 'Sammelalbum',
      'album.titleNews': function (v) { return 'Sammelalbum (' + v.n + ' neu)'; },
      'sound.on': 'Unterwasser-Geräusche an',
      'sound.off': 'Ton aus',
      'search.placeholder': 'Finde deine Krabbe… (@name)', 'hub.more': 'Mehr anzeigen',
      'search.none': 'Keine Krabbe gefunden – jeder Stern wird zur Krabbe [ic:star]',
      'wait.other': 'Anderer Name',
      'wait.cancel': 'Warten beenden',
      'wait.soon': 'schlüpft gleich …',
      'wait.slow': 'Noch nicht da – schaut alle 90 s nach',
      'cotd.go': 'Zur Krabbe des Tages',
      'cotd': 'Krabbe des Tages',
      'cotd.star': '[ic:star] Krabbe des Tages',
      'legend.title': 'Seltenheiten',
      'legend.note': 'Der Hut wird beim ersten Stern ausgewürfelt und bleibt für immer.',
      'newest.title': 'Neu im Meer',
      'close': 'Schließen',
      'card.size': 'Größe',
      'card.hat': 'Hut',
      'card.variant': 'Sorte',
      'card.since': 'Im Meer seit',
      'card.follow': '[ic:video] Folgen',
      'card.following': '[ic:video] Folge…',
      'card.wave': '[ic:wave] Winken',
      'card.share': '[ic:share] Teilen',
      'card.mine': '[ic:heart] Meine Krabbe',
      'card.notMine': '[ic:heartoff] Nicht meine Krabbe',
      'card.mineTitle': 'Als deine Krabbe merken – nur in diesem Browser',
      'find.btn': 'Bist du schon im Meer?',
      'find.title': 'Bist du schon im Meer?',
      'find.note': 'Die Seite merkt sich deine Krabbe – nur in diesem Browser, ohne Anmeldung.',
      'find.missing': '@{name} ist noch nicht im Meer. Gib zuerst einen Stern – dann schlüpft deine Krabbe.',
      'card.number': function (v) { return 'Krabbe #' + v.n + (v.founder ? ' · [ic:flag] Gründerkrabbe' : ''); },
      'card.birthday': function (v) { return ' · [ic:balloon] Krabbentag (' + v.n + ' ' + (v.n === 1 ? 'Jahr' : 'Jahre') + ')'; },
      'card.grows': '{icon} {stage} · wächst in {time}',
      'card.hatLocked': '[ic:lock] wird {until} enthüllt',
      'card.variantLocked': '[ic:lock] noch eingepackt',
      'card.season': ' (+ {hat} als Saison-Deko)',
      'card.variantNr': 'Nr. {v} · {label}',
      'season.santa': 'Zipfelmütze',
      'season.flowers': 'Blumenkranz',
      'season.bunny': 'Hasenohren',
      'season.sunhat': 'Strohhut',
      'season.witch': 'Hexenhut',
      'season.party': 'Partyhut',
      'season.earmuffs': 'Ohrenschützer',
      'season.hearts': 'Herz-Haarreif',
      'season.jester': 'Narrenkappe',
      'season.leaf': 'Herbstblatt',
      'season.mitre': 'Bischofsmütze',
      'season.horns': 'Krampus-Hörner',
      'theme.winter': 'Winter', 'theme.advent': 'Advent', 'theme.nikolaus': 'Nikolaus & Krampus', 'theme.xmas': 'Weihnachten',
      'theme.newyear': 'Silvester & Neujahr', 'theme.latewinter': 'Spätwinter', 'theme.valentine': 'Valentinstag', 'theme.carnival': 'Fasching',
      'theme.carnivalLove': 'Fasching & Valentinstag', 'theme.easter': 'Ostern', 'theme.spring': 'Frühling', 'theme.summer': 'Sommer',
      'theme.autumn': 'Herbst', 'theme.halloween': 'Halloween',
      'banner.advent': 'Schöne Adventszeit!', 'banner.nikolaus': 'Nikolaus & Krampus!', 'banner.xmas': 'Frohe Weihnachten!',
      'banner.newyear': 'Prosit Neujahr {year}!', 'banner.valentine': 'Alles Liebe!',
      'banner.easter': 'Frohe Ostern!', 'banner.halloween': 'Happy Halloween!',
      'demo.banner': 'Noch keine Sterne – gib den ersten, dann zieht deine Krabbe hier ein.',
      'hint': 'Ziehen = drehen · WASD = schieben · Scrollen = zoomen · Krabbe anklicken',
      'home.title': 'Startansicht',
      // Einstellungen
      'set.title': 'Einstellungen', 'set.open': 'Einstellungen', 'set.done': 'Fertig',
      'set.gfx': 'Grafik', 'set.more': 'Mehr', 'set.moreHint': 'Schatten, Lautstärke, Anzeige', 'set.volume': 'Lautstärke', 'set.quality': 'Qualität',
      'set.q.auto': 'Auto', 'set.q.high': 'Hoch', 'set.q.mid': 'Mittel', 'set.q.low': 'Niedrig',
      'set.qualityNote': 'Auto senkt die Qualität von selbst, wenn es ruckelt.',
      'set.shadows': 'Schatten', 'set.bloom': 'Leuchten', 'set.fps': 'Bildrate anzeigen',
      'set.weather': 'Wetter (Regen, Nebel, Gewitter)',
      'set.seasons': 'Deko zu Jahreszeiten und Festen',
      'play.title': 'Mit den Krabben spielen', 'play.kind': 'Spielzeug', 'play.food': 'Futter', 'play.ball': 'Ball', 'play.done': 'Fertig',
      'play.hintFood': 'Tippe auf den Sand, um Futter zu streuen', 'play.hintBall': 'Tippe auf den Sand, um den Ball zu werfen',
      'set.audio': 'Ton & Sprache', 'set.sound': 'Unterwasser-Geräusche', 'set.volSea': 'Meer', 'set.volFx': 'Blubbern',
      'set.lang': 'Sprache',
      'set.view': 'Anzeige', 'set.camSpeed': 'Kamera-Tempo', 'set.autoRotate': 'Von selbst drehen',
      'set.theme': 'Aussehen', 'set.t.auto': 'Auto', 'set.themeNote': 'Auto: am Tag hell, nachts im Meer dunkel.', 'set.t.light': 'Hell', 'set.t.dark': 'Dunkel',
      'set.labels': 'Namen über Krabben', 'set.hints': 'Hinweise', 'set.legend': 'Seltenheiten', 'set.newest': 'Neu im Meer',
      'set.reset': 'Auf Standard zurücksetzen', 'set.note': 'Wird nur in diesem Browser gespeichert.',
      'set.slow': 'Langsam', 'set.fast': 'Schnell', 'search.clear': 'Suche leeren',
      'hint.touch': 'Wischen = drehen · Zwei Finger = zoomen & schieben · Krabbe antippen',

      // Stern-Ablauf
      'join.title': 'Jeder Stern wird zur Krabbe',
      'join.star': 'Stern geben',
      'join.starText': 'Gib dem Projekt auf GitHub einen Stern.',
      'join.starBtn': '[ic:star] Zu GitHub',
      'join.name': 'Wie heißt du auf GitHub?',
      'join.placeholder': '@deinname',
      'join.nameLabel': 'GitHub-Name',
      'join.go': 'Los!',
      'join.hatch': 'Deine Krabbe schlüpft',
      'join.hatchText': 'Das dauert 1 bis 3 Minuten – die Seite schaut von selbst nach.',
      'join.note': 'Kein Stern nötig, um hier zu stöbern: Das Meer ist ein Bild aller Stargazer.',
      'join.badName': 'Das sieht nicht wie ein GitHub-Name aus.',

      // Meldungen
      'toast.hatched': '[ic:hatch] <b>@{login}</b> ist geschlüpft! <span style="color:{color}">{tier}</span>',
      'toast.arrived': '[ic:crab] <b>@{login}</b> ist ins Meer gezogen! <span style="color:{color}">{hat}</span>',
      'toast.treasure': '[ic:party] Schatz gefunden! Die neueste Krabbe ist <b>@{login}</b>',
      'toast.unmarked': 'Markierung entfernt.',
      'toast.marked': '[ic:heart] Gemerkt: <b>@{login}</b> ist deine Krabbe (nur in diesem Browser).',
      'toast.grewInline': ' Deine Krabbe ist gewachsen: jetzt <b>{stage}</b>!',
      'toast.welcome': '[ic:wave] Willkommen zurück, <b>@{login}</b>!{grew}',
      'toast.comeBack': 'Deine Krabbe wartet – gib den Stern wieder, dann kommt genau sie zurück. [ic:star]',
      'toast.found': '[ic:crab] Da bist du ja, <b>@{login}</b>!',
      'toast.egg': '[ic:egg] Dein Ei liegt bei der Schatzkiste. Sobald dein Stern da ist, schlüpft <b>@{name}</b> (1–3 Minuten).',
      'toast.slow': 'Dauert heute länger. Hast du den Stern wirklich gegeben? Die Seite sucht weiter, sobald du wiederkommst.',
      'toast.stopWait': 'Warten beendet.',
      'toast.grew': '[ic:crab] Deine Krabbe ist gewachsen: jetzt <b>{stage}</b>!',

      // Enthüllung
      'reveal.top': 'Du bist eine',
      'reveal.big': function (v) { return v.tier.toUpperCase() + 'E'; },
      'reveal.tail': ' KRABBE!',
      'reveal.locked': '[ic:lock] Dein Hut wird {until} enthüllt',
      'reveal.noHat': 'ganz ohne Hut – pur!',
      'reveal.withHat': 'mit {hat}!',
      'unpack.top': 'Ausgepackt! Deine Krabbe trägt',
      'unpack.nothing': 'GAR NICHTS',
      'unpack.pure': ' – PUR!',
      'unpack.sub': 'Sorte Nr. {v} · {label}',

      // Erste Schritte
      'coach.drag': '[ic:pointer] Ziehen zum Umschauen',
      'coach.tap': '[ic:crab] Tippe eine Krabbe an',
      'coach.star': '[ic:star] Jeder Stern wird zur Krabbe – auch deiner',

      // Wachsen
      'time.soon': 'gleich',
      'time.in': 'in {t}',
      'time.days': function (v) { return v.d + NB + (v.d === 1 ? 'Tag' : 'Tagen') + (v.h ? ' ' + v.h + NB + 'Std.' : ''); },
      'time.hours': function (v) { return v.h + NB + 'Std.' + (v.m ? ' ' + v.m + NB + 'Min.' : ''); },
      'time.min': '{m}' + NB + 'Min.',

      // Sorten
      'variant.hue': ', Hutfarbe {n}',
      'variant.original': ', Originalfarbe',
      'variant.edition': ' · {n}. Auflage',

      // Album
      'al.new': 'NEU', 'al.unpack': 'AUSGEPACKT', 'al.grow': 'GEWACHSEN',
      'al.sub': 'Jede Krabbe gibt es nur <b>ein einziges Mal</b>.<br>Pro Seltenheit {n} Sorten – wer findet die Mythischen?',
      'al.total': '<b>{n}</b> von {max} Krabben im Meer',
      'al.nurseryLink': function (v) { return '[ic:hatch] <b>' + v.n + '</b> ' + (v.n === 1 ? 'Krabbe wächst' : 'Krabben wachsen') + ' noch in der Kinderstube'; },
      'al.hint': 'Tipp: Klick auf eine Krabbe öffnet ihre Sammelkarte.',
      'al.packTitle': '@{login} – wird {until} ausgepackt',
      'al.nursery': 'Kinderstube',
      'al.nurseryTab': '[ic:hatch] Kinder',
      'al.rangeOf': '{a}–{b} von {n}',
      'al.wrapped': 'eingepackt bis halbstark',
      'al.slot': '@{login} – Sorte {v}',
      'al.empty': 'Sorte {v} – noch nicht gefunden',
      'al.range': 'Nr. {a}–{b}',
      'al.page': 'Seite {a} / {n}',
      'al.pages': 'Seite {a}–{b} / {n}',
      'al.prev': 'Zurückblättern',
      'al.next': 'Weiterblättern',
      'al.close': 'Album schließen',

      // Sammelkarte
      'tc.nrUnknown': 'Nr. ???',
      'tc.nr': function (v) { return 'Nr. ' + v.v + (v.edition > 1 ? ' · ' + v.edition + '. Aufl.' : ''); },
      'tc.crab': 'Krabbe #{n}',
      'tc.founder': 'GRÜNDER Nr. {n}',
      'tc.hatIn': 'Hut {until}',
      'tc.hatLocked': 'Hut: [ic:lock] ???',
      'tc.hat': 'Hut: {hat}',
      'tc.birthday': function (v) { return '[ic:balloon] Heute ist Krabbentag: seit ' + v.n + ' ' + (v.n === 1 ? 'Jahr' : 'Jahren') + ' im Meer!'; },
      'tc.flavor': '„{text}“',
      'tc.foot': 'Krabbe #{n} · seit {since}',
      'tc.cotd1': 'KRABBE', 'tc.cotd2': 'DES TAGES',
      'tc.copy': '[ic:link] Link kopieren',
      'tc.share': '[ic:share] Teilen',
      'tc.save': '[ic:save] Bild speichern',
      'tc.show': '[ic:pin] Im Meer zeigen',
      'tc.aria': 'Sammelkarte von @{login}',
      'tc.copied': '[ic:link] Link kopiert: <b>{url}</b>',
      'tc.copyFail': 'Kopieren hat nicht geklappt – Link: {url}',
      'tc.file': 'krabbe-{login}.png',
      'share.locked': function (v) {
        return 'Ich bin eine ' + v.tier.toLowerCase() + 'e ' + (v.stageId === 'baby' ? 'Babykrabbe' : v.stage) +
          ' im Stargazer Sea. Mein Hut wird ' + v.until + ' enthüllt. Welche bist du?';
      },
      'share.grown': function (v) {
        return 'Ich bin eine ' + v.tier.toLowerCase() + 'e Krabbe' + (v.nr ? ' (Nr. ' + v.nr + ')' : '') +
          (v.hat ? ' mit ' + v.hat : '') + ' im Stargazer Sea. Welche bist du?';
      },
      'tc.stats': ['Scherenkraft', 'Blubberei', 'Tanzlaune'],
      'tc.abilities': [
        ['Scherenklatscher', 'Klatscht zweimal in die Scheren – alle in der Nähe tanzen mit.'],
        ['Blubberblase', 'Pustet eine riesige Blase, die bis zur Oberfläche steigt.'],
        ['Seitwärts-Sprint', 'Rennt so schnell seitwärts, dass der Sand staubt.'],
        ['Muschelversteck', 'Verschwindet blitzschnell hinter der nächsten Koralle.'],
        ['Sternenblick', 'Schaut so lange nach oben, bis ein neuer Stern auftaucht.'],
        ['Hutzauber', 'Rückt den Hut zurecht. Sieht danach doppelt so cool aus.'],
        ['Tiefseetanz', 'Ein Tanz, den nur Krabben wirklich verstehen.'],
        ['Sandburg-Bau', 'Baut in drei Sekunden eine perfekte Sandburg.'],
        ['Gezeitenwelle', 'Wackelt so stark, dass das Seegras mitschwingt.'],
        ['Perlenglanz', 'Poliert die Schale, bis sie wie eine Perle glänzt.'],
        ['Kniff-Kniff', 'Zwickt ganz sanft – nur zur Begrüßung.'],
        ['Strömungsreiter', 'Lässt sich von der Strömung quer durchs Riff tragen.'],
      ],
      'tc.flavors': [
        'Wurde zuletzt beim Schatzsuchen gesichtet.',
        'Sammelt heimlich glitzernde Muscheln.',
        'Hat noch nie einen Tanzwettbewerb verloren.',
        'Schläft am liebsten neben der Riesenmuschel.',
        'Träumt davon, einmal die Oberfläche zu sehen.',
        'Kennt jeden Fisch im Riff beim Namen.',
        'Winkt jedem, der vorbeischwimmt.',
        'Behauptet, den goldenen Stern schon berührt zu haben.',
      ],
      // Seltenheiten, Hüte, Stufen, Schalen und Muster stehen auf Deutsch in rarities.json, growth.js und variants.js
    },

    en: {
      'load.dive': 'Diving in',
      'load.three': 'Loading three.js',
      'load.sea': 'Loading the sea',
      'load.gl': 'Starting 3D graphics',
      'load.reef': 'Building the reef',
      'load.reefDone': 'Reef ready',
      'load.crabs': 'Crabs moving in',
      'load.font': 'Loading font',
      'load.stars': 'Counting the stars',
      'load.shaders': 'Preparing shaders',
      'load.warm': 'Painting the first frame',
      'load.almost': 'Almost there',
      'load.done': 'Done!',
      'load.skip': 'Tap to skip',
      'err.file': '[ic:crab] The page was opened directly as a file –<br>the browser blocks that.<br><br>' +
        'Start a small server in the project folder:<br>' +
        '<code style="color:#ffd27a">python3 -m http.server 8000</code><br>' +
        'and then open <code style="color:#ffd27a">http://localhost:8000</code>',
      'err.dive': '[ic:crab] Something went wrong while diving in:',
      'err.slow': '[ic:crab] This is taking unusually long…<br>Check your internet connection<br>or reload the page.',
      'gl.title': '[ic:crab] No 3D graphics available',
      'gl.text': 'Your browser has WebGL turned off or blocked<br>(this often happens in remote desktop sessions or without graphics drivers).',
      'gl.firefox': '<b>Firefox:</b> open <code>about:config</code> → set <code>webgl.force-enabled</code> to <code>true</code> → reload the page.',
      'gl.chrome': '<b>Chrome/Edge:</b> Settings → System → turn on “Use graphics acceleration”.<br>If that is not enough: enable <code>chrome://flags/#ignore-gpu-blocklist</code> and restart.',
      'gl.check': 'You can check it at <code>https://get.webgl.org</code>',

      'lang.label': 'Language',
      'title.sub': 'crabs live here',
      'star.label': 'Every star becomes a crab',
      'star.mine': 'My crab',
      'sign.line': 'Every star becomes a crab',
      'town.snack': 'Kelp Snacks',
      'town.reef': 'Star Reef',
      'town.lane': 'Shell Lane',
      'town.chest': 'Treasure',
      'town.hall': 'Town Hall',
      'town.shop': 'Shop',
      'town.post': 'Post',
      'town.observatory': 'Observatory',
      'town.wreck': 'Wreck Café',
      'town.bath': 'Bubble Bath',
      'town.playground': 'Playground',
      'album.title': 'Collector’s album',
      'album.titleNews': function (v) { return 'Collector’s album (' + v.n + ' new)'; },
      'sound.on': 'Turn on underwater sounds',
      'sound.off': 'Sound off',
      'search.placeholder': 'Find your crab… (@name)', 'hub.more': 'Show more',
      'search.none': 'No crab found – every star becomes a crab [ic:star]',
      'wait.other': 'Other name',
      'wait.cancel': 'Stop waiting',
      'wait.soon': 'hatching soon …',
      'wait.slow': 'Not here yet – checking every 90 s',
      'cotd.go': 'Go to the crab of the day',
      'cotd': 'Crab of the day',
      'cotd.star': '[ic:star] Crab of the day',
      'legend.title': 'Rarities',
      'legend.note': 'The hat is rolled with the first star and stays forever.',
      'newest.title': 'New in the sea',
      'close': 'Close',
      'card.size': 'Size',
      'card.hat': 'Hat',
      'card.variant': 'Variant',
      'card.since': 'In the sea since',
      'card.follow': '[ic:video] Follow',
      'card.following': '[ic:video] Following…',
      'card.wave': '[ic:wave] Wave',
      'card.share': '[ic:share] Share',
      'card.mine': '[ic:heart] My crab',
      'card.mineTitle': 'Remember as your crab – only in this browser',
      'find.btn': 'Already in the sea?',
      'find.title': 'Already in the sea?',
      'find.note': 'The page remembers your crab – only in this browser, no login.',
      'find.missing': '@{name} isn’t in the sea yet. Give a star first – then your crab hatches.',
      'card.notMine': '[ic:heartoff] Not my crab',
      'card.number': function (v) { return 'Crab #' + v.n + (v.founder ? ' · [ic:flag] Founder crab' : ''); },
      'card.birthday': function (v) { return ' · [ic:balloon] Crab day (' + v.n + ' ' + (v.n === 1 ? 'year' : 'years') + ')'; },
      'card.grows': '{icon} {stage} · grows in {time}',
      'card.hatLocked': '[ic:lock] revealed {until}',
      'card.variantLocked': '[ic:lock] still wrapped',
      'card.season': ' (+ {hat} as seasonal decoration)',
      'card.variantNr': 'No. {v} · {label}',
      'season.santa': 'Santa hat',
      'season.flowers': 'Flower crown',
      'season.bunny': 'Bunny ears',
      'season.sunhat': 'Straw hat',
      'season.witch': 'Witch hat',
      'season.party': 'Party hat',
      'season.earmuffs': 'Earmuffs',
      'season.hearts': 'Heart headband',
      'season.jester': 'Jester cap',
      'season.leaf': 'Autumn leaf',
      'season.mitre': 'Bishop’s mitre',
      'season.horns': 'Krampus horns',
      'theme.winter': 'Winter', 'theme.advent': 'Advent', 'theme.nikolaus': 'St. Nicholas & Krampus', 'theme.xmas': 'Christmas',
      'theme.newyear': 'New Year', 'theme.latewinter': 'Late winter', 'theme.valentine': 'Valentine’s Day', 'theme.carnival': 'Carnival',
      'theme.carnivalLove': 'Carnival & Valentine’s Day', 'theme.easter': 'Easter', 'theme.spring': 'Spring', 'theme.summer': 'Summer',
      'theme.autumn': 'Autumn', 'theme.halloween': 'Halloween',
      'banner.advent': 'Happy Advent!', 'banner.nikolaus': 'St. Nicholas & Krampus!', 'banner.xmas': 'Merry Christmas!',
      'banner.newyear': 'Happy New Year {year}!', 'banner.valentine': 'Happy Valentine’s!',
      'banner.easter': 'Happy Easter!', 'banner.halloween': 'Happy Halloween!',
      'demo.banner': 'No stars yet – give the first one and your crab moves in.',
      'hint': 'Drag = rotate · WASD = move · Scroll = zoom · Click a crab',
      'home.title': 'Start view',
      // Settings
      'set.title': 'Settings', 'set.open': 'Settings', 'set.done': 'Done',
      'set.gfx': 'Graphics', 'set.more': 'More', 'set.moreHint': 'Shadows, volume, display', 'set.volume': 'Volume', 'set.quality': 'Quality',
      'set.q.auto': 'Auto', 'set.q.high': 'High', 'set.q.mid': 'Medium', 'set.q.low': 'Low',
      'set.qualityNote': 'Auto lowers the quality by itself when things stutter.',
      'set.shadows': 'Shadows', 'set.bloom': 'Glow', 'set.fps': 'Show frame rate',
      'set.weather': 'Weather (rain, fog, storms)',
      'set.seasons': 'Seasonal and holiday decorations',
      'play.title': 'Play with the crabs', 'play.kind': 'Toy', 'play.food': 'Food', 'play.ball': 'Ball', 'play.done': 'Done',
      'play.hintFood': 'Tap the sand to scatter food', 'play.hintBall': 'Tap the sand to throw the ball',
      'set.audio': 'Sound & language', 'set.sound': 'Underwater sounds', 'set.volSea': 'Ocean', 'set.volFx': 'Bubbles',
      'set.lang': 'Language',
      'set.view': 'Display', 'set.camSpeed': 'Camera speed', 'set.autoRotate': 'Rotate when idle',
      'set.theme': 'Appearance', 'set.t.auto': 'Auto', 'set.themeNote': 'Auto: light by day, dark when it is night in the sea.', 'set.t.light': 'Light', 'set.t.dark': 'Dark',
      'set.labels': 'Names above crabs', 'set.hints': 'Hints', 'set.legend': 'Rarities', 'set.newest': 'New in the sea',
      'set.reset': 'Reset to defaults', 'set.note': 'Saved in this browser only.',
      'set.slow': 'Slow', 'set.fast': 'Fast', 'search.clear': 'Clear search',
      'hint.touch': 'Swipe = rotate · Two fingers = zoom & move · Tap a crab',

      'join.title': 'Every star becomes a crab',
      'join.star': 'Give a star',
      'join.starText': 'Star the project on GitHub.',
      'join.starBtn': '[ic:star] To GitHub',
      'join.name': 'What’s your GitHub name?',
      'join.placeholder': '@yourname',
      'join.nameLabel': 'GitHub name',
      'join.go': 'Go!',
      'join.hatch': 'Your crab hatches',
      'join.hatchText': 'This takes 1 to 3 minutes – the page checks by itself.',
      'join.note': 'No star needed to look around: the sea is a picture of all stargazers.',
      'join.badName': 'That doesn’t look like a GitHub name.',

      'toast.hatched': '[ic:hatch] <b>@{login}</b> just hatched! <span style="color:{color}">{tier}</span>',
      'toast.arrived': '[ic:crab] <b>@{login}</b> moved into the sea! <span style="color:{color}">{hat}</span>',
      'toast.treasure': '[ic:party] Treasure found! The newest crab is <b>@{login}</b>',
      'toast.unmarked': 'Mark removed.',
      'toast.marked': '[ic:heart] Saved: <b>@{login}</b> is your crab (only in this browser).',
      'toast.grewInline': ' Your crab has grown: now <b>{stage}</b>!',
      'toast.welcome': '[ic:wave] Welcome back, <b>@{login}</b>!{grew}',
      'toast.comeBack': 'Your crab is waiting – star the project again and exactly this crab comes back. [ic:star]',
      'toast.found': '[ic:crab] There you are, <b>@{login}</b>!',
      'toast.egg': '[ic:egg] Your egg is next to the treasure chest. As soon as your star arrives, <b>@{name}</b> hatches (1–3 minutes).',
      'toast.slow': 'Taking longer today. Did you really give the star? The page keeps looking whenever you come back.',
      'toast.stopWait': 'Stopped waiting.',
      'toast.grew': '[ic:crab] Your crab has grown: now <b>{stage}</b>!',

      'reveal.top': function (v) { return 'You are ' + an(v.tier); },
      'reveal.big': function (v) { return v.tier.toUpperCase(); },
      'reveal.tail': ' CRAB!',
      'reveal.locked': '[ic:lock] Your hat will be revealed {until}',
      'reveal.noHat': 'no hat at all – pure!',
      'reveal.withHat': function (v) { return 'with ' + an(v.hat) + ' ' + v.hat + '!'; },
      'unpack.top': 'Unwrapped! Your crab is wearing',
      'unpack.nothing': 'NOTHING AT ALL',
      'unpack.pure': ' – PURE!',
      'unpack.sub': 'Variant No. {v} · {label}',

      'coach.drag': '[ic:pointer] Drag to look around',
      'coach.tap': '[ic:crab] Tap a crab',
      'coach.star': '[ic:star] Every star becomes a crab – yours too',

      'time.soon': 'soon',
      'time.in': 'in {t}',
      'time.days': function (v) { return v.d + NB + (v.d === 1 ? 'day' : 'days') + (v.h ? ' ' + v.h + NB + 'h' : ''); },
      'time.hours': function (v) { return v.h + NB + 'h' + (v.m ? ' ' + v.m + NB + 'min' : ''); },
      'time.min': '{m}' + NB + 'min',

      'variant.hue': ', hat color {n}',
      'variant.original': ', original color',
      'variant.edition': function (v) { return ' · ' + ord(v.n) + ' edition'; },

      'al.new': 'NEW', 'al.unpack': 'UNWRAPPED', 'al.grow': 'GREW',
      'al.sub': 'Every crab exists <b>only once</b>.<br>{n} variants per rarity – who finds the mythic ones?',
      'al.total': '<b>{n}</b> of {max} crabs in the sea',
      'al.nurseryLink': function (v) { return '[ic:hatch] <b>' + v.n + '</b> ' + (v.n === 1 ? 'crab is' : 'crabs are') + ' still growing in the nursery'; },
      'al.hint': 'Tip: click a crab to open its trading card.',
      'al.packTitle': '@{login} – unwrapped {until}',
      'al.nursery': 'Nursery',
      'al.nurseryTab': '[ic:hatch] Nursery',
      'al.rangeOf': '{a}–{b} of {n}',
      'al.wrapped': 'wrapped until teen',
      'al.slot': '@{login} – variant {v}',
      'al.empty': 'Variant {v} – not found yet',
      'al.range': 'No. {a}–{b}',
      'al.page': 'Page {a} / {n}',
      'al.pages': 'Pages {a}–{b} / {n}',
      'al.prev': 'Previous page',
      'al.next': 'Next page',
      'al.close': 'Close album',

      'tc.nrUnknown': 'No. ???',
      'tc.nr': function (v) { return 'No. ' + v.v + (v.edition > 1 ? ' · ' + ord(v.edition) + ' ed.' : ''); },
      'tc.crab': 'Crab #{n}',
      'tc.founder': 'FOUNDER No. {n}',
      'tc.hatIn': 'Hat {until}',
      'tc.hatLocked': 'Hat: [ic:lock] ???',
      'tc.hat': 'Hat: {hat}',
      'tc.birthday': function (v) { return '[ic:balloon] It’s crab day: ' + v.n + ' ' + (v.n === 1 ? 'year' : 'years') + ' in the sea!'; },
      'tc.flavor': '“{text}”',
      'tc.foot': 'Crab #{n} · since {since}',
      'tc.cotd1': 'CRAB', 'tc.cotd2': 'OF THE DAY',
      'tc.copy': '[ic:link] Copy link',
      'tc.share': '[ic:share] Share',
      'tc.save': '[ic:save] Save image',
      'tc.show': '[ic:pin] Show in the sea',
      'tc.aria': 'Trading card of @{login}',
      'tc.copied': '[ic:link] Link copied: <b>{url}</b>',
      'tc.copyFail': 'Copying didn’t work – link: {url}',
      'tc.file': 'crab-{login}.png',
      'share.locked': function (v) {
        var tier = v.tier.toLowerCase();
        return 'I’m ' + an(tier) + ' ' + tier + ' ' + (v.stageId === 'baby' ? 'baby' : v.stage.toLowerCase()) +
          ' crab in Stargazer Sea. My hat will be revealed ' + v.until + '. Which one are you?';
      },
      'share.grown': function (v) {
        var tier = v.tier.toLowerCase();
        return 'I’m ' + an(tier) + ' ' + tier + ' crab' + (v.nr ? ' (No. ' + v.nr + ')' : '') +
          (v.hat ? ' with ' + an(v.hat) + ' ' + v.hat : '') + ' in Stargazer Sea. Which one are you?';
      },
      'tc.stats': ['Claw power', 'Bubbliness', 'Dance mood'],
      'tc.abilities': [
        ['Claw Clap', 'Claps its claws twice – everyone nearby dances along.'],
        ['Bubble Blast', 'Blows a giant bubble that rises all the way to the surface.'],
        ['Sideways Sprint', 'Runs sideways so fast that the sand flies.'],
        ['Shell Hideout', 'Vanishes behind the nearest coral in a flash.'],
        ['Star Gaze', 'Looks up until a new star appears.'],
        ['Hat Magic', 'Straightens its hat. Looks twice as cool afterwards.'],
        ['Deep Sea Dance', 'A dance only crabs truly understand.'],
        ['Sandcastle Build', 'Builds a perfect sandcastle in three seconds.'],
        ['Tidal Wave', 'Wiggles so hard that the seagrass sways along.'],
        ['Pearl Polish', 'Polishes its shell until it shines like a pearl.'],
        ['Pinch-Pinch', 'Pinches very gently – just to say hello.'],
        ['Current Rider', 'Lets the current carry it right across the reef.'],
      ],
      'tc.flavors': [
        'Last seen hunting for treasure.',
        'Secretly collects shiny shells.',
        'Has never lost a dance contest.',
        'Loves to sleep next to the giant clam.',
        'Dreams of seeing the surface one day.',
        'Knows every fish in the reef by name.',
        'Waves at everyone who swims by.',
        'Claims to have touched the golden star.',
      ],

      // Seltenheiten
      'tier.common': 'Common', 'tier.uncommon': 'Uncommon', 'tier.rare': 'Rare',
      'tier.epic': 'Epic', 'tier.legendary': 'Legendary', 'tier.mythic': 'Mythic',
      // Hüte
      'hat.none': 'No hat', 'hat.beanie': 'Bobble hat', 'hat.cap': 'Baseball cap',
      'hat.sailor': 'Sailor hat', 'hat.propeller': 'Propeller hat', 'hat.flower': 'Sea flower',
      'hat.tophat': 'Top hat', 'hat.pirate': 'Pirate hat', 'hat.viking': 'Viking helmet',
      'hat.wizard': 'Wizard hat', 'hat.shark': 'Shark fin',
      'hat.crown': 'Golden crown', 'hat.halo': 'Halo', 'hat.starcrown': 'Star crown',
      // Wachstums-Stufen
      'stage.baby': 'Baby', 'stage.jung': 'Youngling', 'stage.halbstark': 'Teen', 'stage.gross': 'Grown-up',
      // Schalen & Muster
      'shell.0': 'Orange', 'shell.1': 'Red', 'shell.2': 'Coral', 'shell.3': 'Gold', 'shell.4': 'Blue', 'shell.5': 'Purple',
      'pattern.0': 'Plain', 'pattern.1': 'Dots', 'pattern.2': 'Stripes', 'pattern.3': 'Freckles', 'pattern.4': 'Belly spot',
    },
  };

  function pickLang() {
    var p = null, saved = null;
    try { p = new URLSearchParams(location.search).get('lang'); } catch (e) { /* alt */ }
    if (LANGS.indexOf(p) >= 0) return p;
    try { saved = localStorage.getItem(KEY); } catch (e) { /* gesperrt */ }
    if (LANGS.indexOf(saved) >= 0) return saved;
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    return /^de\b/i.test(nav) ? 'de' : 'en';
  }

  var lang = pickLang();
  document.documentElement.lang = lang;

  /* ---------- Icons (eigene, einfache Linien-Icons; Farbe = Textfarbe) ----------
     In Texten als Platzhalter [ic:name]; t() macht daraus ein kleines SVG. */
  var ICONS = {
    crab: ['M7 13.5a5 3.5 0 1 0 10 0a5 3.5 0 1 0 -10 0', 'M10 10V8M14 10V8', 'M7.5 12L4.5 9.5L3 7M4.5 9.5L6.5 7.5', 'M16.5 12l3-2.5L21 7M19.5 9.5L17.5 7.5', 'M8.5 16l-3 2M15.5 16l3 2M10 17l-1.5 2.5M14 17l1.5 2.5'],
    star: ['M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z'],
    book: ['M3.5 5.5C6 4.5 9.5 4.5 12 6c2.5-1.5 6-1.5 8.5-.5V19c-2.5-1-6-1-8.5.5C9.5 18 6 18 3.5 19z', 'M12 6v13.5'],
    soundOn: ['M4 9.5h3.5L12 6v12l-4.5-3.5H4z', 'M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11'],
    soundOff: ['M4 9.5h3.5L12 6v12l-4.5-3.5H4z', 'M16 9.5l5 5M21 9.5l-5 5'],
    egg: ['M12 3.5c3.3 0 6 4.6 6 9a6 6 0 0 1-12 0c0-4.4 2.7-9 6-9z'],
    hatch: ['M6 13a6 6 0 0 0 12 0', 'M6 13l2-1.6 2 1.6 2-1.6 2 1.6 2-1.6 2 1.6', 'M8.6 8.8C9.3 6 10.6 4.2 12 4.2s2.7 1.8 3.4 4.6'],
    x: ['M6.5 6.5l11 11M17.5 6.5l-11 11'],
    video: ['M3.5 7.5h11v9h-11z', 'M14.5 10.5l5-3v9l-5-3z'],
    wave: ['M8 13.5V7a1.5 1.5 0 0 1 3 0v5M11 11.5V5.5a1.5 1.5 0 0 1 3 0V11M14 11V7a1.5 1.5 0 0 1 3 0v7a6 6 0 0 1-6 6h-.6a5 5 0 0 1-4.2-2.3L4.4 15a1.5 1.5 0 0 1 2.5-1.6L8 15', 'M19.5 3.5l1.5-1.5M20 7h2'],
    share: ['M12 14.5V3.5M8 7.5l4-4 4 4', 'M6 11v8.5h12V11'],
    heart: ['M12 19.5s-7.5-4.6-7.5-9.7A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5c0 5.1-7.5 9.7-7.5 9.7z'],
    heartoff: ['M12 19.5s-7.5-4.6-7.5-9.7A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5c0 5.1-7.5 9.7-7.5 9.7z', 'M4 4l16 16'],
    flag: ['M5.5 21V4', 'M5.5 4.5h11l-2 3.5 2 3.5h-11'],
    balloon: ['M12 3.5a5.5 6.5 0 0 1 5.5 6.5c0 3.6-2.5 6.5-5.5 6.5S6.5 13.6 6.5 10A5.5 6.5 0 0 1 12 3.5z', 'M11 16.5l1 1.5 1-1.5M12 18c0 1.5-1.5 2-1 3.5'],
    lock: ['M6.5 11h11v9h-11z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'],
    party: ['M4 20l3.5-11 7.5 7.5z', 'M14 4v2M20 10h-2M18 6l-1.5 1.5M10 5.5c.6 1 .6 2 0 3'],
    pointer: ['M9 12V4.5a1.5 1.5 0 0 1 3 0V10M12 9.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15a5.5 5.5 0 0 1-5.5 5.5h-1A5 5 0 0 1 7.2 18L5 14.5a1.5 1.5 0 0 1 2.5-1.6L9 14.5'],
    link: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
    save: ['M12 4v11M7.5 10.5L12 15l4.5-4.5', 'M5 19.5h14'],
    home: ['M4 11.5L12 5l8 6.5', 'M6.5 9.8V19h11V9.8', 'M10 19v-5h4v5'],
    gear: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z'],
    search: ['M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z', 'M15.5 15.5L20 20'],
    up: ['M6.5 14.5L12 9l5.5 5.5'],
    ball: ['M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17z', 'M9.6 6.9c3.6-1.6 8 .2 10.4 3.4', 'M6.9 9.6c-1.6 3.6.2 8 3.4 10.4', 'M9.6 9.6c3 1.8 5.3 5.4 5.5 10.4', 'M9.2 7.4a1.4 1.4 0 1 0 .1 0'],
    food: ['M4 12.5h16a8 7 0 0 1-16 0z', 'M9 5.5l.8 1.2M13 4l-.4 1.4M16 7l-1.2.6M11 9l.2 1'],
    pin: ['M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z', 'M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  };
  function icon(name) {
    var p = ICONS[name];
    if (!p) return '';
    return '<svg class="ic ic-' + name + '" viewBox="0 0 24 24" aria-hidden="true">' +
      p.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</svg>';
  }
  /** [ic:name]-Platzhalter in einem Text durch Icons ersetzen (oder mit plain=true entfernen). */
  function icons(str, plain) {
    if (typeof str !== 'string') return str;
    return str.replace(/\[ic:(\w+)\]\s?/g, function (m, n) { return plain ? '' : icon(n) + (m.length > n.length + 5 ? ' ' : ''); });
  }

  /** Text holen. fallback: falls es den Schlüssel in dieser Sprache nicht gibt (z. B. Hutnamen auf Deutsch). */
  function raw(key, vars, fallback) {
    var v = DICT[lang][key];
    if (v === undefined) v = fallback !== undefined ? fallback : DICT.de[key];
    if (v === undefined) return key;
    if (typeof v === 'function') return v(vars || {});
    if (typeof v !== 'string' || !vars) return v;
    return v.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
  }
  /** Text mit Icons (als HTML einsetzen). */
  function t(key, vars, fallback) { return icons(raw(key, vars, fallback)); }
  /** Text ohne Icons (für Zeichenflächen, Titel, Vorlesetexte). */
  function plain(key, vars, fallback) { return icons(raw(key, vars, fallback), true); }

  /** Alle markierten Texte in root übersetzen. */
  function apply(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach(function (el) {
      var s = t(el.getAttribute('data-i18n'));
      if (s.indexOf('<svg') >= 0) el.innerHTML = s; else el.textContent = s;
    });
    root.querySelectorAll('[data-ic]').forEach(function (el) { el.innerHTML = icon(el.getAttribute('data-ic')); });
    root.querySelectorAll('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    root.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(',').forEach(function (pair) {
        var p = pair.split(':');
        el.setAttribute(p[0].trim(), plain(p[1].trim()));
      });
    });
    root.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
  }

  /** Sprache wechseln: merken und die Seite neu laden (alles wird frisch in der neuen Sprache gebaut). */
  function set(l) {
    if (LANGS.indexOf(l) < 0 || l === lang) return;
    try { localStorage.setItem(KEY, l); } catch (e) { /* gesperrt: dann eben über die Adresse */ }
    var url = new URL(location.href);
    url.searchParams.set('lang', l);
    location.replace(url.toString());
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lang]');
    if (b) { e.preventDefault(); set(b.getAttribute('data-lang')); }
  });

  window.I18N = {
    lang: lang,
    locale: lang === 'de' ? 'de-DE' : 'en-US',
    t: t, plain: plain, icon: icon, icons: icons, iconPaths: ICONS, apply: apply, set: set, an: an, ord: ord,
  };
})();
