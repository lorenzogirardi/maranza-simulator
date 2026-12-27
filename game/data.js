// Game content (see bibbia_v3.md). Edit here to add actions, items, events and chapters.
// Text tokens: {partner} {Partner} {delpartner} {alpartner}, {a} (player o/a), {x} (partner o/a), {rivali}.

export const MAX_DAYS = 30;

// One activity per band. Night out costs, more or less depending on the age.
export const BANDS = ['Mattina', 'Pomeriggio', 'Sera', 'Coprifuoco'];
export const NIGHT = 3;

// The age changes the rules, not only the timetable.
export const AGES = {
  minori: {
    min: 16, max: 17, school: 0, pay: 0.8, fine: 10, caughtHome: -14,
    curfew: { famiglia: -12, guai: 12 }, absence: { famiglia: -6, voti: -4, guai: 6 },
    paghetta: { euro: 20, every: 3 },
    intro: '16–17: ITIS la mattina, coprifuoco severo, paghetta. Contratti no: serve la firma di casa.',
  },
  diciotto: {
    min: 18, max: 18, school: 0, pay: 1, fine: 20, caughtHome: -8,
    curfew: { famiglia: -6, guai: 8 }, absence: { famiglia: -2, voti: -5 },
    paghetta: { euro: 15, every: 4 },
    intro: '18: ITIS la mattina, le assenze te le firmi da te, paghetta ridotta.',
  },
  serale: {
    min: 19, max: 21, school: 2, pay: 1.3, fine: 40, caughtHome: -3,
    curfew: { famiglia: -3, guai: 5 }, absence: { voti: -5 },
    contributo: { euro: 25, every: 5 },
    intro: '19–21: mattina libera, lezioni la sera, niente paghetta, contributo in casa. Multe piene.',
  },
};
export const ageGroup = (eta) => Object.keys(AGES).find((key) => eta >= AGES[key].min && eta <= AGES[key].max);

export const SUBJECT_LEVELS = 3;
export const SUBJECTS = {
  italiano: { name: 'Italiano', type: 'frase', hint: 'Scegli la frase che funziona.', reward: 'scuse che funzionano' },
  informatica: { name: 'Informatica', type: 'abbina', hint: 'Abbina le coppie: foto e dettagli.', reward: 'meno tarocchi resi' },
  fisica: { name: 'Educazione fisica', type: 'mira', hint: 'Tempismo: salto, scatto, presa.', reward: 'più scatto e più spinta' },
  musica: { name: 'Musica', type: 'ritmo', hint: 'Solfeggio. Il prof batte il tempo sul banco.', reward: 'rap e sturdy più facili' },
};

export const ITEMS = {
  piranha: { slot: 'scarpe', name: 'Piranha Air', price: 160, aura: 18 },
  piranhaFake: { stall: true, slot: 'scarpe', name: 'Piranha Air (tarocche)', price: 40, aura: 12, fake: true },
  kaimano: { slot: 'tuta', name: 'Tuta Kaimano', price: 120, aura: 14 },
  borsello: { slot: 'borsello', name: 'Borsello Louis Vittorio', price: 220, aura: 20 },
  borselloFake: { stall: true, slot: 'borsello', name: 'Borsello Luigi Vittorio', price: 25, aura: 14, fake: true },
  smanicato: { slot: 'smanicato', name: 'Smanicato Monte Gelato', price: 90, aura: 10 },
  cappello: { stall: true, slot: 'cappello', name: 'Cappellino con la scritta grossa', price: 35, aura: 5 },
  catenina: { stall: true, slot: 'catenina', name: 'Catenina oro quasi', price: 50, aura: 6 },
  cassa: { slot: 'cassa', name: 'Cassa bluetooth (volume unico)', price: 70, aura: 8 },
  bici: { stall: true, slot: 'mezzo', name: 'Bici', price: 45, aura: 2, speed: 1.25 },
  monopattino: { slot: 'mezzo', name: 'Monopattino', price: 90, aura: 9, speed: 1.45 },
};

// effects keys: euro, merce, aura, rispetto, partner, famiglia, fra, hype, voti, allarme (TV),
// guai (what you really did), compagni, sette, quartiere, batteria
// when: allowed bands (default any), or 'scuola' for the school band of that age
// legal: pay depends on the age; subject: a lesson; adult: needs to be 18
// risk: { p, effects, line } adds its effects with probability p
// lose: { effects, line } applies when the challenge score is below 0.4
// female: { effects, line } extra cost when the protagonist is a girl (the double standard)
export const ACTIONS = {
  famiglia: {
    at: 'casa', when: [0, 1, 2], name: 'Dai una mano in casa',
    mission: { type: 'giro', hint: 'Spesa: sei casse d’acqua dal supermercato a casa.', stops: ['market', 'casa'], time: 30, icon: '💧' },
    effects: { famiglia: 12, rispetto: 4, aura: -2 },
    lines: ['Porti su l’acqua. Sei casse. In casa quasi sorridono.', 'Stendi i panni. Preghi che nessuno passi sotto il balcone.'],
  },
  carica: {
    at: 'casa', name: 'Carica il telefono',
    effects: { batteria: 100, famiglia: 1 },
    lines: ['Attaccat{a} alla presa, ferm{a} come un lampione. Meditazione.'],
  },
  felpa: {
    at: 'casa', name: 'Cambia felpa e stai buon{a}',
    effects: { guai: -24, aura: -3 },
    lines: ['Felpa grigia, cappuccio giù. Il quartiere non ti riconosce.'],
  },
  chiama: {
    at: 'casa', name: 'Chiama {partner}', partner: true,
    effects: { partner: 8, batteria: -15 }, needs: { batteria: 15 },
    lines: ['Due ore di chiamata. Trenta minuti sono di silenzio condiviso.'],
  },
  piazzale: {
    at: 'piazzale', name: 'Stai coi fra',
    mission: { type: 'memoria', hint: 'La stretta di mano del gruppo. Non sbagliare.' },
    effects: { fra: 12, aura: 4, voti: -2, batteria: -12 },
    lines: ['"Bella fra." "Bella." Segue un’ora di silenzio di altissimo livello.', 'Jess spiega il piano della serata. Dema e Tito fingono di averlo capito.'],
  },
  ora: {
    at: 'piazzale', name: 'Un’ora con {partner}', partner: true,
    effects: { partner: 12, fra: -2, rispetto: 1 },
    lines: ['Panchina, una lattina in due. Ti racconta il suo progetto. Ascolti davvero.'],
  },
  consegne: {
    at: 'piazzale', when: [0, 1, 2], legal: true, name: 'Fai consegne',
    mission: { type: 'giro', hint: 'Quattro consegne. Il kebab si raffredda.', count: 4, time: 35, icon: '🥡' },
    effects: { euro: 40, rispetto: 2, voti: -2, batteria: -20 },
    lines: ['Quinto piano senza ascensore. Mancia: "brav{a}".', 'Pioggia, smanicato, braccia che protestano.'],
  },
  tiktok: {
    at: 'piazzale', name: 'Gira un video sturdy',
    mission: { type: 'ritmo', hint: 'Sturdy davanti al distributore.' },
    effects: { hype: 8, aura: 8, batteria: -22, allarme: 5 }, needs: { batteria: 20 },
    lines: ['Quattordici riprese. Pubblichi la prima.', 'Commento più votato: "il piccione dietro balla meglio".'],
    female: { effects: { famiglia: -4 }, line: 'Sotto al video, venti commenti su come dovrebbe comportarsi "una ragazza".' },
  },
  brutto: {
    at: 'piazzale', name: 'Fai brutto ("che guardi?")',
    mission: { type: 'mira', hint: 'Sguardo fisso. Solo scena.' },
    effects: { aura: 12, fra: 3, rispetto: -3, quartiere: -5, guai: 12, allarme: 8 },
    lines: ['"Che guardi?" "Niente." "Ah, ecco." Vittoria senza contatto.'],
    risk: { p: 0.25, effects: { aura: -16, famiglia: -10 }, line: 'Stava guardando l’orario del bus. È un collega di casa.' },
  },
  lez_italiano: {
    at: 'scuola', when: 'scuola', subject: 'italiano', name: 'Lezione di Italiano',
    effects: { voti: 8, famiglia: 3, compagni: 5, aura: -2, batteria: -10 },
    lines: ['"Dipende, prof" non basta più: ora aggiungi il perché.'],
  },
  lez_informatica: {
    at: 'scuola', when: 'scuola', subject: 'informatica', name: 'Lezione di Informatica',
    effects: { voti: 8, famiglia: 3, compagni: 5, aura: -2, batteria: -10 },
    lines: ['Ingrandisci la foto. La cucitura è storta: adesso lo vedi.'],
  },
  lez_fisica: {
    at: 'scuola', when: 'scuola', subject: 'fisica', name: 'Lezione di Educazione fisica',
    effects: { voti: 8, famiglia: 3, compagni: 5, aura: -2, batteria: -10 },
    lines: ['Venti giri di palestra. Il prof lo chiama riscaldamento.'],
  },
  lez_musica: {
    at: 'scuola', when: 'scuola', subject: 'musica', name: 'Lezione di Musica',
    effects: { voti: 8, famiglia: 3, compagni: 5, aura: -2, batteria: -10 },
    lines: ['Scopri che il tempo esisteva anche prima dell’autotune.'],
  },
  ripetizioni: {
    at: 'scuola', when: [1], name: 'Aiuta un maranzino coi compiti',
    effects: { rispetto: 7, voti: 3, aura: -3 },
    lines: ['Venti minuti sulle frazioni. Ti chiama "prof" davanti a tutti.'],
  },
  bigia: {
    at: 'scuola', when: 'scuola', name: 'Bigia',
    mission: { type: 'furtivo', hint: 'Esci e arriva al piazzale. Il prof è in giro.', stops: ['piazzale'], guard: 'prof', time: 30, icon: '🛵' },
    effects: { fra: 10, aura: 4, compagni: -3, guai: 6, batteria: -12 },
    lines: ['Cinque ore di panchina. La scuola sembrava più corta.'],
    risk: { p: 0.3, effects: { famiglia: -14 }, line: 'Il registro elettronico avvisa casa alle 8:04.' },
  },
  traccia: {
    at: 'saletta', name: 'Registra una traccia',
    mission: { type: 'ritmo', hint: 'Stai sul beat. L’autotune fa il resto.' },
    effects: { euro: -15, hype: 13, aura: 3, voti: -2, batteria: -15 }, needs: { euro: 15 },
    lines: ['Il pezzo si chiama "Capolinea". Rima "bro" con "bro".', 'Young Citofono ascolta dieci secondi e annuisce. Forse aveva il singhiozzo.'],
  },
  volantini: {
    at: 'ciambella', when: [0, 1], legal: true, name: 'Volantinaggio',
    mission: { type: 'giro', hint: 'Sei punti aspettano un volantino. Purtroppo.', count: 6, time: 45, icon: '📄' },
    effects: { euro: 28, famiglia: 4, rispetto: 3, aura: -3, batteria: -10 },
    lines: ['400 volantini. 390 finiscono nello stesso cestino.'],
  },
  uscita: {
    at: 'ciambella', when: [1, 2], name: 'Esci con {partner}', partner: true,
    effects: { partner: 17, euro: -15, rispetto: 1 }, needs: { euro: 15 },
    lines: ['Gelato e giro delle vetrine. Non compri niente, va benissimo così.'],
  },
  ingrosso: {
    at: 'ciambella', when: [0, 1, 2], name: 'Compra tarocco all’ingrosso (3 pezzi)',
    effects: { euro: -30, merce: 3 }, needs: { euro: 30 },
    lines: ['Un sacco nero nel parcheggio. Dentro: tre borselli di "Luigi Vittorio".'],
  },
  spaccio: {
    at: 'ciambella', when: [0, 1, 2], name: 'Spaccia il tarocco',
    mission: { type: 'giro', hint: 'Tre clienti. Il vigile gira. Non farti vedere.', count: 3, time: 40, icon: '👜', guard: 'vigile' },
    effects: { euro: 80, merce: -3, guai: 20, allarme: 5 }, needs: { merce: 3 },
    lines: ['"Originale, fra, me lo manda mio cugino." Il cugino è un sacco nero.'],
    risk: { p: 0.3, effects: { euro: -45, rispetto: -8, fra: -4, quartiere: -6 }, line: 'La cucitura cede davanti al cliente. Rimborso, e la voce gira.' },
  },
  recita: {
    at: 'ciambella', name: 'Recita il maranza per le views',
    mission: { type: 'ritmo', hint: 'Diretta: fai il personaggio a tempo.' },
    effects: { euro: 35, hype: 11, rispetto: -4, fra: -4, allarme: 15, batteria: -20 }, needs: { batteria: 20 },
    lines: ['Faccia cattiva, "wallah" ogni tre parole. A casa parli normale.'],
    risk: { p: 0.25, effects: { famiglia: -10, partner: -8 }, line: 'Il video arriva nel gruppo delle zie e sul telefono {delpartner}.' },
    female: { effects: { famiglia: -5 }, line: 'A un ragazzo dicono "che personaggio". A te chiedono chi ti ha educata.' },
  },
  bus: {
    at: 'bus', name: 'Il 91 senza biglietto',
    mission: { type: 'furtivo', hint: 'Arriva al Quartiere Sette senza incrociare i controllori.', stops: ['rivale'], guard: 'controllore', time: 40, icon: '🎫' },
    effects: { aura: 5, fra: 6, guai: 10, allarme: 4, batteria: -12 },
    lines: ['Scendete in otto. Il centro finge di non vedervi, poi vi vede benissimo.'],
    risk: { p: 0.3, effects: { euro: -35, famiglia: -6, rispetto: -3 }, line: '"Ho l’abbonamento sul telefono, è scarico." Multa.' },
  },
  sfida: {
    at: 'rivale', name: 'Sfida a ballare il Quartiere Sette',
    mission: { type: 'ritmo', hint: 'Sturdy faccia a faccia. Nessuno si tocca.' },
    effects: { aura: 10, rispetto: 5, fra: 4, sette: 12, batteria: -15 }, needs: { aura: 35 },
    lines: ['Finisce con un applauso. Loro hanno il cappuccio verde, voi nero: unica differenza rilevata.'],
    lose: { effects: { aura: -12 }, line: 'Scivoli sul finale. Il video ha già tre remix.' },
  },
  zuffa: {
    at: 'rivale', name: 'Zuffa con il Quartiere Sette',
    mission: { type: 'zuffa', hint: 'Spinte e polverone, tra chi ci sta. Vince la crew che non molla.' },
    effects: { aura: 14, fra: 8, rispetto: -5, partner: -7, sette: -10, guai: 18, allarme: 10, batteria: -10 },
    lines: ['Tu e {rivali} del Sette: cappellini in aria, polverone. Poi mollano e si va a prendere da bere.'],
    lose: { effects: { aura: -22 }, line: 'Molli tu. Qualcuno ha filmato la ritirata.' },
  },
  gara: {
    at: 'rivale', name: 'Gara di monopattini',
    mission: { type: 'giro', hint: 'Cinque boe, a tutta.', count: 5, time: 22, icon: '🏁' },
    effects: { aura: 12, euro: 20, sette: 6, guai: 8, allarme: 5, batteria: -15 }, needs: { monopattino: 1 },
    lines: ['Arrivi con la batteria a zero e il cappuccino di un passante addosso.'],
  },
  raduno: {
    at: 'lago', when: [1, 2], name: 'Raduno al lago',
    mission: { type: 'giro', hint: 'Recupera quattro fra e portali al lago.', count: 4, then: 'lago', time: 45, icon: '🧢' },
    effects: { euro: -20, aura: 16, fra: 10, hype: 16, allarme: 30, guai: 10, famiglia: -8, batteria: -35 }, needs: { euro: 20, batteria: 35 },
    lines: ['Annunciato su TikTok. Vengono in tremila e un signore che cercava parcheggio.'],
  },
  piscina: {
    at: 'lido', name: 'Scavalca in piscina',
    mission: { type: 'furtivo', hint: 'Entra senza che il bagnino ti veda.', stops: ['lido'], guard: 'bagnino', time: 30, icon: '🏊' },
    effects: { aura: 8, fra: 9, hype: 4, guai: 14, allarme: 6, batteria: -10 },
    lines: ['Entrata gratis, tuffo a bomba. Il bagnino ha visto cose peggiori.'],
    risk: { p: 0.25, effects: { famiglia: -12, guai: 10 }, line: 'Resti appes{a} alla rete per il borsello. Chiamano casa.' },
  },
  scusa: {
    at: 'piazzale', name: 'Chiedi scusa a chi di dovere', needs: { italiano: 1 },
    effects: { guai: -20, quartiere: 6, aura: -2 },
    lines: ['Frase intera, soggetto e verbo. Il barista rimane senza parole.'],
  },
  scarico: {
    at: 'ciambella', when: [0, 1], legal: true, name: 'Scarico merci al supermercato',
    mission: { type: 'giro', hint: 'Cinque bancali prima che arrivi il responsabile.', count: 5, time: 40, icon: '📦' },
    effects: { euro: 38, famiglia: 5, rispetto: 3, quartiere: 6, batteria: -10 },
    lines: ['Schiena a pezzi, busta paga vera. La fotografi.'],
  },
  scenaRapper: {
    at: 'saletta', when: [1, 2], name: 'Fare brutto a pagamento: il video del rapper', needs: { aura: 30 },
    mission: { type: 'mira', hint: 'Sguardo, posa, coro. È una scena.' },
    effects: { euro: 30, hype: 6, rispetto: -4, guai: 6, allarme: 10, batteria: -10 },
    lines: ['Lil Tangenziale vuole facce cattive. La tua dura quattordici secondi.'],
  },
  scenaAgenzia: {
    at: 'ciambella', when: [1, 2], name: 'Fare brutto a pagamento: casting dell’agenzia', needs: { aura: 45 },
    mission: { type: 'ritmo', hint: 'Posa, sguardo, posa. A tempo.' },
    effects: { euro: 45, hype: 8, rispetto: -6, fra: -3, quartiere: -4, guai: 8, allarme: 16, batteria: -15 },
    lines: ['"Più periferia." Sei nato lì: quella che vogliono non l’hai mai vista.'],
  },
  scenaPanchina: {
    at: 'rivale', when: [0, 1, 2], name: 'Fare brutto a pagamento: riprendi la panchina',
    mission: { type: 'memoria', hint: 'Coro in sincrono, davanti alla crew che ci sta. Nessuno si tocca.' },
    effects: { euro: 35, aura: 6, rispetto: -3, sette: -12, guai: 14, allarme: 8, batteria: -10 },
    lines: ['La crew del Sette si sposta di una panchina. Il cliente paga, soddisfatto a metà.'],
  },
  replica: {
    at: 'tv', when: [0, 1, 2], name: 'Chiedi la replica in diretta',
    mission: { type: 'memoria', hint: 'Tieni il filo mentre il conduttore ti interrompe.', icons: ['🎙️', '🗣️', '📺', '🤫'] },
    effects: { rispetto: 8, allarme: -20, hype: 4 },
    lines: ['Parli quaranta secondi senza urlare. In studio non sanno come montarlo.'],
  },
};

const stage = (type, hint, extra = {}) => ({ type, hint, ...extra });

// One entry per chapter: the places it opens and the main mission that closes it.
export const CHAPTERS = [
  {
    title: 'Il Piazzale', opens: ['casa', 'piazzale'], at: 'piazzale', name: 'Il saluto', days: 2, needs: { fra: 45, aura: 25 },
    stages: [
      stage('memoria', 'Preparazione: il saluto in undici passaggi.'),
      stage('giro', 'Azione: raccogli Jess, Dema e Tito.', { count: 3, time: 30, icon: '🧢' }),
    ],
    finale: 'fin1',
  },
  {
    title: 'ITIS e saletta', opens: ['scuola', 'saletta'], at: 'saletta', name: 'La rap battle', days: 3, needs: { rispetto: 25, materie: 2, compagni: 45 },
    stages: [
      stage('ritmo', 'Azione: la tua strofa.'),
      stage('furtivo', 'Fuga: la saletta chiude, torna al piazzale senza farti vedere dal vigile.', { stops: ['piazzale'], guard: 'vigile', time: 30, icon: '🎤' }),
    ],
    finale: 'fin2',
  },
  {
    title: 'Gran Ciambella', opens: ['ciambella'], at: 'ciambella', name: 'L’anniversario', days: 3, needs: { euro: 100, aura: 40, quartiere: 50 }, cost: 40, partner: true,
    stages: [
      stage('giro', 'Preparazione: fiori, biglietti, pizza, cover.', { count: 4, time: 35, icon: '🎁' }),
      stage('mira', 'Azione: dì la cosa giusta al momento giusto.'),
    ],
    finale: 'fin3',
  },
  {
    title: 'Linea 91 e Quartiere Sette', opens: ['bus', 'rivale'], at: 'rivale', name: 'La gara', days: 3, needs: { monopattino: 1, sette: 40, aura: 45 },
    stages: [
      stage('giro', 'Azione: il percorso del Sette.', { count: 5, time: 26, icon: '🏁' }),
      stage('furtivo', 'Fuga: arrivano i controllori. Torna a casa.', { stops: ['casa'], guard: 'controllore', time: 45, icon: '🏠' }),
    ],
    finale: 'fin4',
  },
  {
    title: 'Lago e Lido', opens: ['lago', 'lido'], at: 'lago', name: 'Il raduno', days: 3, needs: { fra: 60, hype: 30, aura: 50 },
    stages: [
      stage('giro', 'Preparazione: porta quattro fra al lago.', { count: 4, then: 'lago', time: 45, icon: '🧢' }),
      stage('furtivo', 'Fuga: troppa gente. Passa dal Lido senza farti vedere.', { stops: ['lido'], guard: 'bagnino', time: 30, icon: '🏊' }),
    ],
    finale: 'fin5',
  },
  {
    title: 'TeleAllarme', opens: ['tv'], at: 'tv', name: 'La resa dei conti', days: 2, needs: { rispetto: 55, quartiere: 55, aura: 50 },
    stages: [
      stage('furtivo', 'Entra negli studi senza farti fermare.', { stops: ['tv'], guard: 'vigile', time: 45, icon: '📺' }),
      stage('memoria', 'In diretta: rimetti in fila i fatti.', { icons: ['🎙️', '🗣️', '📺', '🤫'] }),
    ],
    finale: 'fin6',
  },
];

// Resolution of each main mission: the player always gets a choice with a consequence.
export const FINALES = {
  fin1: {
    title: 'Adesso sei dei nostri',
    text: 'Jess chiede: "Regola del gruppo?"',
    options: [
      { label: '"Nessuno resta indietro"', effects: { fra: 10, rispetto: 5 }, reply: 'Jess annuisce. È il massimo che fa.' },
      { label: '"Vestirsi bene"', effects: { aura: 10 }, reply: 'Dema applaude. Jess no.' },
    ],
  },
  fin2: {
    title: 'La saletta vota',
    text: 'Hai vinto di un pelo. L’avversario aspetta.',
    options: [
      { label: 'Stretta di mano', effects: { rispetto: 8, fra: 4 }, reply: 'Diventa il tuo produttore. Ha un solo beat.' },
      { label: 'Infierisci', effects: { aura: 10, rispetto: -5, hype: 6 }, reply: 'Clip virale. Un nemico in più.' },
    ],
  },
  fin3: {
    title: 'Il regalo',
    text: '{Partner} apre il pacchetto. Il marchio dice "Luigi Vittorio".',
    options: [
      { label: '"È tarocco. I soldi veri non li avevo"', effects: { partner: 18, rispetto: 8, aura: -4 }, reply: '"Grazie che me l’hai detto." Lo usa lo stesso.' },
      { label: '"Originale, giuro"', effects: { aura: 6, partner: -14, rispetto: -6 }, reply: 'La cucitura cede al terzo giorno.' },
    ],
  },
  fin4: {
    title: 'Chi ha vinto?',
    text: 'Arrivo al fotofinish. Il Sette dice che hai tagliato.',
    options: [
      { label: '"Rifacciamola, pulita"', effects: { rispetto: 10, fra: 4 }, reply: 'Perdi la rivincita. Da allora vi salutate.' },
      { label: 'Tieniti la vittoria', effects: { aura: 12, rispetto: -6, allarme: 8 }, reply: 'Vittoria tua. Contestata per sempre.' },
    ],
  },
  fin5: {
    title: 'Il mattino dopo',
    text: 'Il piazzale del lago è pieno di lattine e telecamere.',
    options: [
      { label: 'Resta a pulire coi fra', effects: { rispetto: 12, fra: 8, allarme: -15 }, reply: 'Jess distribuisce i sacchi. Il TG non lo riprende.' },
      { label: 'Posta il video e sparisci', effects: { hype: 15, aura: 8, allarme: 14, rispetto: -5 }, reply: 'Due milioni di views. Zero sacchi.' },
    ],
  },
  fin6: {
    title: 'L’ultima domanda',
    text: 'Il conduttore: "Insomma, voi giovani cosa volete?"',
    options: [
      { label: '"Il bus la sera e un posto dove stare"', effects: { rispetto: 15 }, reply: 'Silenzio in studio. Va la pubblicità.' },
      { label: 'Fai il personaggio che si aspetta', effects: { hype: 20, aura: 10, rispetto: -15 }, reply: 'Titolo pronto in quattro secondi. Era già scritto.' },
    ],
  },
};

// Random events. Filters: requires (item), from (chapter), only ('m'|'f' protagonist), partner.
export const EVENTS = [
  { id: 'tg', title: 'TeleAllarme è in piazzale', text: 'Un inviato chiede: "Ci dici qualcosa di minaccioso?"', options: [
    { label: 'Fai la faccia cattiva', effects: { hype: 10, allarme: 22, famiglia: -8 }, reply: 'Stavi mangiando un ghiacciolo.' },
    { label: 'Parla normale', effects: { allarme: -10, famiglia: 6, rispetto: 3 }, reply: 'L’intervista non va in onda.' },
    { label: 'Chiedi che il bus passi la sera', effects: { allarme: -6, rispetto: 5 }, reply: 'Una richiesta concreta non era prevista.' },
  ] },
  { id: 'assessore', title: 'La legge anti-qualcosa', text: 'Un assessore in felpa nuova vuole un selfie "coi ragazzi". La bozza di legge gli spunta dalla tasca.', options: [
    { label: 'Selfie', effects: { hype: 4, aura: -10 }, reply: 'Finisci sul suo volantino: "Io i giovani li capisco".' },
    { label: 'Chiedi cosa c’è scritto', effects: { rispetto: 6 }, reply: 'Non lo sa. La deve ancora leggere.' },
  ] },
  { id: 'tarocco', title: 'Il dubbio', requires: 'borselloFake', text: 'Un maranzino fissa il tuo borsello: "Ma c’è scritto Luigi."', options: [
    { label: '"È l’edizione italiana"', effects: { aura: 4, rispetto: -2 }, reply: 'Ci crede. Ne ordina uno uguale.' },
    { label: 'Ammetti', effects: { aura: -10, rispetto: 3 }, reply: 'Controllate le cuciture, l’aura crolla. L’onestà resta.' },
  ] },
  { id: 'vicina', title: 'La signora del terzo piano', text: 'Ha la spesa pesante e ti guarda come un titolo di TeleAllarme.', options: [
    { label: 'Porta su le borse', later: { id: 'vicinaTesta', days: 4 }, effects: { rispetto: 5, quartiere: 10, euro: 5 }, reply: 'Cinque euro e una caramella del 2009.' },
    { label: 'Fingi una chiamata', effects: { rispetto: -4, quartiere: -8 }, reply: 'Il telefono squilla davvero mentre lo tieni all’orecchio.' },
  ] },
  { id: 'verifica', title: 'Verifica a sorpresa', from: 2, text: 'Domani? No: adesso.', options: [
    { label: 'Ti affidi alla memoria', effects: { voti: -8 }, reply: 'La memoria contiene solo testi di Lil Tangenziale.' },
    { label: 'Studi il quarto d’ora prima', effects: { voti: 6, aura: -3 }, reply: 'Cinque e mezzo. Un trionfo.' },
  ] },
  { id: 'brand', title: 'Proposta di collaborazione', text: '"Ti mandiamo una felpa se paghi 30 € di spedizione."', options: [
    { label: 'Accetta (30 €)', effects: { euro: -30, hype: 3 }, reply: 'Arriva un calzino. Uno.' },
    { label: 'Blocca', effects: { voti: 2 }, reply: 'Primo uso documentato del pensiero critico.' },
  ] },
  { id: 'agenzia', title: 'L’agenzia', from: 3, ages: ['diciotto', 'serale'], text: '"Ci piaci. Però più aggressiv{a}: la gente paga per avere paura."', options: [
    { label: 'Firma (100 €)', later: { id: 'videoVecchio', days: 5 }, effects: { euro: 100, hype: 12, allarme: 22, fra: -8, famiglia: -6, partner: -8, rispetto: -6 }, reply: 'Il personaggio ti resta addosso anche quando spegni il telefono.' },
    { label: '"Faccio a modo mio"', effects: { rispetto: 8, fra: 6 }, reply: 'Niente soldi. La faccia resta tua.' },
  ] },
  { id: 'saluto', title: 'Uno nuovo in piazzale', text: 'Arriva da un altro quartiere. Felpa nera, catenina: lettura estetica superata.', options: [
    { label: 'Stretta di mano completa', effects: { fra: 10, rispetto: 3 }, reply: 'Cinque minuti dopo è come se vi conosceste dalle elementari.' },
    { label: '"E tu chi sei?"', later: { id: 'cugino', days: 2 }, effects: { aura: 7, fra: -6, rispetto: -3 }, reply: 'Se ne va. Era il cugino di Dema.' },
  ] },
  { id: 'tavola', title: 'Discorso serio a tavola', text: '"Perché ti vesti così? E un lavoro serio?"', options: [
    { label: 'Fai vedere cosa stai costruendo', effects: { famiglia: 12, voti: 3, rispetto: 2 }, reply: 'Silenzio. "E la scuola?" È quasi un sì.' },
    { label: 'Alzati da tavola', effects: { famiglia: -14, aura: 4 }, reply: 'Uscita scenica. Torni per la cena.' },
  ] },
  { id: 'colletta', title: 'Dema è nei guai', text: 'Ha una multa e non lo può dire a casa. "Siamo fratelli o no?"', options: [
    { label: 'Metti 30 €', later: { id: 'demaRende', days: 3 }, effects: { euro: -30, fra: 16, rispetto: 6 }, reply: 'Giura che ridà tutto. Wallah. Vedremo.' },
    { label: 'Digli di parlarne a casa', later: { id: 'demaCasa', days: 2 }, effects: { fra: -8, famiglia: 6, rispetto: 2 }, reply: '"Sei cambiat{a}." Sono passati quattro minuti.' },
  ] },
  { id: 'jess', title: 'Il piano di Jess', text: 'Jess ha organizzato tutto: turni, soldi, vie di fuga. Manca che qualcuno ascolti.', options: [
    { label: 'Fai come dice', effects: { fra: 8, rispetto: 4, allarme: -8 }, reply: 'Funziona. Come sempre.' },
    { label: 'Improvvisa', effects: { aura: 6, fra: -5, allarme: 10 }, reply: '"Bravo genio." Funziona a metà.' },
  ] },
  { id: 'vetro', title: 'Chi è stato?', text: 'Il vetro della pensilina è crepato. Sai che è stato Tito, col pallone.', options: [
    { label: '"Non ho visto niente"', later: { id: 'vetroSospetto', days: 2 }, effects: { fra: 12, guai: 10, quartiere: -6, rispetto: -3 }, reply: 'Intanto sospettano di tutti.' },
    { label: 'Convinci Tito a dirlo', later: { id: 'vetroGrazie', days: 3 }, effects: { fra: -3, rispetto: 9, allarme: -10 }, reply: 'Paga a rate. Il barista gli offre un tè.' },
  ] },
  { id: 'compleanno', title: 'Casa o i fra', text: 'Compleanno in famiglia. La compagnia passa tra dieci minuti.', options: [
    { label: 'Resti a casa', effects: { famiglia: 18, fra: -6, rispetto: 3 }, reply: 'Nessuno nel gruppo osa obiettare.' },
    { label: 'Esci "solo mezz’ora"', effects: { famiglia: -18, fra: 8, aura: 3, rispetto: -4 }, reply: 'Torni all’una con una rosa del distributore. Non basta.' },
  ] },
  { id: 'controllo', title: 'Controllo in piazzale', text: 'Chiedono i documenti a tutta la panchina.', options: [
    { label: 'Documenti e calma', effects: { allarme: -10, aura: -3, rispetto: 3 }, reply: 'Venti minuti e vanno via.' },
    { label: 'Fai il personaggio', effects: { aura: 9, fra: 6, allarme: 20, guai: 12, famiglia: -8 }, reply: 'Applausi della panchina. Poi telefonano a casa.' },
  ] },
  { id: 'supercar', title: 'La macchina parcheggiata', text: 'Una supercar di chissà chi. La compagnia ti guarda.', options: [
    { label: 'Foto: "nuovo acquisto"', effects: { hype: 9, aura: 4, rispetto: -2 }, reply: 'Il proprietario commenta.' },
    { label: 'Lascia stare', effects: { rispetto: 3 }, reply: '"Quando è mia la fotografo."' },
  ] },
  { id: 'cassa', title: 'Sul 91', requires: 'cassa', text: 'Autobus pieno. La tua cassa è carica.', options: [
    { label: 'Volume massimo', effects: { hype: 5, allarme: 12, aura: -4 }, reply: 'Quaranta persone ti odiano all’unisono.' },
    { label: 'Metti le cuffie', effects: { allarme: -4, rispetto: 3 }, reply: 'Khalas. Il quartiere respira.' },
  ] },
  { id: 'posa', title: 'Gianmaria', text: 'Arriva dalla provincia, tutto originale, portafoglio dei suoi. "Raga, questa piazza è tipo un videogioco."', options: [
    { label: 'Spiegagli che qui si vive', effects: { rispetto: 6, fra: 3 }, reply: 'Ci pensa. Poi chiede dove si compra quella cosa.' },
    { label: 'Vendigli un borsello', effects: { euro: 40, rispetto: -5 }, reply: 'Paga il doppio. È contentissimo.' },
  ] },
  { id: 'preside', title: 'Il preside', from: 2, text: '"In questa scuola il cappuccio è un atteggiamento."', options: [
    { label: 'Abbassa il cappuccio', effects: { voti: 4, aura: -5 }, reply: 'Ha vinto. Lo racconterà per mesi.' },
    { label: 'Chiedi dov’è scritto', effects: { aura: 7, voti: -4, rispetto: 2 }, reply: 'Cerca il regolamento. Non lo trova.' },
  ] },
  { id: 'dovesei', title: '"Dove sei?"', partner: true, text: 'Messaggio {delpartner}. Avevate appuntamento venti minuti fa.', options: [
    { label: 'Di’ la verità e corri', effects: { partner: 6, rispetto: 4, fra: -4 }, reply: '"Almeno non mi racconti storie."' },
    { label: '"Sto arrivando" (dal divano)', later: { id: 'conto', days: 2 }, effects: { partner: -15, rispetto: -5 }, reply: 'Ha la tua posizione attiva.' },
  ] },
  { id: 'progetto', title: 'Il progetto {delpartner}', partner: true, from: 2, text: '{Partner} ha un colloquio per un corso fuori città. "Che ne pensi?"', options: [
    { label: '"Vai, sei brav{x}"', effects: { partner: 16, rispetto: 6 }, reply: 'Ci va. Ti chiama appena esce.' },
    { label: '"E io?"', effects: { partner: -16 }, reply: '"Appunto. Sempre tu."' },
  ] },
  { id: 'commenti', title: 'Due pesi', only: 'f', text: 'Stesso video, voi e i ragazzi. Sotto il tuo scrivono che "una ragazza certe cose non le fa".', options: [
    { label: 'Rispondi con un video', effects: { aura: 8, rispetto: 4, famiglia: -3 }, reply: 'Jess lo condivide: "Lo dicevano anche a me."' },
    { label: 'Parlane in casa prima che arrivi', effects: { famiglia: 10, aura: -3 }, reply: 'Si arrabbiano. Con chi ha scritto.' },
    { label: 'Blocca e vai avanti', effects: { allarme: -4 }, reply: 'Domani ne scrivono altri. Oggi no.' },
  ] },
  { id: 'jesscommenti', title: 'Due pesi', only: 'm', text: 'Stesso video, voi e Jess. Sotto ci sei tu "il grande", lei quella da insultare.', options: [
    { label: 'Chiedi a Jess cosa serve', effects: { fra: 8, rispetto: 7 }, reply: '"Che non faccia finta di niente." Fatto.' },
    { label: 'Fai finta di niente', effects: { rispetto: -6, fra: -6 }, reply: 'Jess se n’è accorta.' },
  ] },
  { id: 'limite', title: 'Il cliente esagera', from: 3, text: '"Cento euro: fai brutto a quel signore alla fermata."', options: [
    { label: '"No"', effects: { rispetto: 8, quartiere: 4 }, reply: 'Il signore non saprà mai niente. Meglio così.' },
    { label: '"No, e cercati un altro mestiere"', effects: { rispetto: 8, fra: 3 }, reply: 'Il cliente si offende. Era il suo unico mestiere.' },
  ] },
  { id: 'firma', title: 'L’agenzia', from: 3, ages: ['minori'], text: '"Ti vogliamo. Portaci la firma dei tuoi."', options: [
    { label: 'Chiedi a casa', effects: { famiglia: 6, rispetto: 3 }, reply: '"No." Discussione chiusa in una sillaba.' },
    { label: 'Di’ che ci pensi', effects: { hype: 3 }, reply: 'Ti richiamano quando fai diciotto anni. Forse.' },
  ] },
  { id: 'registro', title: 'Il registro elettronico', from: 2, ages: ['minori'], text: 'A casa hanno imparato a usare l’app della scuola.', options: [
    { label: 'Racconta tu per prim{a}', effects: { famiglia: 10, rispetto: 3 }, reply: 'Spiazzati. Non se lo aspettavano.' },
    { label: '"È un errore del sistema"', effects: { famiglia: -10, voti: -3 }, reply: 'L’app ha la foto della classe senza di te.' },
  ] },
  { id: 'patente', title: 'Diciott’anni', ages: ['diciotto'], text: 'Sei maggiorenne. La compagnia vuole una festa, in casa vogliono parlare di "futuro".', options: [
    { label: 'Festa al piazzale', effects: { fra: 14, aura: 6, famiglia: -6, allarme: 8 }, reply: 'Torta del supermercato, trentadue persone, un piccione.' },
    { label: 'Cena a casa, poi i fra', effects: { famiglia: 14, fra: 4 }, reply: 'Ti danno le chiavi. Quelle vere.' },
  ] },
  { id: 'turno', title: 'Turno o lezione', ages: ['serale'], text: 'Il capo chiede un turno extra proprio nell’ora di lezione.', options: [
    { label: 'Accetta il turno', effects: { euro: 45, voti: -8, compagni: -5 }, reply: 'Soldi veri. Il registro segna "assente".' },
    { label: '"La sera studio"', effects: { voti: 6, rispetto: 6 }, reply: 'Ti guarda come se avessi detto una cosa strana. Poi annuisce.' },
  ] },
  { id: 'contratto', title: 'Contratto di prova', from: 2, ages: ['serale'], text: 'Tre mesi in magazzino. Divisa obbligatoria: niente cappuccio.', options: [
    { label: 'Firma', effects: { euro: 60, famiglia: 12, aura: -8, fra: -4 }, reply: 'In divisa sembri un altro. In casa ti fotografano.' },
    { label: 'Non ora', effects: { famiglia: -8, aura: 4 }, reply: '"E quando?" Domanda ancora aperta.' },
  ] },
  { id: 'appunti', title: 'Gli appunti', from: 2, text: 'Un compagno di classe ha saltato e ti chiede gli appunti.', options: [
    { label: 'Passali', later: { id: 'favore', days: 3 }, effects: { compagni: 14, voti: 2 }, reply: 'Ti deve un favore. Si segna tutto.' },
    { label: '"Cavoli tuoi"', later: { id: 'spiata', days: 2 }, effects: { compagni: -14, aura: 3 }, reply: 'Si ricorderà. Anche questo si segna.' },
  ] },
  { id: 'barista', title: 'Il barista', text: '"La saracinesca è bloccata. Voi che state sempre qui, date una mano?"', options: [
    { label: 'Tirate su la saracinesca', later: { id: 'fischio', days: 3 }, effects: { quartiere: 14, rispetto: 4, fra: 3 }, reply: '"Quando arriva il vigile vi faccio un fischio."' },
    { label: '"Non è il mio lavoro"', effects: { quartiere: -12 }, reply: 'Ha già il numero in mano.' },
  ] },
  // Follow-ups: they arrive days after the choice that caused them.
  { id: 'demaRende', chained: true, title: 'Dema e i 30 €', text: 'Dema arriva con venti euro in monete. "Gli altri dieci sono sul telefono."', options: [
    { label: '"Va bene così"', effects: { euro: 20, fra: 10, rispetto: 3 }, reply: 'Non se lo scorda. Il telefono invece sì.' },
    { label: '"Erano trenta"', effects: { euro: 30, fra: -8 }, reply: 'Li trova. Ti guarda come un esattore.' },
  ] },
  { id: 'demaCasa', chained: true, title: 'La madre di Dema', text: '"Me l’ha detto. Grazie che gli hai dato quel consiglio."', options: [
    { label: '"Non ho fatto niente"', effects: { quartiere: 10, rispetto: 4 }, reply: 'Ti manda a casa con una teglia.' },
    { label: 'Di’ a Dema che era per lui', effects: { fra: 10 }, reply: '"Lo so. Non ripeterlo."' },
  ] },
  { id: 'vetroSospetto', chained: true, title: 'Il barista ha ripensato al vetro', text: '"Voi state sempre lì. Qualcuno ha visto."', options: [
    { label: 'Di’ come è andata', effects: { quartiere: 6, fra: -6, guai: -10 }, reply: 'Tito paga. Ti parla di nuovo dopo due giorni.' },
    { label: 'Continua a non sapere', effects: { quartiere: -14, fra: 6, guai: 10 }, reply: 'Adesso il barista conta anche i tovaglioli.' },
  ] },
  { id: 'vetroGrazie', chained: true, title: 'Il vetro, ultima rata', text: 'Tito ha pagato. Il barista mette fuori due sedie "per voi".', options: [
    { label: 'Sedetevi', effects: { quartiere: 12, fra: 6 }, reply: 'Prima volta che una sedia è un riconoscimento.' },
    { label: '"Siamo a posto"', effects: { aura: 5, quartiere: 4 }, reply: 'Restate in piedi, con grande dignità.' },
  ] },
  { id: 'vicinaTesta', chained: true, title: 'La signora testimonia', text: 'Un vigile chiede di te. La signora del terzo piano risponde per prima.', options: [
    { label: 'Ringraziala', effects: { guai: -30, quartiere: 8 }, reply: '"Questo mi porta la spesa." Caso chiuso.' },
    { label: 'Fingi di non conoscerla', effects: { guai: -10, quartiere: -10, aura: 4 }, reply: 'La signora prende nota.' },
  ] },
  { id: 'cugino', chained: true, title: 'Il cugino di Dema', text: 'Quello del "E tu chi sei?" adesso organizza una serata. Siete invitati tutti, meno uno.', options: [
    { label: 'Chiedi scusa', effects: { fra: 10, rispetto: 5, aura: -4 }, reply: 'Invito esteso. Con riserva.' },
    { label: '"Tanto avevo da fare"', effects: { fra: -8, aura: 4 }, reply: 'Passi la serata a guardare le storie degli altri.' },
  ] },
  { id: 'videoVecchio', chained: true, title: 'L’agenzia ripubblica', text: 'Il video con la faccia cattiva torna in giro, con un titolo nuovo. Lo vede anche il preside.', options: [
    { label: 'Chiedi di toglierlo', effects: { euro: -40, allarme: -10, famiglia: 4 }, reply: 'Si può togliere. A pagamento.' },
    { label: 'Lascialo girare', effects: { hype: 10, allarme: 18, famiglia: -8, voti: -4 }, reply: 'Sei famoso per una cosa che non hai mai detto.' },
  ] },
  { id: 'fischio', chained: true, title: 'Il fischio del barista', text: 'Un fischio lungo dal bancone: stanno arrivando i vigili.', options: [
    { label: 'Tutti composti', effects: { guai: -25, quartiere: 3 }, reply: 'Trovano quattro persone che parlano di scuola. Sospettissimo, ma legale.' },
    { label: 'Restate come siete', effects: { aura: 6, guai: 6, quartiere: -6 }, reply: 'Il barista non fischierà più tanto presto.' },
  ] },
  { id: 'favore', chained: true, title: 'Il favore degli appunti', text: '"Oggi ti copro io col prof. Siamo pari."', options: [
    { label: 'Accetta', effects: { voti: 6, famiglia: 6 }, reply: 'Risulti presente, interessato e persino puntuale.' },
    { label: '"Tienilo per la verifica"', effects: { voti: 10, compagni: 4 }, reply: 'Investimento. Il primo della tua vita.' },
  ] },
  { id: 'spiata', chained: true, title: 'Qualcuno ha parlato', text: 'Il compagno senza appunti ha raccontato al prof dov’eri martedì.', options: [
    { label: 'Ammetti', effects: { voti: -4, famiglia: -3, rispetto: 6 }, reply: 'Il prof è così stupito che chiude un occhio.' },
    { label: '"Era mio cugino"', effects: { voti: -8, famiglia: -8 }, reply: 'Non hai cugini iscritti. Lo sanno.' },
  ] },
  { id: 'conto', chained: true, partner: true, title: 'La posizione attiva', text: '{Partner} ha salvato lo screenshot del divano.', options: [
    { label: 'Chiedi scusa sul serio', effects: { partner: 10, rispetto: 4 }, reply: '"La prossima volta dimmelo e basta."' },
    { label: '"Era un errore del GPS"', effects: { partner: -12, rispetto: -4 }, reply: 'Il GPS non ha commentato.' },
  ] },
];

// Friends and partner on the map. A request waits a few bands, then it is missed.
export const PEOPLE = {
  jess: { name: 'Jess', color: '#e2558f', female: true, lines: ['"Ho un piano. Ascolta, stavolta."', '"Se vi fanno domande, rispondo io."', '"Hai mangiato?"'] },
  dema: { name: 'Dema', color: '#2f9e6e', lines: ['"Wallah stavolta li ridò."', '"Hai visto il mio video? Sii sincero."', '"Bella fra."'] },
  tito: { name: 'Tito', color: '#d9832f', lines: ['"Non sono stato io. Qualunque cosa sia."', '"Mio padre ha le ciabatte nuove. Stai attento."', '"Due tiri?"'] },
  partner: { name: '{Partner}', color: '#8a5bd1', lines: ['"Stasera ci sei o ci sei in foto?"', '"Ho il colloquio. Incrocia le dita."', '"Il tuo cappuccio lo tengo io."'] },
};

export const REQUESTS = [
  { id: 'beat', who: 'jess', at: 'piazzale', text: 'Jess vuole provare il piano della serata.', effects: { fra: 5, rispetto: 3 }, miss: { fra: -8 } },
  { id: 'panchina', who: 'dema', at: 'piazzale', text: 'Dema deve raccontare una cosa. Urgentissima.', effects: { fra: 5, aura: 3 }, miss: { fra: -7 } },
  { id: 'spesa', who: 'tito', at: 'casa', text: 'Tito porta su un armadio e ha bisogno di braccia.', effects: { fra: 4, quartiere: 6 }, miss: { fra: -6, quartiere: -3 } },
  { id: 'compiti', who: 'jess', at: 'scuola', from: 2, text: 'Jess ripassa in ITIS. "Vieni o resti ignorante."', effects: { voti: 7, compagni: 8, fra: 2 }, miss: { fra: -6, compagni: -4 } },
  { id: 'strofa', who: 'dema', at: 'saletta', from: 2, text: 'Dema ha prenotato la saletta e non ha il testo.', effects: { fra: 4, hype: 8 }, miss: { fra: -8 } },
  { id: 'vetrine', who: 'partner', at: 'ciambella', from: 3, partner: true, text: '{Partner} è alla Ciambella e vuole compagnia.', effects: { partner: 14, rispetto: 2 }, miss: { partner: -12 } },
  { id: 'panino', who: 'partner', at: 'piazzale', partner: true, text: '{Partner} ha due panini e venti minuti.', effects: { partner: 12 }, miss: { partner: -10 } },
  { id: 'sette', who: 'tito', at: 'rivale', from: 4, text: 'Tito è al Sette da solo e fa lo splendido. Recuperalo.', effects: { fra: 6, sette: 6, rispetto: 3 }, miss: { fra: -10, sette: -5 } },
];
