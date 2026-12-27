# Maranza Simulator: bibbia di riferimento, versione 4

Rispetto alla v3: obiettivi e durata minima per capitolo (§7.10), aura che conta e bancarella dal primo capitolo (§7.11), saltare un minigioco rende poco.

Gioco satirico a mondo aperto pensato per il telefono, con **vista isometrica** fatta di sprite 2D. Niente motore 3D: movimento e regole restano su un piano. La vista dall'alto piatta resta disponibile con `?2d`. Campagna a capitoli.

Legenda: **[F]** = presente nelle fonti sul fenomeno (§11). **[I]** = invenzione o scelta nostra. I riferimenti di gioco (§9) danno il design, non nomi, personaggi, testi o grafica.

## 1. La parola

- [F] Origine incerta.
- [F] Attestata dalla fine degli anni Ottanta: due canzoni di Jovanotti del 1988, poi la stampa dal 1989. Vicina a *tamarro*, *coatto*, *truzzo*.
- [F] Rilanciata da Twitch e TikTok e dalla stampa intorno al 2022.
- [F] Caricata di significato razziale e politico; usata come insulto e anche rivendicata.
- [I] Nel gioco questa storia si sente nelle voci (lo zio che la usava da ragazzo, il TG che la scopre adesso), senza spiegoni.

## 2. Il punto di vista

- Il maranza, ragazzo o ragazza, è protagonista, con ambizioni, famiglia, amici, una storia d'amore e un umorismo suo. [I]
- Si ride delle situazioni e del sistema intorno a lui (TG, marche, algoritmo, adulti che parlano senza ascoltare), mai di lui come persona. [I]
- [F] La condizione condivisa è economica e di quartiere, non etnica. Il gruppo è misto: italiani e seconde generazioni, di famiglie di origini diverse.
- [I] C'è anche chi ha solo la posa: un ragazzo di provincia non povero che vive la piazza come un videogioco.
- [F] Maranza è anche un personaggio recitato per le views: esagerare paga, e il conto arriva nella vita vera.

## 3. Estetica

- [F] Tuta, felpa scura, smanicato, borsello a tracolla, cappellino, catenina, scarpe vistose.
- [F] Tagli simili, un modo preciso di occupare lo spazio, saluto elaborato.
- [I] Quartiere isometrico con palazzi, auto e lampioni dei pacchetti Kenney (CC0); accenti lime e magenta nell'interfaccia. Il giorno passa dalla luce piatta alla notte. Si usano solo asset CC0.
- [I] Personaggi piccoli ma riconoscibili dalla sagoma: cappuccio, borsello, colore delle scarpe.
- [I] Il telefono è il menu: mappa, chat dei fra, chat con il partner, TeleAllarme. Batteria quasi sempre scarica.

## 4. Oggetti chiave (marche inventate)

[F] I tipi di oggetto. [I] Nomi ed effetti.

| Oggetto | Nome nel gioco | Effetto |
|---|---|---|
| Scarpe | Piranha Air | Aura alta; si corre meglio |
| Tuta | Kaimano | Aura |
| Borsello | Louis Vittorio | Aura; più spazio per la merce tarocca |
| Smanicato | Monte Gelato | Aura, anche in agosto |
| Catenina | oro quasi | piccola Aura |
| Telefono | batteria al 12% | serve per chat e missioni |
| Monopattino / bici | | si gira più in fretta (§7.5) |
| Cassa bluetooth | volume unico | Aura, ma sale l'Allarme |

Ogni capo esiste originale o tarocco. Il tarocco costa poco e rende quasi uguale, finché qualcuno non controlla le cuciture: allora crolla l'Aura.

## 5. Slang

| Termine | Significato | Fonte |
|---|---|---|
| fra, bro | saluto e intercalare | [F] |
| wallah | "giuro" | [F] |
| khalas, yalla | basta; andiamo | [F] |
| sacoche | borsello | [F] |
| sturdy | ballo dal rap statunitense | [F] |
| maranzino | il più piccolo del gruppo | [F] |
| capo maranza | quello che spicca | [F] |
| raga, scialla, bella | ragazzi, tranquillo, ciao | [I] |
| flexare, drip, cringe | ostentare, stile, imbarazzante | [I] |

Regola: una o due parole di slang per frase. Le parole arabe sono lessico di gruppo, mai storpiate o derise.

## 6. Personaggi

Nomi di lavoro: Miri, Dema, Tito (i fra), Gianmaria (la posa). Da confermare. Cast giovane tra **16 e 21 anni**. [I]

- **Protagonista:** ragazzo o ragazza, scelto all'inizio insieme all'età (16–21), senza origine né cognome. Stesse missioni, stessi mezzi, stesse statistiche. [I]
- **La tipa** si chiama **Fede** (il tipo per ora non ha nome). [I]
- **La tipa o il tipo:** si sceglie all'inizio, indipendentemente dal genere del protagonista. Sotto, «il partner». [I]
- **Il partner:** coetaneo del protagonista. Ha obiettivi suoi (studio, lavoro, un progetto), può dire di no, può lasciare. Non è un premio né un oggetto da collezionare.
- **Doppio metro:** [F] le ragazze nelle crew sono giudicate più duramente. [I] Con la protagonista, lo stesso gesto può costare più commenti e più attrito a casa; con la ragazza dei fra succede davanti a lui. Il gioco lo mostra, permette di rispondere e non premia chi giudica.
- **I fra:** tre o quattro, origini miste, ognuno sblocca qualcosa (un contatto, un beat, un passaggio). Almeno **una ragazza forte**, stratega del gruppo, che non è il partner e c'è chiunque sia il protagonista.
- **Quello della posa:** il ragazzo di provincia col portafoglio dei genitori. Compra tutto originale, non capisce niente.
- **La famiglia:** madre, padre, sorella piccola. Attrito sul vestire e sul "lavoro serio", affetto che resta. [F] per il tema, [I] per i personaggi.
- **Rivali:** la crew di un altro quartiere. Stessa vita, altro colore di cappuccio. Nessuno stereotipo.
- **Adulti, caricature del sistema:** il conduttore di TeleAllarme, il politico con la legge "anti-qualcosa" già pronta, l'agente dell'agenzia, il preside, il vigile a fine turno.

## 7. Gameplay 2D

Tutto questo capitolo è [I].

### 7.1 Regole del tocco

- Un dito: si tocca la mappa per camminare, si tocca un luogo per entrare.
- Pulsanti grandi in basso, niente joystick virtuale obbligatorio, niente due dita insieme.
- Missione a tempo: meno di un minuto. Minigioco: meno di trenta secondi.
- Ogni minigioco si può saltare, con risultato **scarso**: si passa comunque, si guadagna meno e si rischia di più. Saltare non blocca mai la storia.
- Si salva dopo ogni fascia oraria.
- **Mappa d'insieme** (vale per questa versione e le successive): sul telefono la visuale mostra poco, quindi accanto a statistiche e volume c'è un pulsante che apre a tendina tutto il quartiere, con dove sei, zone aperte e chiuse, missione del capitolo, obiettivo e inseguitori. Toccando un luogo ci si va.

### 7.2 Ciclo di gioco

Fascia oraria → si sceglie dove andare → missione, lezione o lavoro → **soldi, oggetti, abilità** → **Aura, Rispetto, gruppi** → nuove zone e nuovi fra → missione del capitolo.

A fine fascia può partire un evento a scelta multipla (§7.8).

### 7.3 Orario

| Fascia | 16–18 anni (ITIS diurno) | 19–21 anni (corso serale) | Saltare o sforare |
|---|---|---|---|
| Mattina | lezioni | libera: lavoro o città | assenza: Famiglia giù, Guai su |
| Pomeriggio | città, lavori, fra | città, lavori, fra | niente |
| Sera | fra, tipa o tipo, saletta | **lezioni**, oppure fra e partner | lezione saltata: voti giù |
| Coprifuoco | a casa | a casa, più tardi | Guai su, Famiglia giù; la notte fuori si paga il giorno dopo con metà batteria |

Quattro fasce al giorno prendono il posto delle tre mosse. A 19–21 il prezzo è la sera: o la lezione o le persone.

### 7.4 Lezioni

Minigiochi brevi, **3 livelli** per materia, premio permanente a ogni livello. Finita la materia, la lezione diventa facoltativa.

| Materia | Minigioco | Premio |
|---|---|---|
| Italiano | scegliere la frase giusta | scuse che funzionano: si tolgono Guai parlando con prof e adulti |
| Informatica | abbinare foto e dettagli | tarocchi migliori, meno resi; si riconosce la merce scadente |
| Educazione fisica | tempismo | più spinta nella zuffa, scatto nella fuga |
| Musica | ritmo | rap battle e sturdy più facili |

### 7.5 Mappa a zone e veicoli

| Cap. | Zona | Cosa si impara | Si sblocca con |
|---|---|---|---|
| 1 | Casa e Piazzale Capolinea | camminare, fra, primi soldi | inizio |
| 2 | ITIS Bollette e la saletta | orario, lezioni, rap | Rispetto dei fra |
| 3 | Gran Ciambella | negozio, tarocco, partner al centro | primi soldi |
| 4 | Fermata 91 e Quartiere Sette | gare, inseguimenti, zuffe | monopattino |
| 5 | Lago di Peschiona e Lido | raduno virale | crew al completo |
| 6 | TeleAllarme e centro | resa dei conti col racconto del TG | storie dei capitoli chiuse |

[F] Periferie, centro commerciale, lago e riviera sono luoghi del fenomeno.

| Mezzo | Pregio | Difetto |
|---|---|---|
| A piedi | passa dappertutto, ci si nasconde | lento |
| Bici | silenziosa, niente batteria | va legata |
| Monopattino | veloce, Aura | batteria; in due è vietato |
| Bus 91 | **viaggio rapido** tra le fermate sbloccate | consuma tempo se perso; controllori |

Niente motorino.

### 7.6 Guai e Allarme TG

Sono due cose diverse.

- **Guai** = quello che hai fatto davvero. Si vede in **stelle da 1 a 5** e decide chi ti insegue.
- **Allarme TG** = quanto TeleAllarme gonfia la storia. Sopra metà barra i Guai salgono più in fretta e ci sono più controlli in strada.

| Stelle | Chi ti insegue |
|---|---|
| 1 | controllori |
| 2 | vigili |
| 3 | il papà di un amico, in ciabatte |
| 4 | il preside e il comitato di quartiere |
| 5 | la troupe di TeleAllarme, col politico al seguito |

Si scende seminando, rompendo la linea di vista, cambiando felpa, tornando a casa, scusandosi (Italiano). Se ti prendono: multa, ramanzina, e se è ora di lezione ti riportano in classe. Nessuno si fa male.

**TG contro realtà:** dopo ogni episodio, due riquadri affiancati, "Cosa è successo" e "Cosa dice TeleAllarme".

### 7.7 Lavori

| Lavoro | Come si gioca | Paga | Costo |
|---|---|---|---|
| Consegne, volantini, scarico al supermercato, ripetizioni | percorso a tempo o minigioco | bassa, sicura | tempo; Famiglia e Rispetto salgono |
| Spaccio di tarocco | ingrosso, cliente, trattativa, occhio al vigile | alta | Guai; resi e Rispetto giù se la merce è scadente |
| Fare brutto a pagamento | un cliente paga una **scena**: sguardo, posa, coro | media | Guai, Allarme TG, Rispetto giù |

Spaccio vuol dire solo abbigliamento e accessori di marche inventate.

Fare brutto a pagamento ha limiti fissi: il video di un rapper, un'agenzia che vuole facce cattive, liberare la panchina occupata da una crew rivale. **Mai** contro passanti, adulti, il partner o singoli che non ci stanno. Se il cliente chiede questo, il gioco offre solo il rifiuto, che dà Rispetto.

### 7.8 Sfide al posto del combattimento

Ballo sturdy, rap battle, gare di monopattino, trattativa, fuga.

**Zuffa** a fumetto, tra crew che ci stanno: spinte, polverone, cappellini in aria, finisce quando una molla. Niente armi, sangue, feriti o colpi a terra; niente ragazzi contro ragazze. Si può sempre evitare parlando, ballando o andandosene.

**Eventi a scelta:** ritmo da BitLife (un bivio breve ogni tanto, 2 o 3 risposte, conseguenze che tornano più avanti), ma sulla mappa e con un pannello, non un gioco di solo testo.

### 7.9 Missioni

Preparazione → azione → fuga → risoluzione, alternando guida, dialogo e minigioco. Secondarie brevi. Esempi: **Il raduno**, **L'agenzia** (il personaggio recitato resta addosso), **L'anniversario**.

### 7.10 Obiettivi di capitolo

La missione finale si apre quando sono soddisfatti tutti gli obiettivi e sono passati i giorni minimi. Gli obiettivi si leggono toccando l'orologio o 📊.

| Cap. | Obiettivi | Giorni minimi |
|---|---|---|
| 1 | I fra 45, Aura 25 | 2 |
| 2 | Rispetto 25, 2 livelli di materia, Compagni 45 | 3 |
| 3 | 100 €, Aura 40, Adulti del quartiere 50 | 3 |
| 4 | Monopattino, Quartiere Sette 40, Aura 45 | 3 |
| 5 | I fra 60, Hype 30, Aura 50 | 3 |
| 6 | Rispetto 55, Adulti del quartiere 55, Aura 50 | 2 |

Chi resta single salta gli obiettivi dell'anniversario, non i giorni. Un finale personale (musica, diploma, lavoro, amore) si ottiene a 70 o più; "Il gruppo" resta se non ne hai costruito nessuno.

### 7.11 Aura

- Serve negli obiettivi di capitolo, nelle sfide a ballare e nel "fare brutto" a pagamento.
- La gente per strada reagisce: saluti se è alta, "Chi è?" se è bassa.
- Quello che si indossa fa da pavimento: l'aura non scende sotto il valore dei capi comprati.
- La **bancarella del tarocco** al Piazzale è aperta dal capitolo 1 (tarocchi, cappellino, catenina, bici); il resto alla Gran Ciambella.

### 7.12 Fra e partner in strada

- Miri, Dema, Tito e il partner stanno sulla mappa; toccandoli dicono una battuta.
- Ogni tanto uno chiede di raggiungerlo (❗): aspetta 3 fasce. Andare usa una fascia e rende; avvisare che non si va costa la metà; sparire costa tutto.

### 7.13 Scelte che tornano

Alcune risposte agli eventi producono un seguito dopo 2–5 giorni (la multa di Dema, il vetro, la signora del terzo piano, il video dell'agenzia, il fischio del barista, gli appunti, la posizione attiva).

### 7.14 Schermo

In 📊 si vedono gli obiettivi e quattro barre (Aura, Rispetto, Famiglia, Guai); il resto sta sotto "Tutto il resto".

## 8. Statistiche e meccaniche

| Statistica | Sale con | Scende con | Cosa cambia nel gioco |
|---|---|---|---|
| **I fra** | tempo al piazzale, favori, missioni di gruppo | assenze, bidoni | chi ti accompagna, ti copre, fa da palo; serve per i capitoli 1 e 5 |
| **Rispetto** (personale) | parola mantenuta, rifiutare i lavori sporchi, riconoscere i limiti | bugie, zuffe cercate, tarocco venduto male | sblocca capitoli e scelte di dialogo; lento, non si compra |
| **Famiglia** (mamma compresa) | casa, lavoretti legali, voti | assenze, coprifuoco, multe | paghetta, orario del coprifuoco, wifi |
| **Guai** | infrazioni viste da qualcuno | tempo, fuga, scuse | stelle e inseguitori |
| **Allarme TG** | cose rumorose, video, telecamere | silenzio, replica in TV | moltiplica i Guai, titoli, controlli in strada |
| **Aura** | vestiti, sturdy, figure riuscite | figuracce, tarocco scoperto, tempo | accoglienza per strada, aiuto nelle sfide |
| **Tipa / tipo** | tempo, ascolto, sincerità | bidoni, scenate, zuffe | missioni di coppia; a zero finisce la storia, non la partita |
| **Soldi** | lavori | negozio, multe | oggetti e merce |

### Gruppi

Come i gruppi di Bully, ciascuno ha il suo Rispetto, separato da quello personale.

| Gruppo | Amico | Ostile |
|---|---|---|
| I fra (è la barra "I fra") | aiuto in missione | ti lasciano indietro |
| Compagni di scuola | appunti, copertura col prof | spifferano |
| Quartiere Sette | sfide amichevoli, scorciatoie | ti sfidano appena entri |
| Adulti del quartiere (barista, vicini, commercianti) | avvisano quando arriva il vigile | chiamano subito |

**Finali:** diploma, musica, lavoro, la crew, l'amore. Nessun vincitore morale.

## 9. Riferimenti

### Design

| Fonte | Cosa prendere | Letta |
|---|---|---|
| [Bully, Wikipedia](https://en.wikipedia.org/wiki/Bully_(video_game)) | capitoli, rispetto per gruppo, lezioni con premio permanente, saltarle è infrazione, indicatore di guai, bus come viaggio rapido | sezione Gameplay |
| [Bully, MobyGames](https://www.mobygames.com/game/25437/bully/) | scheda e crediti | **no** (HTTP 403) |
| [Bully, RockstarSpy](https://rockstarspy.com/other-rockstar/bully-game/) | orario con lezioni e coprifuoco, fazioni con una storia ciascuna, storia tenuta piccola | estratti |
| [Recensione IGN](https://www.ign.com/articles/2008/02/29/bully-scholarship-edition-review-2) | pregi e difetti del ciclo scolastico | **no** (HTTP 403) |
| [Articolo su JSSE](https://www.jsse.org/index.php/jsse/article/download/446/443/25431) | non noto | **no** (HTTP 403) |
| BitLife | ritmo degli eventi e finali diversi | nessun link: conoscenza generale |

### Codice 2D (letti README e licenza, non il codice)

| Repo | Licenza | Cosa prendere |
|---|---|---|
| [artinbahmani/open-city](https://github.com/artinbahmani/open-city) | **nessuna** | solo idee (telecamera che anticipa, stelle che calano, missioni da segnali): **non copiare codice** |
| [londhepratik2008-maker/city-life](https://github.com/londhepratik2008-maker/city-life) | MIT | routine dei pedoni, traffico con semafori, escalation; controllare a parte le licenze delle immagini |
| [thevot/grand-ietf-auto](https://github.com/thevot/grand-ietf-auto) | MIT | tono satirico, zone a tema, percorso guidato, cabine per le missioni. I suoi edifici in prospettiva **non** vanno presi |
| [StunxFS/stuge](https://github.com/StunxFS/stuge) | MIT | organizzazione di un motore dall'alto; è in C e il suo autore lo dichiara non pronto |
| [alexbieber/GTA-mini](https://github.com/alexbieber/GTA-mini) | MIT | **da escludere:** le scene controllate sono 3D e il progetto ora è uno sparatutto |

Esclusi fin dall'inizio: cleb/open-theft-auto, sunset-city e le riscritture che richiedono i file dei GTA originali.

Il gioco attuale è in JavaScript senza dipendenze: i repo servono per l'architettura. Se si copia codice MIT, va mantenuta la nota di licenza.

## 10. Tono

- Voce narrante da verbale: prende molto sul serio cose minuscole.
- Ogni spacconata ha un contrappeso: la famiglia, il partner, il bus, la batteria, i compiti.
- TeleAllarme è un personaggio: più ti fai notare, più diventi "emergenza".
- [I] Musica: artisti inventati (Young Citofono, Lil Tangenziale), trap da cantina.

## 11. Fonti

| Fonte | Quanto letta |
|---|---|
| Il Post, "maranza" parola (28/10/2026) | intera |
| Accademia della Crusca, *Maranza: un vecchio giovanilismo* | circa metà, più ricerca mirata su date e usi |
| Snaporaz, *Capitalizzare lo stigma* (22/10/2026) | solo incipit (paywall) |
| F. Pilati, *Maranza. Il capitalismo dello stigma*, accesso aperto | introduzione, capitolo 1, pochi passi del capitolo 2 |
| Facta, Rolling Stone, CdT, Il Giorno, Internazionale, Il Fatto Quotidiano | ricerca online; link in `BIBBIA.md`, §11 |

Non verificato e quindi trattato come [I]: che il panico mediatico sia sproporzionato rispetto a dati numerici (le fonti parlano di panico morale, qui non abbiamo statistiche); la figura del provinciale benestante.

La ricerca su fatti di cronaca recenti è solo contesto: **non entra nel gioco**.

## 12. Linee rosse

- Niente armi, scippi, pestaggi o molestie. La zuffa del §7.8 e il lavoro a pagamento del §7.7 hanno i loro limiti e non li supera.
- Niente origine, religione, colore della pelle o cognome del protagonista, nelle regole e nelle battute.
- Nessuna equivalenza maranza = straniero.
- Niente persone o marche reali. Le fonti citate qui non diventano personaggi.
- Niente fatti di cronaca recenti, né riprodotti né parodiati.
- Il bersaglio della satira è il sistema, non i ragazzi e non "gli immigrati".
- La storia d'amore resta casta, tra coetanei.
- "Spaccio" vuol dire solo tarocco.
- "Fare brutto a pagamento" è una scena: mai contro passanti o chi non ci sta.
- Niente motore 3D: solo sprite e canvas 2D.
- Grafica di terzi solo CC0, con la licenza accanto ai file.

## 13. Domande aperte

1. **Durata:** quanti giorni per capitolo? Proposta: 3 (12 fasce), circa 10 minuti.
2. **Coprifuoco:** si gioca anche di notte, con più rischio, o si chiude la giornata? Proposta: si gioca, una sola attività.
3. **Lezioni:** quattro materie bastano, o ne vuoi anche una tecnica da ITIS (elettrotecnica: batteria che dura di più)?
4. **Gruppi:** i quattro proposti vanno bene? Serve un gruppo per la scena musicale della saletta?
5. **Fare brutto a pagamento:** chi sono i clienti che vuoi vedere, oltre a rapper, agenzia e panchina?
6. **Bici:** se non la leghi sparisce davvero, o è solo una battuta?
7. **Nomi** di crew, rivali e adulti: restano quelli di lavoro?
8. **Codice:** si continua sul motore attuale (consiglio) o si riparte da uno dei repo MIT?
9. **Licenza** del nostro repo pubblico: oggi non c'è. Quale?
