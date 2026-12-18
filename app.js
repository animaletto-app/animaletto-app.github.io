// Schermate dell'app e reazioni dell'animaletto.

const $ = (s) => document.querySelector(s);
const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ICONE = ['💧', '📚', '🏃', '🧘', '🥗', '😴', '🦷', '🎸', '✍️', '🚶', '🍎', '📵', '🧹', '💊', '🌞', '🎨'];
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

const FRASI = {
  raggiante: ['Giornata perfetta! Sono al settimo cielo ✨', 'Mi sento fortissimo oggi!', 'Abbiamo fatto tutto. Che squadra!'],
  felice: ['Bravo, continua così!', 'Mi piace quando facciamo le cose insieme.', 'Ancora un pochino e oggi è perfetto!'],
  normale: ['Che facciamo oggi?', 'Ti aspetto qui 💛', 'Una piccola cosa alla volta.'],
  triste: ['Mi sei mancato...', 'Riproviamo oggi? Basta una cosa sola.', 'Un po\' di compagnia mi farebbe bene.'],
  dorme: ['Zzz... (toccami per svegliarmi)', 'Sogna di nuvole morbide...', 'Shhh, si riposa.'],
  uovo: ['Qualcosa si muove là dentro...', 'Completa le abitudini per far schiudere l\'uovo!', 'Toc toc...']
};

let vistaAttiva = 'oggi';
let sceltaSpecie = null;
let iconaScelta = ICONE[0];
let abInModifica = null;
let meseVisto = new Date();
let svegliatoFino = 0;
let azioneInCorso = null;
let timerIdle = null;
let giornoCorrente = chiaveGiorno();
let evolvendo = false;

/* ---------------- Avvio ---------------- */

function avvio() {
  Dati.carica();
  impostaMomentoDelGiorno();
  creaStelle();
  collegaEventi();
  if (!Dati.s.specie) mostraBenvenuto();
  else vai('oggi');
  setInterval(controllaOra, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) controllaOra(); });
  registraServiceWorker();
}

function registraServiceWorker() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

function momento() {
  const h = new Date().getHours();
  if (h >= 22 || h < 7) return 'notte';
  if (h < 11) return 'mattina';
  if (h < 18) return 'giorno';
  return 'sera';
}

function impostaMomentoDelGiorno() {
  document.body.classList.remove('mattina', 'giorno', 'sera', 'notte');
  document.body.classList.add(momento());
  const colori = { mattina: '#ffe3cf', giorno: '#e4ecff', sera: '#f3a8c4', notte: '#2a2a5e' };
  document.querySelector('meta[name="theme-color"]').setAttribute('content', colori[momento()]);
}

function creaStelle() {
  const box = document.querySelector('.stelle');
  for (let i = 0; i < 40; i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + '%';
    s.style.top = Math.random() * 70 + '%';
    s.style.animationDelay = (-Math.random() * 4) + 's';
    s.style.transform = `scale(${0.5 + Math.random()})`;
    box.appendChild(s);
  }
}

function controllaOra() {
  impostaMomentoDelGiorno();
  const oggi = chiaveGiorno();
  if (oggi !== giornoCorrente) {
    giornoCorrente = oggi;
    if (vistaAttiva === 'oggi') renderOggi(true);
  } else if (vistaAttiva === 'oggi') {
    aggiornaStatoPet();
  }
}

/* ---------------- Navigazione ---------------- */

function collegaEventi() {
  document.querySelectorAll('.menu button').forEach(b => b.addEventListener('click', () => vai(b.dataset.vista)));
  $('#nome-pet').addEventListener('input', aggiornaBottoneInizia);
  $('#btn-inizia').addEventListener('click', nasci);
  $('#pet-box').addEventListener('click', toccaPet);
  $('#form-ab').addEventListener('submit', salvaAbitudine);
  $('#ab-annulla').addEventListener('click', annullaModifica);
  $('#rinomina').addEventListener('change', (e) => {
    const n = e.target.value.trim();
    if (n) { Dati.s.nome = n; Dati.salva(); }
    else e.target.value = Dati.s.nome;
  });
  $('#btn-ricomincia').addEventListener('click', () => {
    if (confirm('Vuoi davvero ricominciare? Animaletto, abitudini e storico verranno cancellati.')) {
      Dati.azzera();
      mostraBenvenuto();
    }
  });
  $('#mese-prima').addEventListener('click', () => { meseVisto = new Date(meseVisto.getFullYear(), meseVisto.getMonth() - 1, 1); renderStorico(); });
  $('#mese-dopo').addEventListener('click', () => { meseVisto = new Date(meseVisto.getFullYear(), meseVisto.getMonth() + 1, 1); renderStorico(); });
  document.addEventListener('pointermove', seguiDito, { passive: true });
  document.addEventListener('pointerdown', seguiDito, { passive: true });
}

function vai(vista) {
  vistaAttiva = vista;
  document.querySelectorAll('.vista').forEach(v => v.classList.toggle('attiva', v.id === 'v-' + vista));
  document.querySelectorAll('.menu button').forEach(b => b.classList.toggle('attivo', b.dataset.vista === vista));
  $('#menu').hidden = vista === 'benvenuto';
  clearTimeout(timerIdle);
  if (vista === 'oggi') renderOggi(true);
  if (vista === 'abitudini') renderAbitudini();
  if (vista === 'collezione') renderCollezione();
  if (vista === 'storico') { meseVisto = new Date(); renderStorico(); }
  window.scrollTo(0, 0);
}

/* ---------------- Benvenuto ---------------- */

function mostraBenvenuto() {
  sceltaSpecie = null;
  $('#nome-pet').value = '';
  $('#uovo-benvenuto').innerHTML = svgUovo(0);
  $('#scelte-specie').innerHTML = Object.entries(SPECIE).map(([k, sp]) =>
    `<button class="scelta" data-specie="${k}">${svgPet(k, 'cucciolo', null, 'umore-felice')}<b>${sp.nome}</b></button>`).join('');
  document.querySelectorAll('.scelta').forEach(b => b.addEventListener('click', () => {
    sceltaSpecie = b.dataset.specie;
    document.querySelectorAll('.scelta').forEach(x => x.classList.toggle('scelta-ok', x === b));
    const svg = b.querySelector('svg');
    svg.classList.remove('az-gioia'); void svg.getBoundingClientRect(); svg.classList.add('az-gioia');
    if (!$('#nome-pet').value.trim()) $('#nome-pet').placeholder = SPECIE[sceltaSpecie].nome;
    aggiornaBottoneInizia();
  }));
  aggiornaBottoneInizia();
  vai('benvenuto');
}

function aggiornaBottoneInizia() {
  $('#btn-inizia').disabled = !sceltaSpecie;
}

function nasci() {
  if (!sceltaSpecie) return;
  Dati.s = Object.assign(Dati.vuoto(), {
    specie: sceltaSpecie,
    nome: $('#nome-pet').value.trim() || SPECIE[sceltaSpecie].nome,
    nato: chiaveGiorno()
  });
  Dati.salva();
  vai('abitudini');
}

/* ---------------- Oggi ---------------- */

function renderOggi(ridisegna) {
  const s = Dati.s;
  $('#o-nome').textContent = s.nome;
  const serie = Dati.serie();
  $('#o-serie').textContent = `🔥 ${serie} ${serie === 1 ? 'giorno' : 'giorni'}`;
  if (ridisegna) disegnaPet();
  renderLista();
  aggiornaBarre();
  aggiornaStatoPet();
  controllaEvoluzione();
  programmaIdle();
}

function disegnaPet() {
  const st = Dati.stadio();
  const box = $('#pet-box');
  box.innerHTML = st === 'uovo' ? svgUovo(Dati.s.punti) : svgPet(Dati.s.specie, st, Dati.s.accessorio);
  $('#o-stadio').textContent = st === 'uovo' ? 'Uovo misterioso' : `${SPECIE[Dati.s.specie].nome} · ${NOMI_STADIO[st]}`;
}

function petSvg() { return $('#pet-box svg'); }

function dorme() {
  return momento() === 'notte' && Date.now() > svegliatoFino;
}

function aggiornaStatoPet() {
  const svg = petSvg();
  if (!svg) return;
  const umore = Dati.umore();
  svg.classList.remove('umore-raggiante', 'umore-felice', 'umore-normale', 'umore-triste');
  svg.classList.add('umore-' + umore);
  svg.classList.toggle('dorme', dorme() && !svg.classList.contains('uovo'));
  const chiave = svg.classList.contains('uovo') ? 'uovo' : (dorme() ? 'dorme' : umore);
  const f = $('#fumetto');
  if (f.dataset.chiave !== chiave) {
    const lista = FRASI[chiave];
    f.textContent = lista[Math.floor(Math.random() * lista.length)];
    f.dataset.chiave = chiave;
  }
}

function aggiornaBarre() {
  $('#b-umore').style.width = Dati.valoreUmore() + '%';
  const c = Dati.crescita();
  if (c) {
    $('#b-crescita-nome').textContent = `Verso: ${NOMI_STADIO[c.prossimo]}`;
    $('#b-crescita').style.width = Math.round(c.fatto * 100) + '%';
  } else {
    $('#b-crescita-nome').textContent = 'Cresciuto del tutto!';
    $('#b-crescita').style.width = '100%';
  }
}

function renderLista() {
  const ab = Dati.s.abitudini;
  const ul = $('#lista-oggi');
  if (!ab.length) {
    ul.innerHTML = `<li class="scheda vuoto">Non hai ancora abitudini.<br><br>
      <button class="bottone" id="vai-ab">Aggiungi la prima</button></li>`;
    $('#vai-ab').addEventListener('click', () => vai('abitudini'));
    return;
  }
  ul.innerHTML = ab.map(a => `
    <li><button class="abitudine ${Dati.eFatta(a.id) ? 'fatta' : ''}" data-id="${a.id}">
      <span class="ic">${a.icona}</span><span class="nm"></span>
      <span class="spunta"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
    </button></li>`).join('');
  ul.querySelectorAll('.abitudine').forEach((b, i) => {
    b.querySelector('.nm').textContent = ab[i].nome; // testo sicuro
    b.addEventListener('click', () => spunta(b));
  });
}

function spunta(bottone) {
  const id = bottone.dataset.id;
  const stadioPrima = Dati.stadio();
  const r = Dati.segna(id);
  bottone.classList.toggle('fatta', r.aggiunta);
  $('#o-serie').textContent = `🔥 ${Dati.serie()} ${Dati.serie() === 1 ? 'giorno' : 'giorni'}`;
  aggiornaBarre();
  $('#fumetto').dataset.chiave = '';
  if (r.aggiunta) {
    svegliatoFino = Date.now() + 60000;
    aggiornaStatoPet();
    effetto('+10', 'punti');
    if (Dati.stadio() === 'uovo') {
      disegnaPet(); aggiornaStatoPet(); // nuove crepe
      azione('dondola-forte', 2400);
    } else if (r.perfetta) {
      azione('balla', 5600);
      for (let i = 0; i < 8; i++) setTimeout(() => effetto(['✨', '💖', '⭐', '🌸'][i % 4]), i * 180);
      annuncio('Giornata perfetta! +20 punti bonus');
    } else {
      azione('gioia', 2600);
      cuori(3);
    }
  } else {
    aggiornaStatoPet();
  }
  if (Dati.stadio() !== stadioPrima || Dati.stadioDaPunti() !== Dati.s.stadioVisto) controllaEvoluzione();
}

/* ---------------- Evoluzione ---------------- */

function controllaEvoluzione() {
  if (evolvendo) return;
  const ordine = SOGLIE.map(x => x[0]);
  const nuovo = Dati.stadioDaPunti();
  if (ordine.indexOf(nuovo) > ordine.indexOf(Dati.s.stadioVisto)) {
    evolvendo = true;
    setTimeout(() => evolvi(nuovo), 1400);
  }
}

function evolvi(nuovo) {
  const palco = $('#palco');
  const vecchio = Dati.s.stadioVisto;
  annuncio(vecchio === 'uovo' ? 'Oh! L\'uovo si sta schiudendo...' : `${Dati.s.nome} sta crescendo...`);
  azione('evolve', 2600, true);
  setTimeout(() => {
    palco.classList.remove('luce'); void palco.offsetWidth; palco.classList.add('luce');
  }, 1500);
  setTimeout(() => {
    Dati.s.stadioVisto = nuovo;
    Dati.salva();
    disegnaPet();
    aggiornaStatoPet();
    azione('nasce', 2200, true);
    for (let i = 0; i < 10; i++) setTimeout(() => effetto(['✨', '⭐', '🌟'][i % 3]), i * 120);
    annuncio(vecchio === 'uovo' ? `È nato ${Dati.s.nome}!` : `${Dati.s.nome} ora è ${NOMI_STADIO[nuovo]}!`);
    aggiornaBarre();
    setTimeout(() => { evolvendo = false; controllaEvoluzione(); }, 2400);
  }, 2600);
}

function annuncio(testo) {
  const a = $('#annuncio');
  a.textContent = testo;
  a.classList.add('visibile');
  clearTimeout(a._t);
  a._t = setTimeout(() => a.classList.remove('visibile'), 2600);
}

/* ---------------- Azioni e animazioni lunghe ---------------- */

function azione(nome, durata, forza) {
  const svg = petSvg();
  if (!svg || RIDOTTO) return;
  if (azioneInCorso && !forza) return;
  if (azioneInCorso) svg.classList.remove('az-' + azioneInCorso.nome, 'bocca-aperta');
  clearTimeout(azioneInCorso && azioneInCorso.t);
  void svg.getBoundingClientRect(); // fa ripartire l'animazione
  svg.classList.add('az-' + nome);
  if (nome === 'gioia' || nome === 'sbadiglia' || nome === 'balla') svg.classList.add('bocca-aperta');
  azioneInCorso = {
    nome,
    t: setTimeout(() => {
      svg.classList.remove('az-' + nome, 'bocca-aperta');
      azioneInCorso = null;
    }, durata)
  };
}

function programmaIdle() {
  clearTimeout(timerIdle);
  if (RIDOTTO) return;
  timerIdle = setTimeout(azioneACaso, 9000 + Math.random() * 8000);
}

function azioneACaso() {
  if (vistaAttiva !== 'oggi' || document.hidden || evolvendo) return programmaIdle();
  const svg = petSvg();
  if (!svg) return programmaIdle();
  if (svg.classList.contains('uovo')) { azione('dondola-forte', 2400); return programmaIdle(); }
  if (dorme()) { if (Math.random() < .3) azione('sbadiglia', 4400); return programmaIdle(); }
  const scelte = {
    raggiante: [['balla', 5600], ['giravolta', 3600], ['saltello', 3400], ['saluta', 3800], ['guarda', 4200]],
    felice: [['saluta', 3800], ['giravolta', 3600], ['stiracchia', 4800], ['saltello', 3400], ['guarda', 4200]],
    normale: [['stiracchia', 4800], ['sbadiglia', 4400], ['guarda', 4200], ['saluta', 3800]],
    triste: [['sospira', 5000], ['guarda', 4200], ['sospira', 5000]]
  }[Dati.umore()];
  const [nome, durata] = scelte[Math.floor(Math.random() * scelte.length)];
  if (nome === 'guarda') guardaIntorno(); else azione(nome, durata);
  programmaIdle();
}

function guardaIntorno() {
  const passi = [[-4, 0], [-4, -2], [4, -1], [4, 1], [0, 3], [0, 0]];
  passi.forEach(([x, y], i) => setTimeout(() => muoviSguardo(x, y), i * 700));
}

function muoviSguardo(x, y) {
  document.querySelectorAll('#pet-box .sguardo').forEach(g => { g.style.transform = `translate(${x}px, ${y}px)`; });
}

function seguiDito(e) {
  if (vistaAttiva !== 'oggi') return;
  const box = $('#pet-box');
  if (!box) return;
  const r = box.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2);
  const dy = e.clientY - (r.top + r.height * 0.55);
  const d = Math.hypot(dx, dy) || 1;
  const f = Math.min(1, d / 160);
  muoviSguardo((dx / d) * 4 * f, (dy / d) * 3 * f);
  clearTimeout(seguiDito._t);
  seguiDito._t = setTimeout(() => muoviSguardo(0, 0), 2500);
}

function toccaPet() {
  const svg = petSvg();
  if (!svg || evolvendo) return;
  if (svg.classList.contains('uovo')) { azione('dondola-forte', 2400, true); effetto('❔'); return; }
  if (dorme()) {
    svegliatoFino = Date.now() + 45000;
    aggiornaStatoPet();
    $('#fumetto').textContent = 'Mmh? Ah, sei tu! 😊';
    azione('stiracchia', 4800, true);
    return;
  }
  azione('gioia', 2600, true);
  cuori(2);
}

function effetto(testo, classe) {
  const box = $('#effetti');
  const s = document.createElement('span');
  s.textContent = testo;
  if (classe) s.className = classe;
  s.style.left = (35 + Math.random() * 30) + '%';
  s.style.top = (30 + Math.random() * 25) + '%';
  s.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
  box.appendChild(s);
  setTimeout(() => s.remove(), 2000);
}

function cuori(n) {
  for (let i = 0; i < n; i++) setTimeout(() => effetto(['💖', '💗', '💕'][i % 3]), i * 220);
}

/* ---------------- Abitudini ---------------- */

function renderAbitudini() {
  const ab = Dati.s.abitudini;
  const ul = $('#lista-ab');
  ul.innerHTML = ab.length ? ab.map(a => `
    <li data-id="${a.id}"><span class="ic">${a.icona}</span><span class="nm"></span>
      <button class="tondo modifica" aria-label="Modifica">✏️</button>
      <button class="tondo elimina" aria-label="Elimina">🗑️</button></li>`).join('')
    : `<li class="vuoto">Nessuna abitudine ancora: aggiungine una qui sotto 👇</li>`;
  ul.querySelectorAll('li[data-id]').forEach((li, i) => {
    li.querySelector('.nm').textContent = ab[i].nome;
    li.querySelector('.modifica').addEventListener('click', () => iniziaModifica(ab[i].id));
    li.querySelector('.elimina').addEventListener('click', () => eliminaAbitudine(ab[i].id));
  });
  const pieno = ab.length >= 5 && !abInModifica;
  $('#form-ab').hidden = pieno;
  $('#ab-pieno').hidden = !pieno;
  $('#rinomina').value = Dati.s.nome;
  renderIcone();
}

function renderIcone() {
  const box = $('#ab-icone');
  box.innerHTML = ICONE.map(i => `<button type="button" class="${i === iconaScelta ? 'scelta-ok' : ''}">${i}</button>`).join('');
  box.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { iconaScelta = ICONE[i]; renderIcone(); }));
}

function salvaAbitudine(e) {
  e.preventDefault();
  const nome = $('#ab-nome').value.trim();
  if (!nome) { $('#ab-nome').focus(); return; }
  if (abInModifica) {
    const a = Dati.s.abitudini.find(x => x.id === abInModifica);
    if (a) { a.nome = nome; a.icona = iconaScelta; }
  } else {
    if (Dati.s.abitudini.length >= 5) return;
    Dati.s.abitudini.push({ id: 'a' + Date.now().toString(36), nome, icona: iconaScelta });
  }
  Dati.salva();
  annullaModifica();
}

function iniziaModifica(id) {
  const a = Dati.s.abitudini.find(x => x.id === id);
  if (!a) return;
  abInModifica = id;
  iconaScelta = a.icona;
  $('#ab-nome').value = a.nome;
  $('#form-titolo').textContent = 'Modifica abitudine';
  $('#ab-salva').textContent = 'Salva';
  $('#ab-annulla').hidden = false;
  renderAbitudini();
  $('#form-ab').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function annullaModifica() {
  abInModifica = null;
  $('#ab-nome').value = '';
  $('#form-titolo').textContent = 'Nuova abitudine';
  $('#ab-salva').textContent = 'Aggiungi';
  $('#ab-annulla').hidden = true;
  renderAbitudini();
}

function eliminaAbitudine(id) {
  const a = Dati.s.abitudini.find(x => x.id === id);
  if (!a || !confirm(`Togliere "${a.nome}"?`)) return;
  Dati.s.abitudini = Dati.s.abitudini.filter(x => x.id !== id);
  Dati.salva();
  if (abInModifica === id) annullaModifica(); else renderAbitudini();
}

/* ---------------- Collezione ---------------- */

function renderCollezione() {
  const s = Dati.s;
  const st = Dati.stadio();
  const ordine = SOGLIE.map(x => x[0]);
  $('#c-punti').textContent = `Hai ${s.punti} punti. Ogni abitudine fatta vale 10, una giornata perfetta 20 in più.`;
  $('#c-stadi').innerHTML = SOGLIE.map(([nome, soglia]) => {
    const raggiunto = ordine.indexOf(nome) <= ordine.indexOf(st);
    const disegno = nome === 'uovo' ? svgUovo(30) : svgPet(s.specie, nome, null, 'umore-felice');
    return `<div class="stadio ${raggiunto ? '' : 'bloccato'}">${disegno}<b>${NOMI_STADIO[nome]}</b>
      <small>${raggiunto ? 'raggiunto' : soglia + ' punti'}</small></div>`;
  }).join('');
  const stadioMini = st === 'uovo' ? 'cucciolo' : st;
  $('#c-accessori').innerHTML = ACCESSORI.map(a => {
    const ok = Dati.accessorioSbloccato(a.id);
    const su = s.accessorio === a.id;
    return `<button class="accessorio ${ok ? '' : 'bloccato'} ${su ? 'indossato' : ''}" data-id="${a.id}">
      ${svgPet(s.specie, stadioMini, a.id, 'umore-felice')}<b>${a.nome}</b>
      <small>${!ok ? a.punti + ' punti' : su ? 'Indossato' : 'Tocca per metterlo'}</small></button>`;
  }).join('');
  document.querySelectorAll('.accessorio').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.id;
    if (!Dati.accessorioSbloccato(id)) return;
    Dati.s.accessorio = Dati.s.accessorio === id ? null : id;
    Dati.salva();
    renderCollezione();
  }));
}

/* ---------------- Storico ---------------- */

function renderStorico() {
  const a = meseVisto.getFullYear(), m = meseVisto.getMonth();
  $('#mese-nome').textContent = `${MESI[m]} ${a}`;
  const oggi = chiaveGiorno();
  const primo = new Date(a, m, 1);
  const vuoti = (primo.getDay() + 6) % 7; // lunedì come primo giorno
  const giorni = new Date(a, m + 1, 0).getDate();
  let html = ['L', 'M', 'M', 'G', 'V', 'S', 'D'].map(g => `<div class="gs">${g}</div>`).join('');
  html += '<div></div>'.repeat(vuoti);
  let attivi = 0, perfetti = 0;
  for (let d = 1; d <= giorni; d++) {
    const k = chiaveGiorno(new Date(a, m, d));
    const r = Dati.rapporto(k);
    const perfetto = Dati.completa(k);
    if (Dati.fattiDi(k).length) attivi++;
    if (perfetto) perfetti++;
    const classi = ['giorno', k === oggi ? 'oggi' : '', k > oggi ? 'futuro' : '', perfetto ? 'perfetto' : ''].join(' ');
    html += `<div class="${classi}" style="--r:${r.toFixed(2)}">${d}</div>`;
  }
  $('#calendario').innerHTML = html;
  $('#statistiche').innerHTML = `
    <div><b>${attivi}</b><span>giorni attivi nel mese</span></div>
    <div><b>${perfetti}</b><span>giornate perfette</span></div>
    <div><b>${Dati.serie()}</b><span>giorni di fila ora</span></div>
    <div><b>${Dati.s.record}</b><span>record di giorni di fila</span></div>`;
}

avvio();
