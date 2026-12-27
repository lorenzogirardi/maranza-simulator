// Game content. Edit here to add actions, items and events.

export const DAYS = 10;
export const MOVES_PER_DAY = 3;

export const ITEMS = {
  piranha: { slot: 'scarpe', name: 'Piranha Air', price: 160, aura: 18 },
  piranhaFake: { slot: 'scarpe', name: 'Piranha Air (tarocche)', price: 40, aura: 7, fake: true },
  kaimano: { slot: 'tuta', name: 'Tuta Kaimano', price: 120, aura: 14 },
  borsello: { slot: 'borsello', name: 'Borsello Louis Vittorio', price: 220, aura: 20 },
  borselloFake: { slot: 'borsello', name: 'Borsello Luigi Vittorio', price: 25, aura: 8, fake: true },
  smanicato: { slot: 'smanicato', name: 'Smanicato Monte Gelato', price: 90, aura: 10 },
  cappello: { slot: 'cappello', name: 'Cappellino con la scritta grossa', price: 35, aura: 5 },
  catenina: { slot: 'catenina', name: 'Catenina oro quasi', price: 50, aura: 6 },
  cassa: { slot: 'cassa', name: 'Cassa bluetooth (volume unico)', price: 70, aura: 8 },
};

// effects keys: euro, aura (shown as "Rispetto"), fra, hype, voti, mamma, guai, allarme, batteria
// risk: { p, effects, line } replaces the normal outcome text and adds its effects with probability p
export const ACTIONS = {
  scuola: {
    at: 'scuola',
    mission: { type: 'memoria', hint: 'Copia la lavagna prima che il prof cancelli.', icons: ['📐', '⚡', '🔋', '📓'] },
    place: 'ITIS Bollette', name: 'Vai a scuola',
    effects: { voti: 9, mamma: 3, aura: -2, batteria: -10 },
    lines: [
      'Sei in classe. Fisicamente.',
      'Il prof spiega la corrente alternata. Tu alterni sonno e veglia.',
      'Interrogazione: rispondi "dipende, prof". Sei e mezzo.',
    ],
  },
  volantini: {
    at: 'ciambella',
    mission: { type: 'giro', hint: 'Sei punti del quartiere aspettano un volantino. Purtroppo.', count: 6, time: 40, icon: '📄' },
    place: 'Gran Ciambella', name: 'Volantinaggio',
    effects: { euro: 28, aura: -3, mamma: 4, batteria: -10 },
    lines: [
      'Distribuisci 400 volantini. 390 finiscono nello stesso cestino.',
      'Ti vede la compagnia. Dici che è "un business".',
    ],
  },
  consegne: {
    at: 'bus',
    mission: { type: 'giro', hint: 'Quattro consegne in bici. Il kebab si raffredda.', count: 4, time: 30, icon: '🥡', bike: true },
    place: 'Piazzale Capolinea', name: 'Consegne in bici',
    effects: { euro: 45, voti: -3, batteria: -25 },
    lines: [
      'Quinto piano senza ascensore. Mancia: "bravo".',
      'Pedali sotto la pioggia con lo smanicato. Le braccia protestano.',
    ],
  },
  mamma: {
    at: 'casa',
    mission: { type: 'giro', hint: 'Vai al supermercato e porta a casa le sei casse d’acqua.', stops: ['market', 'casa'], time: 25, icon: '💧' },
    place: 'Casa', name: 'Dai una mano a mamma',
    effects: { mamma: 14, aura: -2, batteria: 5 },
    lines: [
      'Porti su l’acqua. Sei casse. Mamma quasi sorride.',
      'Stendi i panni. Preghi che nessuno passi sotto il balcone.',
    ],
  },
  carica: {
    at: 'casa',
    place: 'Casa', name: 'Carica il telefono',
    effects: { batteria: 100, mamma: 1 },
    lines: ['Attaccato alla presa, fermo come un lampione. Meditazione.'],
  },
  piazzale: {
    at: 'piazzale',
    mission: { type: 'memoria', hint: 'La stretta di mano della compagnia. Non sbagliare.' },
    place: 'Piazzale Capolinea', name: 'Stai con la compagnia',
    effects: { aura: 5, fra: 12, voti: -3, batteria: -12 },
    lines: [
      '"Bella fra." "Bella." Segue un’ora di silenzio di altissimo livello.',
      'Stretta di mano in undici passaggi. Al nono ti perdi.',
      'Discussione accesa: le Piranha vanno allacciate o no.',
    ],
  },
  tiktok: {
    at: 'piazzale',
    mission: { type: 'ritmo', hint: 'Sturdy davanti al distributore.' },
    place: 'Piazzale Capolinea', name: 'Gira un video sturdy',
    effects: { hype: 8, batteria: -22, allarme: 3 },
    needs: { batteria: 20 },
    lines: [
      'Balli davanti al distributore automatico. Il distributore non reagisce.',
      'Quattordici riprese. Pubblichi la prima.',
      'Commento più votato: "fra il piccione dietro balla meglio".',
    ],
  },
  traccia: {
    at: 'saletta',
    mission: { type: 'ritmo', hint: 'Stai sul beat. L’autotune fa il resto.' },
    place: 'La saletta', name: 'Registra una traccia',
    effects: { euro: -15, hype: 13, voti: -2, batteria: -15 },
    needs: { euro: 15 },
    lines: [
      'Il pezzo si chiama "Capolinea". Rima "bro" con "bro". Coraggioso.',
      'L’autotune fa il possibile. È un autotune, non un santo.',
      'Young Citofono ascolta dieci secondi e annuisce. Forse aveva il singhiozzo.',
    ],
  },
  raduno: {
    at: 'lago',
    mission: { type: 'giro', hint: 'Recupera quattro fra e portali al lago.', count: 4, then: 'lago', time: 40, icon: '🧢' },
    place: 'Lago di Peschiona', name: 'Raduno al lago',
    effects: { euro: -20, aura: 16, fra: 10, hype: 16, guai: 14, allarme: 18, mamma: -8, batteria: -35 },
    needs: { euro: 20, batteria: 35 },
    lines: [
      'Annunciato su TikTok. Vengono in tremila e un signore che cercava parcheggio.',
      'Due ore di treno, dieci minuti al lago, due ore di treno. Storico.',
    ],
  },
  recita: {
    at: 'piazzale',
    mission: { type: 'ritmo', hint: 'Diretta: fai il personaggio a tempo.' },
    place: 'Diretta TikTok', name: 'Recita il maranza per le views',
    effects: { euro: 35, hype: 11, fra: -6, allarme: 13, batteria: -20 },
    needs: { batteria: 20 },
    lines: [
      'Faccia cattiva, "wallah" ogni tre parole. Arrivano i regali virtuali. A casa parli normale.',
      'Il pubblico vuole il personaggio. Glielo dai, con tanto di cappuccio in agosto.',
    ],
    risk: { p: 0.2, effects: { mamma: -10, aura: -5 }, line: 'Il video arriva nel gruppo WhatsApp delle zie. "Ma è tuo figlio?"' },
  },
  bigia: {
    at: 'scuola',
    mission: { type: 'furtivo', hint: 'Esci da scuola e arriva alla Gran Ciambella. Il prof è in giro.', stops: ['ciambella'], guard: 'prof', time: 30, icon: '🛍️' },
    place: 'Gran Ciambella', name: 'Bigia scuola',
    effects: { fra: 10, aura: 4, voti: -8, guai: 3, batteria: -12 },
    lines: ['Cinque ore sulla panchina del centro commerciale. La scuola sembrava più corta.'],
    risk: { p: 0.3, effects: { mamma: -14 }, line: 'Il registro elettronico avvisa mamma alle 8:04. Tu eri ancora sul bus.' },
  },
  bus: {
    at: 'bus',
    mission: { type: 'furtivo', hint: 'Arriva al lago senza incrociare i controllori.', stops: ['lago'], guard: 'controllore', time: 30, icon: '🎫' },
    place: 'Il 91 barrato', name: 'Giro in centro senza biglietto',
    effects: { aura: 5, fra: 6, guai: 5, allarme: 3, batteria: -12 },
    lines: ['Scendete in centro in otto. Il centro finge di non vedervi, poi vi vede benissimo.'],
    risk: { p: 0.3, effects: { euro: -35, guai: 8, mamma: -6 }, line: 'Controllore. "Ho l’abbonamento sul telefono, è scarico." Multa.' },
  },
  brutto: {
    at: 'piazzale',
    mission: { type: 'mira', hint: 'Sguardo fisso. Solo scena: nessuno si tocca.' },
    place: 'Piazzale Capolinea', name: 'Fai brutto ("che guardi?")',
    effects: { aura: 11, fra: 4, guai: 9, allarme: 6, mamma: -3 },
    lines: ['"Che guardi?" "Niente." "Ah, ecco." Vittoria schiacciante, nessun contatto.'],
    risk: { p: 0.25, effects: { aura: -18, mamma: -10 }, line: 'Stava guardando l’orario del bus. È il collega di mamma.' },
  },
  tarocchi: {
    at: 'piazzale',
    mission: { type: 'giro', hint: 'Tre clienti ti aspettano. Il vigile pure.', count: 3, time: 35, icon: '👜', guard: 'vigile' },
    place: 'Piazzale Capolinea', name: 'Spaccia tarocchi per veri',
    effects: { euro: 55, aura: 3, guai: 12, batteria: -10 },
    lines: ['"Originale, fra, me lo manda mio cugino." Il cugino è una bancarella.'],
    risk: { p: 0.3, effects: { euro: -70, fra: -12, guai: 10 }, line: 'La cucitura cede davanti al cliente. Rimborso, e la voce gira.' },
  },
  piscina: {
    at: 'lido',
    mission: { type: 'furtivo', hint: 'Entra dal retro senza che il bagnino ti veda.', stops: ['lido'], guard: 'bagnino', time: 30, icon: '🏊' },
    place: 'Lido comunale', name: 'Scavalca in piscina',
    effects: { aura: 8, fra: 9, hype: 4, guai: 9, allarme: 5, batteria: -10 },
    lines: ['Entrata gratis, tuffo a bomba. Il bagnino ha visto cose peggiori.'],
    risk: { p: 0.25, effects: { mamma: -12, guai: 9 }, line: 'Resti appeso alla rete per il borsello. Chiamano casa.' },
  },
};

// Random events: each option has effects, a reply and optionally a required item.
export const EVENTS = [
  {
    id: 'tg', title: 'TeleAllarme è in piazzale',
    text: 'Un inviato col microfono chiede: "Ci dici qualcosa di minaccioso?"',
    options: [
      { label: 'Fai la faccia cattiva', effects: { hype: 10, allarme: 20, mamma: -8 }, reply: 'Titolo della sera: "CITTÀ IN OSTAGGIO". Stavi mangiando un ghiacciolo.' },
      { label: 'Parla normale', effects: { allarme: -10, mamma: 8 }, reply: 'Spieghi che aspetti il bus. L’intervista non va in onda.' },
      { label: 'Chiedi che il bus passi la sera', effects: { allarme: -6, aura: 6 }, reply: 'L’inviato è disorientato: una richiesta concreta non era prevista.' },
    ],
  },
  {
    id: 'zio', title: 'Il politico in felpa',
    text: 'Un assessore in felpa nuova vuole un selfie "coi ragazzi".',
    options: [
      { label: 'Selfie', effects: { hype: 4, aura: -10 }, reply: 'Finisci sul suo volantino: "Io i giovani li capisco".' },
      { label: 'No, grazie', effects: { aura: 8 }, reply: 'Se ne va dicendo "scialla". Malissimo.' },
    ],
  },
  {
    id: 'tarocco', title: 'Il dubbio',
    text: 'Un maranzino fissa il tuo borsello: "Fra, ma c’è scritto Luigi."',
    requires: 'borselloFake',
    options: [
      { label: '"È l’edizione italiana"', effects: { aura: 5 }, reply: 'Ci crede. Ne ordina uno uguale.' },
      { label: 'Ammetti', effects: { aura: -6, mamma: 4 }, reply: '"Venticinque euro." Rispetto per il prezzo, meno per il resto.' },
    ],
  },
  {
    id: 'nonna', title: 'La signora del terzo piano',
    text: 'Ha la spesa pesante e ti guarda come un titolo di TeleAllarme.',
    options: [
      { label: 'Porta su le borse', effects: { mamma: 10, allarme: -8, euro: 5 }, reply: 'Cinque euro e una caramella del 2009. La voce gira: sei "quello educato".' },
      { label: 'Fingi una chiamata', effects: { mamma: -5 }, reply: 'Il telefono squilla davvero mentre lo tieni all’orecchio. Era mamma.' },
    ],
  },
  {
    id: 'verifica', title: 'Verifica a sorpresa',
    text: 'Domani? No: adesso.',
    options: [
      { label: 'Ti affidi alla memoria', effects: { voti: -8 }, reply: 'La memoria contiene solo testi di Lil Tangenziale.' },
      { label: 'Chiedi aiuto a Sofi, la secchiona', effects: { voti: 8, aura: -3 }, reply: 'In cambio vuole che balli sturdy alla sua festa. Affare fatto.' },
    ],
  },
  {
    id: 'brand', title: 'Proposta di collaborazione',
    text: '"Ciao! Ti mandiamo una felpa se paghi 30 € di spedizione."',
    options: [
      { label: 'Accetta (30 €)', effects: { euro: -30, hype: 3 }, reply: 'Arriva un calzino. Uno.' },
      { label: 'Blocca', effects: { voti: 2 }, reply: 'Primo utilizzo documentato del pensiero critico.' },
    ],
  },
  {
    id: 'ragazzini', title: 'I maranzini ti imitano',
    text: 'Tre ragazzini copiano la tua camminata. Ti chiamano "capo".',
    options: [
      { label: 'Manda tutti a fare i compiti', effects: { mamma: 6, allarme: -5, aura: 3 }, reply: '"Wallah capo, subito." Il potere è strano.' },
      { label: 'Insegna la camminata', effects: { aura: 7, allarme: 6 }, reply: 'Ora il quartiere ha quattro persone che camminano così. Troppe.' },
    ],
  },
  {
    id: 'agenzia', title: 'L’agenzia',
    text: '"Ci piaci. Però più aggressivo: la gente paga per avere paura."',
    options: [
      { label: 'Firma (100 €)', effects: { euro: 100, hype: 12, allarme: 18, fra: -10, mamma: -6 }, reply: 'Ti scrivono anche le minacce. Con due errori, "per realismo".' },
      { label: '"Faccio a modo mio"', effects: { aura: 10, fra: 6 }, reply: 'Niente soldi. La faccia resta tua.' },
    ],
  },
  {
    id: 'saluto', title: 'Uno nuovo in piazzale',
    text: 'Arriva da un altro quartiere. Felpa nera, TN, catenina: lettura estetica superata.',
    options: [
      { label: 'Stretta di mano completa', effects: { fra: 10, aura: 3 }, reply: 'Cinque minuti dopo è come se vi conosceste dalle elementari.' },
      { label: '"E tu chi sei?"', effects: { aura: 7, fra: -6, guai: 4 }, reply: 'Se ne va. Era il cugino di Kevin.' },
    ],
  },
  {
    id: 'baba', title: 'Discorso serio a tavola',
    text: '"Perché ti vesti così? La gente ti guarda e pensa male." "Pensa male comunque."',
    options: [
      { label: 'Fai vedere cosa stai costruendo', effects: { mamma: 10, voti: 3 }, reply: 'Mostri i montaggi. Silenzio. "E la scuola?" È quasi un sì.' },
      { label: 'Alzati da tavola', effects: { mamma: -14, aura: 4, fra: 4 }, reply: 'Uscita scenica. Senza cena. Torni per la cena.' },
    ],
  },
  {
    id: 'colletta', title: 'Il fra è nei guai',
    text: 'Kevin ha una multa e non lo può dire a casa. "Fra, siamo fratelli o no?"',
    options: [
      { label: 'Metti 30 €', effects: { euro: -30, fra: 18, aura: 6 }, reply: 'Kevin giura che ti ridà tutto. Wallah. Vedremo.' },
      { label: 'Digli di parlarne a casa', effects: { fra: -10, mamma: 8, guai: -5 }, reply: '"Sei cambiato." Sono passati quattro minuti.' },
    ],
  },
  {
    id: 'coprire', title: 'Chi è stato?',
    text: 'Il vetro della pensilina è crepato. Sai che è stato Kevin, col pallone.',
    options: [
      { label: '"Non ho visto niente"', effects: { fra: 14, guai: 12, allarme: 4 }, reply: 'Regola uno: non si fanno nomi. Regola due: intanto sospettano di tutti.' },
      { label: 'Convinci Kevin a dirlo', effects: { fra: -4, guai: -12, aura: 5, mamma: 6 }, reply: 'Kevin confessa. Il barista gli fa pagare il vetro a rate e gli offre un tè.' },
    ],
  },
  {
    id: 'compleanno', title: 'Mamma o i fra',
    text: 'È il compleanno di mamma. La compagnia passa a prenderti tra dieci minuti.',
    options: [
      { label: 'Resti a casa', effects: { mamma: 20, fra: -6 }, reply: 'La mamma è sacra: nessuno nella compagnia osa obiettare.' },
      { label: 'Esci "solo mezz’ora"', effects: { mamma: -20, fra: 8, aura: 3 }, reply: 'Torni all’una con una rosa presa al distributore. Non basta.' },
    ],
  },
  {
    id: 'controllo', title: 'Controllo in piazzale',
    text: 'Una pattuglia chiede i documenti a tutta la panchina.',
    options: [
      { label: 'Documenti e calma', effects: { guai: -8, aura: -3 }, reply: 'Venti minuti. Vanno via. Tu fingi di averli mandati via tu.' },
      { label: 'Fai il duro', effects: { aura: 9, fra: 6, guai: 18, mamma: -8 }, reply: 'Applausi della panchina. Poi mamma riceve una telefonata.' },
      { label: 'Riprendi e posta', effects: { hype: 8, guai: 8, allarme: 10 }, reply: 'Il video fa il giro. TeleAllarme lo manda senza audio e con musica tesa.' },
    ],
  },
  {
    id: 'supercar', title: 'La macchina parcheggiata',
    text: 'In piazzale c’è una supercar di chissà chi. La compagnia ti guarda.',
    options: [
      { label: 'Foto appoggiato: "nuovo acquisto"', effects: { hype: 9, aura: 4 }, reply: 'Trecento cuori. Il proprietario mette il trecentunesimo e un commento.' },
      { label: 'Foto con la bici delle consegne', effects: { aura: 7, mamma: 3 }, reply: '"Questa me la sono pagata." Stranamente, rispetto vero.' },
    ],
  },
  {
    id: 'cassa', title: 'Il 91 barrato',
    text: 'Autobus pieno. La tua cassa è carica.',
    requires: 'cassa',
    options: [
      { label: 'Volume massimo', effects: { hype: 5, allarme: 10, aura: -4 }, reply: 'Quaranta persone ti odiano all’unisono. Una batte il piede.' },
      { label: 'Metti le cuffie', effects: { allarme: -4, mamma: 3 }, reply: 'Khalas. Il quartiere respira.' },
    ],
  },
];
