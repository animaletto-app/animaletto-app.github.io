// Disegno dell'animaletto in SVG. Le animazioni sono in style.css,
// le azioni lunghe (saltelli, saluti, evoluzione) le comanda app.js.

const SPECIE = {
  drago:   { nome: 'Draghetto', c1: '#b5f0d8', c2: '#5cc3a0', c3: '#3f9d80', pancia: '#fff4d6', guance: '#ffb3a7' },
  gatto:   { nome: 'Gattino',   c1: '#ffe0c7', c2: '#f2a47a', c3: '#d9825a', pancia: '#fff6ec', guance: '#ff9eaa' },
  axolotl: { nome: 'Axolotl',   c1: '#ffd6e8', c2: '#ef8fb8', c3: '#d46a9a', pancia: '#fff0f6', guance: '#ff7fa8' }
};

const NOMI_STADIO = { uovo: 'Uovo', cucciolo: 'Cucciolo', giovane: 'Giovane', adulto: 'Adulto' };
const SCALA = { cucciolo: 0.74, giovane: 0.87, adulto: 1 };

let contatoreSvg = 0;

// Un pezzo disegnato a sinistra e ripetuto a specchio a destra
function specchio(pezzo, classe) {
  return `<g class="${classe} sx">${pezzo}</g>
          <g transform="translate(200 0) scale(-1 1)"><g class="${classe} dx">${pezzo}</g></g>`;
}

function svgUovo(punti) {
  const id = 'u' + (++contatoreSvg);
  const crepa1 = punti >= 10 ? `<path class="crepa" d="M84 74 L93 84 L87 93 L97 101" />` : '';
  const crepa2 = punti >= 20 ? `<path class="crepa" d="M118 104 L108 112 L117 120 L109 129" />` : '';
  return `
<svg class="pet uovo" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-label="Uovo misterioso">
  <defs>
    <radialGradient id="${id}g" cx="38%" cy="32%" r="75%">
      <stop offset="0" stop-color="#fffdf6"/>
      <stop offset="0.6" stop-color="#ffeedd"/>
      <stop offset="1" stop-color="#f6cfc0"/>
    </radialGradient>
  </defs>
  <ellipse class="ombra" cx="100" cy="186" rx="44" ry="7"/>
  <g class="salto"><g class="dondola">
    <path d="M100 38 C140 38 160 100 160 130 C160 166 133 184 100 184 C67 184 40 166 40 130 C40 100 60 38 100 38 Z" fill="url(#${id}g)" stroke="#f0bfae" stroke-width="2"/>
    <ellipse cx="78" cy="118" rx="11" ry="8" fill="#c9e9ff" opacity=".8"/>
    <ellipse cx="122" cy="88" rx="8" ry="6" fill="#ffd1e6" opacity=".85"/>
    <ellipse cx="118" cy="150" rx="13" ry="9" fill="#d8f5d0" opacity=".85"/>
    <ellipse cx="74" cy="160" rx="7" ry="5" fill="#fff0a8" opacity=".9"/>
    <ellipse cx="82" cy="66" rx="10" ry="16" fill="#fff" opacity=".55" transform="rotate(-24 82 66)"/>
    ${crepa1}${crepa2}
  </g></g>
</svg>`;
}

function pezziSpecie(sp, c) {
  if (sp === 'drago') return {
    dietro: `
      <g class="coda"><path d="M146 158 C178 160 190 138 186 116 C184 106 177 102 173 108 C178 128 170 146 146 148 Z" fill="${c.c2}"/>
        <path d="M181 112 L194 98 L188 118 Z" fill="${c.c3}"/></g>
      ${specchio(`<path d="M60 112 C30 82 10 94 16 122 C24 112 32 116 34 128 C42 118 50 122 54 134 Z" fill="${c.c2}" opacity=".95"/>
                  <path d="M58 114 C38 96 26 100 24 112" stroke="${c.c3}" stroke-width="2" fill="none" stroke-linecap="round"/>`, 'ala')}
      ${specchio(`<path d="M78 72 L70 44 Q80 50 90 66 Z" fill="${c.pancia}" stroke="${c.c3}" stroke-width="1.5"/>`, 'corno')}`,
    davanti: `<g class="solo-adulto"><path d="M92 64 L100 50 L108 64 Z" fill="${c.c3}"/></g>
              <g class="solo-giovane-adulto"><circle cx="64" cy="102" r="3" fill="${c.c3}" opacity=".5"/><circle cx="138" cy="98" r="3.5" fill="${c.c3}" opacity=".5"/></g>`
  };
  if (sp === 'gatto') return {
    dietro: `
      <g class="coda"><path d="M146 164 C184 166 192 128 176 102 C171 95 162 98 165 107 C177 128 170 150 144 152 Z" fill="${c.c2}"/>
        <path d="M168 100 C174 96 180 100 178 108 C174 104 170 104 166 106 Z" fill="${c.pancia}"/></g>
      ${specchio(`<g class="orecchio"><path d="M62 88 L56 44 Q78 52 92 70 Z" fill="${c.c2}"/>
                  <path d="M66 80 L63 56 Q76 62 84 72 Z" fill="${c.guance}" opacity=".7"/></g>`, 'orecchio-g')}`,
    davanti: `<g class="solo-giovane-adulto"><path d="M90 68 Q100 80 110 68" stroke="${c.c3}" stroke-width="3" fill="none" stroke-linecap="round"/>
                <path d="M94 76 Q100 84 106 76" stroke="${c.c3}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/></g>
              <g class="solo-adulto"><path d="M84 150 Q92 140 100 150 Q108 140 116 150 Q108 160 100 156 Q92 160 84 150 Z" fill="#fff" opacity=".8"/></g>
              ${specchio(`<path d="M60 130 L38 126 M60 136 L40 140" stroke="${c.c3}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`, 'baffi')}`
  };
  // axolotl
  const branchia = `<ellipse cx="40" cy="96" rx="17" ry="6" fill="${c.c3}" transform="rotate(-28 58 102)"/>
                    <ellipse cx="38" cy="110" rx="18" ry="6" fill="${c.c2}" transform="rotate(-4 58 108)"/>
                    <ellipse cx="42" cy="124" rx="16" ry="6" fill="${c.c3}" transform="rotate(22 58 116)"/>`;
  return {
    dietro: `
      <g class="coda"><path d="M146 166 C186 170 198 148 192 128 C186 146 168 152 146 150 Z" fill="${c.c1}" stroke="${c.c2}" stroke-width="2"/></g>
      ${specchio(`<g class="branchie">${branchia}<g class="solo-adulto"><ellipse cx="46" cy="84" rx="13" ry="5" fill="${c.c2}" transform="rotate(-50 60 98)"/></g></g>`, 'branchie-g')}`,
    davanti: `<g class="solo-giovane-adulto"><circle cx="70" cy="96" r="3" fill="${c.c2}" opacity=".6"/><circle cx="128" cy="88" r="2.5" fill="${c.c2}" opacity=".6"/>
                <circle cx="140" cy="152" r="3" fill="${c.c2}" opacity=".6"/><circle cx="58" cy="150" r="2.5" fill="${c.c2}" opacity=".6"/></g>`
  };
}

function svgAccessorio(acc) {
  switch (acc) {
    case 'fiocco': return `<g class="acc"><path d="M128 70 L112 60 L114 82 Z M128 70 L144 60 L142 82 Z" fill="#ff6f91"/>
      <circle cx="128" cy="71" r="5" fill="#ff4f7b"/></g>`;
    case 'sciarpa': return `<g class="acc"><path d="M46 146 Q100 168 154 146 L152 160 Q100 182 48 160 Z" fill="#6c8cff"/>
      <path d="M130 158 L140 188 L126 190 L120 162 Z" fill="#5a78f0"/>
      <path d="M60 152 L62 164 M80 158 L81 170 M100 160 L100 172 M120 158 L119 170" stroke="#fff" stroke-width="3" opacity=".6"/></g>`;
    case 'cappellino': return `<g class="acc"><path d="M84 68 L102 24 L118 66 Z" fill="#ffd36e"/>
      <path d="M90 54 L112 50 M95 40 L108 38" stroke="#ff7aa8" stroke-width="5" stroke-linecap="round"/>
      <circle cx="102" cy="24" r="7" fill="#7ad7ff"/></g>`;
    case 'fiori': return `<g class="acc">${[[66, 76], [82, 66], [100, 62], [118, 66], [134, 76]].map(([x, y], i) =>
      `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-6" rx="4" ry="6" fill="${['#ffb3d1', '#fff3a6', '#c8b6ff', '#b5f0d8', '#ffc9a8'][i]}" transform="rotate(${r})"/>`).join('')}
       <circle r="3.5" fill="#ffcd4d"/></g>`).join('')}</g>`;
    case 'occhiali': return `<g class="acc"><circle cx="80" cy="118" r="15" fill="#bfe6ff" fill-opacity=".25" stroke="#3a3256" stroke-width="3.5"/>
      <circle cx="120" cy="118" r="15" fill="#bfe6ff" fill-opacity=".25" stroke="#3a3256" stroke-width="3.5"/>
      <path d="M95 116 Q100 111 105 116" stroke="#3a3256" stroke-width="3.5" fill="none"/></g>`;
    case 'corona': return `<g class="acc"><path d="M78 68 L74 40 L88 54 L100 34 L112 54 L126 40 L122 68 Z" fill="#ffcf3f" stroke="#e8a92a" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="100" cy="56" r="4.5" fill="#ff5c8a"/><circle cx="86" cy="60" r="3" fill="#6cd4ff"/><circle cx="114" cy="60" r="3" fill="#6cd4ff"/></g>`;
    default: return '';
  }
}

function svgPet(specie, stadio, accessorio, extraClassi = '') {
  const c = SPECIE[specie] || SPECIE.drago;
  const id = 'p' + (++contatoreSvg);
  const s = SCALA[stadio] || 1;
  const p = pezziSpecie(specie, c);
  const occhio = (x) => `
    <g class="occhio"><g class="occhio-aperto">
      <ellipse cx="${x}" cy="118" rx="9.5" ry="11.5" fill="#2b2340"/>
      <g class="sguardo"><circle cx="${x + 3}" cy="113" r="3.8" fill="#fff"/><circle cx="${x - 3}" cy="123" r="1.7" fill="#fff" opacity=".9"/></g>
    </g></g>`;
  return `
<svg class="pet specie-${specie} stadio-${stadio} ${extraClassi}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-label="${c.nome}">
  <defs>
    <radialGradient id="${id}g" cx="40%" cy="30%" r="80%">
      <stop offset="0" stop-color="${c.c1}"/><stop offset="1" stop-color="${c.c2}"/>
    </radialGradient>
  </defs>
  <ellipse class="ombra" cx="100" cy="186" rx="${46 * s}" ry="7"/>
  <g class="salto"><g class="galleggia">
    <g transform="translate(100 184) scale(${s}) translate(-100 -184)">
      <g class="respira">
        ${p.dietro}
        <ellipse cx="76" cy="178" rx="15" ry="8" fill="${c.c2}"/>
        <ellipse cx="124" cy="178" rx="15" ry="8" fill="${c.c2}"/>
        <path class="corpo" d="M100 62 C141 62 161 92 161 126 C161 162 135 182 100 182 C65 182 39 162 39 126 C39 92 59 62 100 62 Z" fill="url(#${id}g)"/>
        <ellipse cx="100" cy="152" rx="35" ry="24" fill="${c.pancia}" opacity=".9"/>
        <ellipse cx="78" cy="80" rx="14" ry="8" fill="#fff" opacity=".35" transform="rotate(-25 78 80)"/>
        <g class="braccio braccio-sx"><ellipse cx="50" cy="140" rx="10" ry="15" fill="${c.c2}" transform="rotate(20 50 140)"/></g>
        <g class="braccio braccio-dx"><ellipse cx="150" cy="140" rx="10" ry="15" fill="${c.c2}" transform="rotate(-20 150 140)"/></g>
        ${p.davanti}
        <g class="sopracciglia"><path d="M70 106 Q78 103 87 99" /><path d="M130 106 Q122 103 113 99" /></g>
        ${occhio(80)}${occhio(120)}
        <g class="occhi-chiusi"><path d="M71 120 Q80 127 89 120"/><path d="M111 120 Q120 127 129 120"/></g>
        <ellipse cx="66" cy="136" rx="9" ry="5" fill="${c.guance}" opacity=".7"/>
        <ellipse cx="134" cy="136" rx="9" ry="5" fill="${c.guance}" opacity=".7"/>
        <path class="bocca b-felice" d="M92 133 Q100 143 108 133"/>
        <path class="bocca b-normale" d="M94 137 Q100 140 106 137"/>
        <path class="bocca b-triste" d="M93 141 Q100 134 107 141"/>
        <path class="bocca b-aperta" d="M90 132 Q100 150 110 132 Q100 136 90 132 Z"/>
        ${svgAccessorio(accessorio)}
      </g>
    </g>
  </g></g>
  <g class="zzz"><text x="140" y="70">z</text><text x="152" y="52">z</text><text x="166" y="32">Z</text></g>
</svg>`;
}
