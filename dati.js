// Salvataggio dei dati (solo sul telefono, in localStorage) e regole del gioco.

const CHIAVE = 'animaletto.v1';

// Punti necessari per ogni stadio di crescita
const SOGLIE = [
  ['uovo', 0],
  ['cucciolo', 30],
  ['giovane', 250],
  ['adulto', 700]
];

const ACCESSORI = [
  { id: 'fiocco', nome: 'Fiocco', punti: 60 },
  { id: 'sciarpa', nome: 'Sciarpa', punti: 160 },
  { id: 'cappellino', nome: 'Cappellino da festa', punti: 320 },
  { id: 'fiori', nome: 'Corona di fiori', punti: 500 },
  { id: 'occhiali', nome: 'Occhialini', punti: 800 },
  { id: 'corona', nome: "Corona d'oro", punti: 1200 }
];

const PUNTI_SPUNTA = 10;
const PUNTI_GIORNATA_PERFETTA = 20;

function chiaveGiorno(d = new Date()) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const g = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${g}`;
}

function giornoPrima(chiave, n = 1) {
  const [a, m, g] = chiave.split('-').map(Number);
  return chiaveGiorno(new Date(a, m - 1, g - n));
}

const Dati = {
  s: null,

  vuoto() {
    return {
      specie: null, nome: '', abitudini: [], fatti: {},
      punti: 0, accessorio: null, stadioVisto: 'uovo', record: 0, nato: null
    };
  },

  carica() {
    try { this.s = JSON.parse(localStorage.getItem(CHIAVE)); } catch (e) { this.s = null; }
    if (!this.s || typeof this.s !== 'object') this.s = this.vuoto();
    this.s = Object.assign(this.vuoto(), this.s);
    return this.s;
  },

  salva() {
    localStorage.setItem(CHIAVE, JSON.stringify(this.s));
  },

  azzera() {
    localStorage.removeItem(CHIAVE);
    this.s = this.vuoto();
  },

  fattiDi(g) {
    return this.s.fatti[g] || [];
  },

  eFatta(id, g = chiaveGiorno()) {
    return this.fattiDi(g).includes(id);
  },

  completa(g) {
    const ab = this.s.abitudini;
    return ab.length > 0 && ab.every(a => this.fattiDi(g).includes(a.id));
  },

  // Quanto è stata completata una giornata, da 0 a 1
  rapporto(g = chiaveGiorno()) {
    const tot = this.s.abitudini.length;
    if (!tot) return 0;
    return Math.min(1, this.fattiDi(g).length / tot);
  },

  // Spunta o toglie la spunta a un'abitudine di oggi
  segna(id) {
    const g = chiaveGiorno();
    const prima = this.completa(g);
    const lista = this.fattiDi(g).slice();
    const i = lista.indexOf(id);
    const aggiunta = i < 0;
    if (aggiunta) { lista.push(id); this.s.punti += PUNTI_SPUNTA; }
    else { lista.splice(i, 1); this.s.punti -= PUNTI_SPUNTA; }
    if (lista.length) this.s.fatti[g] = lista; else delete this.s.fatti[g];
    const dopo = this.completa(g);
    if (!prima && dopo) this.s.punti += PUNTI_GIORNATA_PERFETTA;
    if (prima && !dopo) this.s.punti -= PUNTI_GIORNATA_PERFETTA;
    this.s.punti = Math.max(0, this.s.punti);
    this.serie(); // aggiorna il record
    this.salva();
    return { aggiunta, perfetta: !prima && dopo };
  },

  // Giorni di fila con almeno un'abitudine fatta
  serie() {
    let g = chiaveGiorno();
    if (!this.fattiDi(g).length) g = giornoPrima(g);
    let n = 0;
    while (this.fattiDi(g).length) { n++; g = giornoPrima(g); }
    if (n > this.s.record) { this.s.record = n; this.salva(); }
    return n;
  },

  // Giorni saltati di fila prima di oggi (dalla nascita in poi)
  giorniSaltati() {
    if (!this.s.nato) return 0;
    let g = giornoPrima(chiaveGiorno());
    let n = 0;
    while (g >= this.s.nato && !this.fattiDi(g).length && n < 60) { n++; g = giornoPrima(g); }
    return n;
  },

  umore() {
    if (!this.s.abitudini.length) return 'normale';
    const r = this.rapporto();
    if (r >= 1) return 'raggiante';
    const saltati = this.giorniSaltati();
    if (r === 0 && saltati >= 2) return 'triste';
    if (r > 0) return 'felice';
    return saltati >= 1 ? 'normale' : 'felice';
  },

  // Umore come numero da 10 a 100, per la barra
  valoreUmore() {
    if (!this.s.abitudini.length) return 50;
    const v = 45 + this.rapporto() * 55 - this.giorniSaltati() * 15;
    return Math.max(10, Math.min(100, Math.round(v)));
  },

  stadioDaPunti() {
    let st = 'uovo';
    for (const [nome, soglia] of SOGLIE) if (this.s.punti >= soglia) st = nome;
    return st;
  },

  // L'animaletto non torna mai indietro di stadio
  stadio() {
    const ordine = SOGLIE.map(x => x[0]);
    const a = this.stadioDaPunti();
    const b = this.s.stadioVisto || 'uovo';
    return ordine.indexOf(a) >= ordine.indexOf(b) ? a : b;
  },

  // Punti verso il prossimo stadio: {da, a, fatto} oppure null se è adulto
  crescita() {
    const ordine = SOGLIE.map(x => x[0]);
    const i = ordine.indexOf(this.stadio());
    if (i >= SOGLIE.length - 1) return null;
    const da = SOGLIE[i][1], a = SOGLIE[i + 1][1];
    return { da, a, fatto: Math.max(0, Math.min(1, (this.s.punti - da) / (a - da))), prossimo: ordine[i + 1] };
  },

  accessorioSbloccato(id) {
    const acc = ACCESSORI.find(x => x.id === id);
    return !!acc && this.s.punti >= acc.punti;
  }
};
