// Game content (see bibbia_v2.md). Edit here to add actions, items, events and chapters.
// Text tokens: {partner} {Partner} {delpartner} {alpartner}, {a} (player o/a), {x} (partner o/a), {rivali}.

export const MAX_DAYS = 30;
export const MOVES_PER_DAY = 3;

export const ITEMS = {
  piranha: { slot: 'scarpe', name: 'Piranha Air', price: 160, aura: 18 },
  piranhaFake: { slot: 'scarpe', name: 'Piranha Air (tarocche)', price: 40, aura: 12, fake: true },
  kaimano: { slot: 'tuta', name: 'Tuta Kaimano', price: 120, aura: 14 },
  borsello: { slot: 'borsello', name: 'Borsello Louis Vittorio', price: 220, aura: 20 },
  borselloFake: { slot: 'borsello', name: 'Borsello Luigi Vittorio', price: 25, aura: 14, fake: true },
  smanicato: { slot: 'smanicato', name: 'Smanicato Monte Gelato', price: 90, aura: 10 },
  cappello: { slot: 'cappello', name: 'Cappellino con la scritta grossa', price: 35, aura: 5 },
  catenina: { slot: 'catenina', name: 'Catenina oro quasi', price: 50, aura: 6 },
  cassa: { slot: 'cassa', name: 'Cassa bluetooth (volume unico)', price: 70, aura: 8 },
  bici: { slot: 'mezzo', name: 'Bici', price: 45, aura: 2, speed: 1.25 },
  monopattino: { slot: 'mezzo', name: 'Monopattino', price: 90, aura: 9, speed: 1.45 },
};

// effects keys: euro, merce, aura, rispetto, partner, famiglia, fra, hype, voti, allarme, batteria
// risk: { p, effects, line } adds its effects with probability p
// lose: { effects, line } applies when the challenge score is below 0.4
// female: { effects, line } extra cost when the protagonist is a girl (the double standard)
export const ACTIONS = {
  famiglia: {
    at: 'casa', name: 'Dai una mano in casa',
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
    effects: { allarme: -28, aura: -3 },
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
    lines: ['"Bella fra." "Bella." Segue un’ora di silenzio di altissimo livello.', 'Miri spiega il piano della serata. Dema e Tito fingono di averlo capito.'],
  },
  ora: {
    at: 'piazzale', name: 'Un’ora con {partner}', partner: true,
    effects: { partner: 12, fra: -2, rispetto: 1 },
    lines: ['Panchina, una lattina in due. Ti racconta il suo progetto. Ascolti davvero.'],
  },
  consegne: {
    at: 'piazzale', name: 'Fai consegne',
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
    effects: { aura: 12, fra: 3, rispetto: -3, allarme: 14 },
    lines: ['"Che guardi?" "Niente." "Ah, ecco." Vittoria senza contatto.'],
    risk: { p: 0.25, effects: { aura: -16, famiglia: -10 }, line: 'Stava guardando l’orario del bus. È un collega di casa.' },
  },
  scuola: {
    at: 'scuola', name: 'Vai a lezione',
    mission: { type: 'memoria', hint: 'Copia la lavagna prima che il prof cancelli.', icons: ['📐', '⚡', '🔋', '📓'] },
    effects: { voti: 9, famiglia: 3, rispetto: 2, aura: -2, batteria: -10 },
    lines: ['Sei in classe. Fisicamente.', 'Interrogazione: "dipende, prof". Sei e mezzo.'],
  },
  ripetizioni: {
    at: 'scuola', name: 'Aiuta un maranzino coi compiti',
    effects: { rispetto: 7, voti: 3, aura: -3 },
    lines: ['Venti minuti sulle frazioni. Ti chiama "prof" davanti a tutti.'],
  },
  bigia: {
    at: 'scuola', name: 'Bigia',
    mission: { type: 'furtivo', hint: 'Esci e arriva al piazzale. Il prof è in giro.', stops: ['piazzale'], guard: 'prof', time: 30, icon: '🛵' },
    effects: { fra: 10, aura: 4, voti: -8, allarme: 6, batteria: -12 },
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
    at: 'ciambella', name: 'Volantinaggio',
    mission: { type: 'giro', hint: 'Sei punti aspettano un volantino. Purtroppo.', count: 6, time: 45, icon: '📄' },
    effects: { euro: 28, famiglia: 4, rispetto: 3, aura: -3, batteria: -10 },
    lines: ['400 volantini. 390 finiscono nello stesso cestino.'],
  },
  uscita: {
    at: 'ciambella', name: 'Esci con {partner}', partner: true,
    effects: { partner: 17, euro: -15, rispetto: 1 }, needs: { euro: 15 },
    lines: ['Gelato e giro delle vetrine. Non compri niente, va benissimo così.'],
  },
  ingrosso: {
    at: 'ciambella', name: 'Compra tarocco all’ingrosso (3 pezzi)',
    effects: { euro: -30, merce: 3 }, needs: { euro: 30 },
    lines: ['Un sacco nero nel parcheggio. Dentro: tre borselli di "Luigi Vittorio".'],
  },
  spaccio: {
    at: 'ciambella', name: 'Spaccia il tarocco',
    mission: { type: 'giro', hint: 'Tre clienti. Il vigile gira. Non farti vedere.', count: 3, time: 40, icon: '👜', guard: 'vigile' },
    effects: { euro: 80, merce: -3, allarme: 14 }, needs: { merce: 3 },
    lines: ['"Originale, fra, me lo manda mio cugino." Il cugino è un sacco nero.'],
    risk: { p: 0.3, effects: { euro: -45, rispetto: -8, fra: -4 }, line: 'La cucitura cede davanti al cliente. Rimborso, e la voce gira.' },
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
    effects: { aura: 5, fra: 6, allarme: 8, batteria: -12 },
    lines: ['Scendete in otto. Il centro finge di non vedervi, poi vi vede benissimo.'],
    risk: { p: 0.3, effects: { euro: -35, famiglia: -6, rispetto: -3 }, line: '"Ho l’abbonamento sul telefono, è scarico." Multa.' },
  },
  sfida: {
    at: 'rivale', name: 'Sfida a ballare il Quartiere Sette',
    mission: { type: 'ritmo', hint: 'Sturdy faccia a faccia. Nessuno si tocca.' },
    effects: { aura: 10, rispetto: 5, fra: 4, batteria: -15 },
    lines: ['Finisce con un applauso. Loro hanno il cappuccio verde, voi nero: unica differenza rilevata.'],
    lose: { effects: { aura: -12 }, line: 'Scivoli sul finale. Il video ha già tre remix.' },
  },
  zuffa: {
    at: 'rivale', name: 'Zuffa con il Quartiere Sette',
    mission: { type: 'zuffa', hint: 'Spinte e polverone, tra chi ci sta. Vince la crew che non molla.' },
    effects: { aura: 14, fra: 8, rispetto: -5, partner: -7, allarme: 18, batteria: -10 },
    lines: ['Tu e {rivali} del Sette: cappellini in aria, polverone. Poi mollano e si va a prendere da bere.'],
    lose: { effects: { aura: -22 }, line: 'Molli tu. Qualcuno ha filmato la ritirata.' },
  },
  gara: {
    at: 'rivale', name: 'Gara di monopattini',
    mission: { type: 'giro', hint: 'Cinque boe, a tutta.', count: 5, time: 22, icon: '🏁' },
    effects: { aura: 12, euro: 20, allarme: 9, batteria: -15 }, needs: { monopattino: 1 },
    lines: ['Arrivi con la batteria a zero e il cappuccino di un passante addosso.'],
  },
  raduno: {
    at: 'lago', name: 'Raduno al lago',
    mission: { type: 'giro', hint: 'Recupera quattro fra e portali al lago.', count: 4, then: 'lago', time: 45, icon: '🧢' },
    effects: { euro: -20, aura: 16, fra: 10, hype: 16, allarme: 30, famiglia: -8, batteria: -35 }, needs: { euro: 20, batteria: 35 },
    lines: ['Annunciato su TikTok. Vengono in tremila e un signore che cercava parcheggio.'],
  },
  piscina: {
    at: 'lido', name: 'Scavalca in piscina',
    mission: { type: 'furtivo', hint: 'Entra senza che il bagnino ti veda.', stops: ['lido'], guard: 'bagnino', time: 30, icon: '🏊' },
    effects: { aura: 8, fra: 9, hype: 4, allarme: 14, batteria: -10 },
    lines: ['Entrata gratis, tuffo a bomba. Il bagnino ha visto cose peggiori.'],
    risk: { p: 0.25, effects: { famiglia: -12, allarme: 8 }, line: 'Resti appes{a} alla rete per il borsello. Chiamano casa.' },
  },
  replica: {
    at: 'tv', name: 'Chiedi la replica in diretta',
    mission: { type: 'memoria', hint: 'Tieni il filo mentre il conduttore ti interrompe.', icons: ['🎙️', '🗣️', '📺', '🤫'] },
    effects: { rispetto: 8, allarme: -20, hype: 4 },
    lines: ['Parli quaranta secondi senza urlare. In studio non sanno come montarlo.'],
  },
};

const stage = (type, hint, extra = {}) => ({ type, hint, ...extra });

// One entry per chapter: the places it opens and the main mission that closes it.
export const CHAPTERS = [
  {
    title: 'Il Piazzale', opens: ['casa', 'piazzale'], at: 'piazzale', name: 'Il saluto', needs: { fra: 40 },
    stages: [
      stage('memoria', 'Preparazione: il saluto in undici passaggi.'),
      stage('giro', 'Azione: raccogli Miri, Dema e Tito.', { count: 3, time: 30, icon: '🧢' }),
    ],
    finale: 'fin1',
  },
  {
    title: 'ITIS e saletta', opens: ['scuola', 'saletta'], at: 'saletta', name: 'La rap battle', needs: { rispetto: 25 },
    stages: [
      stage('ritmo', 'Azione: la tua strofa.'),
      stage('furtivo', 'Fuga: la saletta chiude, torna al piazzale senza farti vedere dal vigile.', { stops: ['piazzale'], guard: 'vigile', time: 30, icon: '🎤' }),
    ],
    finale: 'fin2',
  },
  {
    title: 'Gran Ciambella', opens: ['ciambella'], at: 'ciambella', name: 'L’anniversario', needs: { euro: 60 }, cost: 40, partner: true,
    stages: [
      stage('giro', 'Preparazione: fiori, biglietti, pizza, cover.', { count: 4, time: 35, icon: '🎁' }),
      stage('mira', 'Azione: dì la cosa giusta al momento giusto.'),
    ],
    finale: 'fin3',
  },
  {
    title: 'Linea 91 e Quartiere Sette', opens: ['bus', 'rivale'], at: 'rivale', name: 'La gara', needs: { monopattino: 1 },
    stages: [
      stage('giro', 'Azione: il percorso del Sette.', { count: 5, time: 26, icon: '🏁' }),
      stage('furtivo', 'Fuga: arrivano i controllori. Torna a casa.', { stops: ['casa'], guard: 'controllore', time: 45, icon: '🏠' }),
    ],
    finale: 'fin4',
  },
  {
    title: 'Lago e Lido', opens: ['lago', 'lido'], at: 'lago', name: 'Il raduno', needs: { fra: 55 },
    stages: [
      stage('giro', 'Preparazione: porta quattro fra al lago.', { count: 4, then: 'lago', time: 45, icon: '🧢' }),
      stage('furtivo', 'Fuga: troppa gente. Passa dal Lido senza farti vedere.', { stops: ['lido'], guard: 'bagnino', time: 30, icon: '🏊' }),
    ],
    finale: 'fin5',
  },
  {
    title: 'TeleAllarme', opens: ['tv'], at: 'tv', name: 'La resa dei conti', needs: { rispetto: 50 },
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
    text: 'Miri chiede: "Regola del gruppo?"',
    options: [
      { label: '"Nessuno resta indietro"', effects: { fra: 10, rispetto: 5 }, reply: 'Miri annuisce. È il massimo che fa.' },
      { label: '"Vestirsi bene"', effects: { aura: 10 }, reply: 'Dema applaude. Miri no.' },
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
      { label: 'Resta a pulire coi fra', effects: { rispetto: 12, fra: 8, allarme: -15 }, reply: 'Miri distribuisce i sacchi. Il TG non lo riprende.' },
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
    { label: 'Porta su le borse', effects: { rispetto: 5, allarme: -8, euro: 5 }, reply: 'Cinque euro e una caramella del 2009.' },
    { label: 'Fingi una chiamata', effects: { rispetto: -4 }, reply: 'Il telefono squilla davvero mentre lo tieni all’orecchio.' },
  ] },
  { id: 'verifica', title: 'Verifica a sorpresa', from: 2, text: 'Domani? No: adesso.', options: [
    { label: 'Ti affidi alla memoria', effects: { voti: -8 }, reply: 'La memoria contiene solo testi di Lil Tangenziale.' },
    { label: 'Studi il quarto d’ora prima', effects: { voti: 6, aura: -3 }, reply: 'Cinque e mezzo. Un trionfo.' },
  ] },
  { id: 'brand', title: 'Proposta di collaborazione', text: '"Ti mandiamo una felpa se paghi 30 € di spedizione."', options: [
    { label: 'Accetta (30 €)', effects: { euro: -30, hype: 3 }, reply: 'Arriva un calzino. Uno.' },
    { label: 'Blocca', effects: { voti: 2 }, reply: 'Primo uso documentato del pensiero critico.' },
  ] },
  { id: 'agenzia', title: 'L’agenzia', from: 3, text: '"Ci piaci. Però più aggressiv{a}: la gente paga per avere paura."', options: [
    { label: 'Firma (100 €)', effects: { euro: 100, hype: 12, allarme: 22, fra: -8, famiglia: -6, partner: -8, rispetto: -6 }, reply: 'Il personaggio ti resta addosso anche quando spegni il telefono.' },
    { label: '"Faccio a modo mio"', effects: { rispetto: 8, fra: 6 }, reply: 'Niente soldi. La faccia resta tua.' },
  ] },
  { id: 'saluto', title: 'Uno nuovo in piazzale', text: 'Arriva da un altro quartiere. Felpa nera, catenina: lettura estetica superata.', options: [
    { label: 'Stretta di mano completa', effects: { fra: 10, rispetto: 3 }, reply: 'Cinque minuti dopo è come se vi conosceste dalle elementari.' },
    { label: '"E tu chi sei?"', effects: { aura: 7, fra: -6, rispetto: -3 }, reply: 'Se ne va. Era il cugino di Dema.' },
  ] },
  { id: 'tavola', title: 'Discorso serio a tavola', text: '"Perché ti vesti così? E un lavoro serio?"', options: [
    { label: 'Fai vedere cosa stai costruendo', effects: { famiglia: 12, voti: 3, rispetto: 2 }, reply: 'Silenzio. "E la scuola?" È quasi un sì.' },
    { label: 'Alzati da tavola', effects: { famiglia: -14, aura: 4 }, reply: 'Uscita scenica. Torni per la cena.' },
  ] },
  { id: 'colletta', title: 'Dema è nei guai', text: 'Ha una multa e non lo può dire a casa. "Siamo fratelli o no?"', options: [
    { label: 'Metti 30 €', effects: { euro: -30, fra: 16, rispetto: 6 }, reply: 'Giura che ridà tutto. Wallah. Vedremo.' },
    { label: 'Digli di parlarne a casa', effects: { fra: -8, famiglia: 6, rispetto: 2 }, reply: '"Sei cambiat{a}." Sono passati quattro minuti.' },
  ] },
  { id: 'miri', title: 'Il piano di Miri', text: 'Miri ha organizzato tutto: turni, soldi, vie di fuga. Manca che qualcuno ascolti.', options: [
    { label: 'Fai come dice', effects: { fra: 8, rispetto: 4, allarme: -8 }, reply: 'Funziona. Come sempre.' },
    { label: 'Improvvisa', effects: { aura: 6, fra: -5, allarme: 10 }, reply: '"Bravo genio." Funziona a metà.' },
  ] },
  { id: 'vetro', title: 'Chi è stato?', text: 'Il vetro della pensilina è crepato. Sai che è stato Tito, col pallone.', options: [
    { label: '"Non ho visto niente"', effects: { fra: 12, allarme: 10, rispetto: -3 }, reply: 'Intanto sospettano di tutti.' },
    { label: 'Convinci Tito a dirlo', effects: { fra: -3, rispetto: 9, allarme: -10 }, reply: 'Paga a rate. Il barista gli offre un tè.' },
  ] },
  { id: 'compleanno', title: 'Casa o i fra', text: 'Compleanno in famiglia. La compagnia passa tra dieci minuti.', options: [
    { label: 'Resti a casa', effects: { famiglia: 18, fra: -6, rispetto: 3 }, reply: 'Nessuno nel gruppo osa obiettare.' },
    { label: 'Esci "solo mezz’ora"', effects: { famiglia: -18, fra: 8, aura: 3, rispetto: -4 }, reply: 'Torni all’una con una rosa del distributore. Non basta.' },
  ] },
  { id: 'controllo', title: 'Controllo in piazzale', text: 'Chiedono i documenti a tutta la panchina.', options: [
    { label: 'Documenti e calma', effects: { allarme: -10, aura: -3, rispetto: 3 }, reply: 'Venti minuti e vanno via.' },
    { label: 'Fai il personaggio', effects: { aura: 9, fra: 6, allarme: 20, famiglia: -8 }, reply: 'Applausi della panchina. Poi telefonano a casa.' },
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
    { label: '"Sto arrivando" (dal divano)', effects: { partner: -15, rispetto: -5 }, reply: 'Ha la tua posizione attiva.' },
  ] },
  { id: 'progetto', title: 'Il progetto {delpartner}', partner: true, from: 2, text: '{Partner} ha un colloquio per un corso fuori città. "Che ne pensi?"', options: [
    { label: '"Vai, sei brav{x}"', effects: { partner: 16, rispetto: 6 }, reply: 'Ci va. Ti chiama appena esce.' },
    { label: '"E io?"', effects: { partner: -16 }, reply: '"Appunto. Sempre tu."' },
  ] },
  { id: 'commenti', title: 'Due pesi', only: 'f', text: 'Stesso video, voi e i ragazzi. Sotto il tuo scrivono che "una ragazza certe cose non le fa".', options: [
    { label: 'Rispondi con un video', effects: { aura: 8, rispetto: 4, famiglia: -3 }, reply: 'Miri lo condivide: "Lo dicevano anche a me."' },
    { label: 'Parlane in casa prima che arrivi', effects: { famiglia: 10, aura: -3 }, reply: 'Si arrabbiano. Con chi ha scritto.' },
    { label: 'Blocca e vai avanti', effects: { allarme: -4 }, reply: 'Domani ne scrivono altri. Oggi no.' },
  ] },
  { id: 'miricommenti', title: 'Due pesi', only: 'm', text: 'Stesso video, voi e Miri. Sotto ci sei tu "il grande", lei quella da insultare.', options: [
    { label: 'Chiedi a Miri cosa serve', effects: { fra: 8, rispetto: 7 }, reply: '"Che non faccia finta di niente." Fatto.' },
    { label: 'Fai finta di niente', effects: { rispetto: -6, fra: -6 }, reply: 'Miri se n’è accorta.' },
  ] },
];
