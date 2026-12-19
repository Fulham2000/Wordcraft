// Pitchword · Across the Pond – britisches und amerikanisches Englisch
// pair:  gleiche Sache, anderes Wort (uk / us). Fragen: Bedeutung (de) oder Gegenstück auf der anderen Seite.
// false: Falscher Freund – gleiches Wort, andere Bedeutung je Seite. side = Seite der gefragten Bedeutung, opts[0] richtig.
// slang: typisch für eine Seite. opts[0] richtig.
// spell: Schreibweise – uk / us richtig, bad = falsche Schreibweise.
// lvl: 1 Warm-up, 2 Mittel, 3 Profi
export const POND = [
  // ── Runde 1: Alltag ─────────────────────────────────────────────
  { id: 'flat', kind: 'pair', lvl: 1, uk: 'flat', us: 'apartment', de: 'Wohnung', note: 'In London wohnt man im flat, in New York im apartment.' },
  { id: 'lift', kind: 'pair', lvl: 1, uk: 'lift', us: 'elevator', de: 'Aufzug', note: '„Give someone a lift“ heißt in UK auch: jemanden im Auto mitnehmen. In den USA sagt man dafür „give someone a ride“.' },
  { id: 'biscuit', kind: 'pair', lvl: 1, uk: 'biscuit', us: 'cookie', de: 'Keks', note: 'Ein amerikanischer biscuit ist ein weiches, herzhaftes Brötchen, das oft zum Frühstück gegessen wird.' },
  { id: 'chips', kind: 'pair', lvl: 1, uk: 'chips', us: 'French fries', de: 'Pommes', note: 'Vorsicht: In den USA sind chips die Kartoffelchips aus der Tüte. „Fish and chips“ bleibt aber überall gleich.' },
  { id: 'crisps', kind: 'pair', lvl: 1, uk: 'crisps', us: 'chips', de: 'Kartoffelchips', note: 'Briten sagen crisps, Amerikaner chips. Und die britischen chips sind die Pommes.' },
  { id: 'holiday', kind: 'pair', lvl: 1, uk: 'holiday', us: 'vacation', de: 'Urlaub', note: 'In den USA meint „the holidays“ meist die Feiertage zum Jahresende.' },
  { id: 'trousers', kind: 'pair', lvl: 1, uk: 'trousers', us: 'pants', de: 'Hose', note: 'Achtung: In UK sind pants die Unterhose. Wer dort „nice pants“ sagt, sorgt für Lacher.' },
  { id: 'mobile', kind: 'pair', lvl: 1, uk: 'mobile phone', us: 'cell phone', de: 'Handy', note: '„Handy“ ist ein deutscher Scheinanglizismus. Auf Englisch sagt man mobile, cell oder einfach phone.' },
  { id: 'football', kind: 'pair', lvl: 1, uk: 'football', us: 'soccer', de: 'Fußball', note: 'In den USA ist football das American Football mit dem eiförmigen Ball.' },
  { id: 'rubbish', kind: 'pair', lvl: 1, uk: 'rubbish', us: 'trash', de: 'Müll', note: 'Briten nutzen rubbish auch für Unsinn: „That’s rubbish!“ heißt „So ein Quatsch!“' },
  { id: 'queue', kind: 'pair', lvl: 1, uk: 'queue', us: 'line', de: 'Warteschlange', note: 'Schlange stehen heißt in UK „to queue“, in den USA „to stand in line“.' },
  { id: 'sweets', kind: 'pair', lvl: 1, uk: 'sweets', us: 'candy', de: 'Süßigkeiten', note: 'Candy ist in den USA alles von Gummibärchen bis Schokoriegel.' },
  { id: 'film', kind: 'pair', lvl: 1, uk: 'film', us: 'movie', de: 'Film', note: 'Ins Kino geht man in UK „to the cinema“, in den USA „to the movies“.' },
  { id: 'autumn', kind: 'pair', lvl: 1, uk: 'autumn', us: 'fall', de: 'Herbst', note: 'Fall kommt von „fall of the leaf“, also der Zeit, in der die Blätter fallen.' },
  { id: 'shop', kind: 'pair', lvl: 1, uk: 'shop', us: 'store', de: 'Laden', note: 'Beide Seiten verstehen beides, aber der Laden um die Ecke ist in UK ein shop, in den USA ein store.' },
  { id: 'maths', kind: 'pair', lvl: 1, uk: 'maths', us: 'math', de: 'Mathe', note: 'Briten kürzen mathematics mit -s ab, Amerikaner ohne.' },
  { id: 'post', kind: 'pair', lvl: 1, uk: 'post', us: 'mail', de: 'Post', note: '„Has the post come?“ fragt man in UK, „Did the mail come?“ in den USA.' },
  { id: 'timetable', kind: 'pair', lvl: 1, uk: 'timetable', us: 'schedule', de: 'Fahrplan', note: 'Auch der Stundenplan in der Schule heißt in UK timetable und in den USA schedule.' },

  // ── Runde 2: Unterwegs und zu Hause ─────────────────────────────
  { id: 'pavement', kind: 'pair', lvl: 2, uk: 'pavement', us: 'sidewalk', de: 'Gehweg', note: 'In den USA ist pavement einfach der Straßenbelag, also eher die Fahrbahn.' },
  { id: 'petrol', kind: 'pair', lvl: 2, uk: 'petrol', us: 'gas', de: 'Benzin', note: 'Gas ist die Kurzform von gasoline. Die Tankstelle heißt dort gas station.' },
  { id: 'lorry', kind: 'pair', lvl: 2, uk: 'lorry', us: 'truck', de: 'Lastwagen', note: 'Truck versteht man inzwischen auch in UK, lorry in den USA dagegen kaum.' },
  { id: 'trainers', kind: 'pair', lvl: 2, uk: 'trainers', us: 'sneakers', de: 'Turnschuhe', note: 'Sneakers kommt von „to sneak“ (schleichen): Mit Gummisohlen hört man dich nicht.' },
  { id: 'jumper', kind: 'pair', lvl: 2, uk: 'jumper', us: 'sweater', de: 'Pullover', note: 'Ein amerikanischer jumper ist ein Trägerkleid, das man über einem Shirt trägt.' },
  { id: 'torch', kind: 'pair', lvl: 2, uk: 'torch', us: 'flashlight', de: 'Taschenlampe', note: 'In den USA ist eine torch eine Fackel mit echtem Feuer.' },
  { id: 'postcode', kind: 'pair', lvl: 2, uk: 'postcode', us: 'zip code', de: 'Postleitzahl', note: 'ZIP steht für „Zone Improvement Plan“. Britische postcodes enthalten auch Buchstaben.' },
  { id: 'motorway', kind: 'pair', lvl: 2, uk: 'motorway', us: 'highway', de: 'Autobahn', note: 'In den USA sagt man je nach Region auch freeway oder interstate.' },
  { id: 'underground', kind: 'pair', lvl: 2, uk: 'underground', us: 'subway', de: 'U-Bahn', note: 'In London sagt man meist „the Tube“. Ein britischer subway ist eine Fußgängerunterführung.' },
  { id: 'bin', kind: 'pair', lvl: 2, uk: 'bin', us: 'trash can', de: 'Mülleimer', note: 'Etwas wegwerfen heißt in UK oft „to bin something“.' },
  { id: 'carpark', kind: 'pair', lvl: 2, uk: 'car park', us: 'parking lot', de: 'Parkplatz', note: 'Ein Parkhaus heißt in UK multi-storey car park, in den USA parking garage.' },
  { id: 'return', kind: 'pair', lvl: 2, uk: 'return ticket', us: 'round-trip ticket', de: 'Hin- und Rückfahrkarte', note: 'Die einfache Fahrt heißt in UK single, in den USA one-way.' },
  { id: 'wardrobe', kind: 'pair', lvl: 2, uk: 'wardrobe', us: 'closet', de: 'Kleiderschrank', note: 'Ein begehbarer Kleiderschrank heißt auf beiden Seiten walk-in wardrobe oder walk-in closet.' },
  { id: 'tap', kind: 'pair', lvl: 2, uk: 'tap', us: 'faucet', de: 'Wasserhahn', note: 'Leitungswasser heißt trotzdem auf beiden Seiten tap water.' },
  { id: 'bill', kind: 'pair', lvl: 2, uk: 'bill', us: 'check', de: 'Rechnung im Restaurant', note: '„Can we have the bill, please?“ in UK, „Can we get the check?“ in den USA. Dort ist ein bill auch ein Geldschein.' },
  { id: 'garden', kind: 'pair', lvl: 2, uk: 'garden', us: 'yard', de: 'Garten hinterm Haus', note: 'Ein amerikanischer garden ist eher ein Beet mit Blumen oder Gemüse.' },
  { id: 'cv', kind: 'pair', lvl: 2, uk: 'CV', us: 'résumé', de: 'Lebenslauf', note: 'CV steht für curriculum vitae, Latein für „Lauf des Lebens“. Für die erste Bewerbung im Startup wichtig!' },
  { id: 'fullstop', kind: 'pair', lvl: 2, uk: 'full stop', us: 'period', de: 'Punkt (Satzzeichen)', note: '„Period.“ heißt im Amerikanischen auch: „Punkt, Ende der Diskussion.“' },
  { id: 'highstreet', kind: 'pair', lvl: 2, uk: 'high street', us: 'main street', de: 'Einkaufsstraße', note: 'Die high street ist in britischen Kleinstädten die Hauptstraße mit den Läden.' },
  { id: 'chemist', kind: 'pair', lvl: 2, uk: 'chemist', us: 'drugstore', de: 'Drogerie', note: 'Beim britischen chemist gibt es auch Medikamente. In den USA ist die Apotheke die pharmacy.' },

  // ── Runde 3: Profi-Wörter ───────────────────────────────────────
  { id: 'fortnight', kind: 'pair', lvl: 3, uk: 'fortnight', us: 'two weeks', de: 'zwei Wochen', note: 'Fortnight kommt von „fourteen nights“. In den USA kennt man das Wort kaum.' },
  { id: 'aubergine', kind: 'pair', lvl: 3, uk: 'aubergine', us: 'eggplant', de: 'Aubergine', note: 'Frühe Sorten waren weiß und eiförmig, daher eggplant. Briten haben das Wort aus dem Französischen.' },
  { id: 'courgette', kind: 'pair', lvl: 3, uk: 'courgette', us: 'zucchini', de: 'Zucchini', note: 'Die Briten haben das Wort aus dem Französischen, die Amerikaner aus dem Italienischen.' },
  { id: 'coriander', kind: 'pair', lvl: 3, uk: 'coriander', us: 'cilantro', de: 'Koriandergrün', note: 'In den USA meint coriander meist nur die Samen, die Blätter heißen cilantro.' },
  { id: 'nappy', kind: 'pair', lvl: 3, uk: 'nappy', us: 'diaper', de: 'Windel', note: 'Nappy ist eine Kurzform von napkin (Tuch).' },
  { id: 'dummy', kind: 'pair', lvl: 3, uk: 'dummy', us: 'pacifier', de: 'Schnuller', note: 'Dummy heißt auch Attrappe. Als Beleidigung („you dummy“) versteht man es auf beiden Seiten.' },
  { id: 'jumble', kind: 'pair', lvl: 3, uk: 'jumble sale', us: 'yard sale', de: 'Trödelverkauf', note: 'Beim yard sale verkaufen Amerikaner alte Sachen direkt vor dem Haus.' },
  { id: 'solicitor', kind: 'pair', lvl: 3, uk: 'solicitor', us: 'attorney', de: 'Anwalt', note: 'Im Alltag sagen beide Seiten auch einfach lawyer.' },
  { id: 'estate', kind: 'pair', lvl: 3, uk: 'estate agent', us: 'real estate agent', de: 'Immobilienmakler', note: 'Ein britisches estate ist auch ein Wohngebiet, ein estate car ein Kombi.' },
  { id: 'hob', kind: 'pair', lvl: 3, uk: 'hob', us: 'stovetop', de: 'Kochfeld', note: 'Der Backofen heißt in UK oven oder cooker, in den USA oven oder stove.' },
  { id: 'zed', kind: 'pair', lvl: 3, uk: 'zed', us: 'zee', de: 'der Buchstabe Z', note: 'Im amerikanischen ABC-Lied reimt sich zee auf „me“. Deshalb klingt es dort so.' },
  { id: 'groundfloor', kind: 'pair', lvl: 3, uk: 'ground floor', us: 'first floor', de: 'Erdgeschoss', note: 'Der amerikanische first floor ist das Erdgeschoss, der britische first floor der erste Stock.' },

  // Falsche Freunde
  { id: 'ff-pants', kind: 'false', lvl: 3, word: 'pants', side: 'uk', opts: ['Unterhose', 'Hose', 'Socken'], uk: 'pants', us: 'underwear', note: 'In UK sind pants die Unterhose, in den USA die Hose. Briten sagen für die Hose trousers.' },
  { id: 'ff-firstfloor', kind: 'false', lvl: 3, word: 'first floor', side: 'us', opts: ['Erdgeschoss', 'erster Stock', 'Keller'], uk: 'ground floor', us: 'first floor', note: 'In den USA zählt das Erdgeschoss schon als erste Etage. In UK ist es der ground floor.' },
  { id: 'ff-biscuit', kind: 'false', lvl: 3, word: 'biscuit', side: 'us', opts: ['weiches Frühstücksbrötchen', 'Keks', 'Zwieback'], uk: 'scone', us: 'biscuit', note: 'Amerikanische biscuits isst man warm, oft mit Soße. Am ähnlichsten ist in UK der scone.' },
  { id: 'ff-jumper', kind: 'false', lvl: 3, word: 'jumper', side: 'us', opts: ['Trägerkleid', 'Pullover', 'Fallschirmspringer'], uk: 'pinafore', us: 'jumper', note: 'In UK ist der jumper ein Pullover, in den USA ein Trägerkleid.' },
  { id: 'ff-subway', kind: 'false', lvl: 3, word: 'subway', side: 'uk', opts: ['Fußgängerunterführung', 'U-Bahn', 'Sandwich'], uk: 'subway', us: 'underpass', note: 'Die U-Bahn heißt in London underground oder Tube. Ein subway ist dort der Tunnel unter der Straße.' },
  { id: 'ff-vest', kind: 'false', lvl: 3, word: 'vest', side: 'uk', opts: ['Unterhemd', 'Weste', 'Jacke'], uk: 'vest', us: 'undershirt', note: 'Die Weste heißt in UK waistcoat, in den USA vest.' },
  { id: 'ff-purse', kind: 'false', lvl: 3, word: 'purse', side: 'uk', opts: ['Geldbeutel', 'Handtasche', 'Rucksack'], uk: 'purse', us: 'wallet', note: 'In den USA ist eine purse die Handtasche. Den Geldbeutel nennt man dort wallet.' },
  { id: 'ff-rubber', kind: 'false', lvl: 3, word: 'rubber', side: 'uk', opts: ['Radiergummi', 'Gummistiefel', 'Klebeband'], uk: 'rubber', us: 'eraser', note: 'In amerikanischen Schulen fragt man nach einem eraser. Bleib bei diesem Wort, das ist sicherer.' },

  // Slang
  { id: 'sl-cheers', kind: 'slang', lvl: 3, word: 'cheers', side: 'uk', opts: ['danke', 'Entschuldigung', 'Bitte sehr'], uk: 'cheers', us: 'thanks', note: 'Cheers heißt in UK nicht nur „Prost“, sondern auch „danke“ und „tschüss“.' },
  { id: 'sl-knackered', kind: 'slang', lvl: 3, word: 'knackered', side: 'uk', opts: ['fix und fertig', 'kaputt gemacht', 'genervt'], uk: 'knackered', us: 'beat', note: 'Nach dem Training ist man in UK knackered, in den USA „beat“ oder „wiped out“.' },
  { id: 'sl-gobsmacked', kind: 'slang', lvl: 3, word: 'gobsmacked', side: 'uk', opts: ['total baff', 'geohrfeigt', 'satt'], uk: 'gobsmacked', us: 'stunned', note: 'Gob ist britischer Slang für Mund: Man hält sich vor Staunen die Hand vor den Mund.' },
  { id: 'sl-yall', kind: 'slang', lvl: 3, word: 'y’all', side: 'us', opts: ['ihr alle', 'ja klar', 'jedenfalls'], uk: 'you lot', us: 'y’all', note: 'Y’all ist typisch für den Süden der USA. Briten sagen eher „you lot“.' },
  { id: 'sl-bummed', kind: 'slang', lvl: 3, word: 'bummed', side: 'us', opts: ['enttäuscht', 'gelangweilt', 'pleite'], uk: 'gutted', us: 'bummed', note: 'Wer in den USA bummed ist, ist enttäuscht. In UK sagt man dafür gutted.' },
  { id: 'sl-mate', kind: 'slang', lvl: 3, word: 'mate', side: 'uk', opts: ['Kumpel', 'Mitbewohner', 'Lehrer'], uk: 'mate', us: 'buddy', note: 'Mate ist der britische Kumpel. In den USA sagt man eher buddy oder dude.' },

  // Schreibweise
  { id: 'sp-colour', kind: 'spell', lvl: 3, de: 'Farbe', uk: 'colour', us: 'color', bad: 'collor', note: '-our in UK, -or in den USA. Noah Webster hat die amerikanische Schreibweise 1828 in seinem Wörterbuch vereinfacht.' },
  { id: 'sp-centre', kind: 'spell', lvl: 3, de: 'Zentrum', uk: 'centre', us: 'center', bad: 'sentre', note: '-re in UK, -er in den USA: centre/center, theatre/theater, metre/meter.' },
  { id: 'sp-theatre', kind: 'spell', lvl: 3, de: 'Theater', uk: 'theatre', us: 'theater', bad: 'theatur', note: 'Das gleiche Muster wie centre/center: -re in UK, -er in den USA.' },
  { id: 'sp-grey', kind: 'spell', lvl: 3, de: 'grau', uk: 'grey', us: 'gray', bad: 'graye', note: 'Merkhilfe: grEy für England, grAy für America.' },
  { id: 'sp-tyre', kind: 'spell', lvl: 3, de: 'Reifen', uk: 'tyre', us: 'tire', bad: 'tyer', note: 'Das amerikanische tire sieht genauso aus wie das Verb to tire (müde werden), das es auf beiden Seiten gibt.' },
  { id: 'sp-programme', kind: 'spell', lvl: 3, de: 'Programm (TV)', uk: 'programme', us: 'program', bad: 'programm', note: 'Auch Briten schreiben ein Computerprogramm program. Die Fernsehsendung bleibt dort programme.' },
  { id: 'sp-defence', kind: 'spell', lvl: 3, de: 'Verteidigung', uk: 'defence', us: 'defense', bad: 'defens', note: '-ce in UK, -se in den USA: defence/defense, licence/license, offence/offense.' },
  { id: 'sp-travelled', kind: 'spell', lvl: 3, de: 'gereist', uk: 'travelled', us: 'traveled', bad: 'travveled', note: 'Briten verdoppeln das l: travelled, cancelled. Amerikaner nicht: traveled, canceled.' },
  { id: 'sp-catalogue', kind: 'spell', lvl: 3, de: 'Katalog', uk: 'catalogue', us: 'catalog', bad: 'katalog', note: 'Die USA lassen das stumme -ue gern weg: catalog, dialog. Ein Dialogfenster heißt aber auch in UK dialog box.' },
  { id: 'sp-favourite', kind: 'spell', lvl: 3, de: 'Lieblings-', uk: 'favourite', us: 'favorite', bad: 'faverite', note: 'Wieder -our gegen -or, genau wie colour/color und humour/humor.' }
]

export const FLAG = { uk: '🇬🇧', us: '🇺🇸' }
export const SIDE = { uk: 'britisch', us: 'amerikanisch' }
export const LANG = { uk: 'en-GB', us: 'en-US' }
