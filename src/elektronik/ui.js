// On-screen panel with Lights and Day/Night buttons, and a '?' help card on hover.

// Panel styles
const CSS = `
.ui-panel {
  position: fixed; top: 12px; left: 12px; z-index: 10;
  padding: 10px 12px; border-radius: 8px;
  background: rgba(20, 20, 22, 0.78); color: #fff;
  font: 13px/1.4 Arial, sans-serif; user-select: none;
}
.ui-atas { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.ui-judul { font-weight: bold; font-size: 14px; }
.ui-tombol { margin-top: 8px; display: flex; gap: 6px; }
.ui-tombol button {
  padding: 4px 12px; border: 0; border-radius: 4px; cursor: pointer;
  background: #eee; color: #222; font: 13px Arial, sans-serif;
}
.ui-tombol button:hover { background: #fff; }
.ui-tombol button.aktif { background: #f2b25c; }

.ui-tanya {
  width: 22px; height: 22px; border-radius: 50%;
  border: 1px solid rgba(255,255,255,0.6); background: transparent; color: #fff;
  font: bold 13px Arial, sans-serif; cursor: help; padding: 0;
}
.ui-panel.buka .ui-tanya { background: #fff; color: #222; }

.ui-kartu {
  display: none; position: absolute; top: 100%; left: 0; width: 290px; box-sizing: border-box;
  margin-top: 6px; padding: 10px 12px; border-radius: 8px;
  background: rgba(20, 20, 22, 0.92); box-shadow: 0 4px 14px rgba(0,0,0,0.35);
}
.ui-kartu::before {
  content: ''; position: absolute; left: 0; right: 0; top: -8px; height: 8px;
}
.ui-panel.buka .ui-kartu { display: block; }
.ui-kartu h4 {
  margin: 8px 0 4px; font-size: 11px; letter-spacing: 0.06em;
  text-transform: uppercase; color: #f2b25c;
}
.ui-kartu h4:first-child { margin-top: 0; }
.ui-kartu table { border-collapse: collapse; width: 100%; table-layout: fixed; }
.ui-kartu td { padding: 2px 0; vertical-align: middle; }
.ui-kartu td:first-child { width: 100px; white-space: nowrap; }
.ui-kartu kbd {
  display: inline-block; min-width: 11px; padding: 0 4px; margin-right: 1px;
  border: 1px solid rgba(255,255,255,0.45); border-radius: 3px;
  font: 11px/15px Arial, sans-serif; text-align: center;
}
`;

// Help text
const PETUNJUK = `
  <h4>Orbit</h4>
  <table>
    <tr><td>Drag</td><td>rotate camera</td></tr>
    <tr><td>Scroll</td><td>zoom</td></tr>
  </table>
  <h4>Walk mode</h4>
  <table>
    <tr><td><kbd>F</kbd></td><td>switch walk / orbit</td></tr>
    <tr><td><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></td><td>walk</td></tr>
    <tr><td><kbd>Shift</kbd></td><td>walk faster</td></tr>
    <tr><td>Mouse</td><td>look around</td></tr>
    <tr><td><kbd>Esc</kbd></td><td>back to orbit</td></tr>
  </table>
  <h4>Interact</h4>
  <table>
    <tr><td>Click TV</td><td>next slide</td></tr>
    <tr><td>Click door</td><td>open / close</td></tr>
    <tr><td>Click chair</td><td>slide the chair</td></tr>
  </table>
`;

// Build the panel; onLampu/onMalam are callbacks from main.js
export function buatUI({ onLampu, onMalam } = {}) {
  const gaya = document.createElement('style');
  gaya.textContent = CSS;
  document.head.appendChild(gaya);

  const panel = document.createElement('div');
  panel.className = 'ui-panel';
  panel.innerHTML = `
    <div class="ui-atas">
      <span class="ui-judul">Classroom IF-105</span>
      <button class="ui-tanya" aria-label="Controls">?</button>
    </div>
    <div class="ui-tombol"></div>
    <div class="ui-kartu">${PETUNJUK}</div>
  `;

  const tanya = panel.querySelector('.ui-tanya');
  const kartu = panel.querySelector('.ui-kartu');
  let timerTutup = null;
  const buka = () => { clearTimeout(timerTutup); panel.classList.add('buka'); };
  const tutup = () => { timerTutup = setTimeout(() => panel.classList.remove('buka'), 150); };
  for (const el of [tanya, kartu]) {
    el.addEventListener('mouseenter', buka);
    el.addEventListener('mouseleave', tutup);
  }
  tanya.addEventListener('click', () => panel.classList.toggle('buka'));

  const wadahTombol = panel.querySelector('.ui-tombol');
  const tombol = (teks, aksi) => {
    const b = document.createElement('button');
    b.textContent = teks;
    b.addEventListener('click', () => aksi(b));
    wadahTombol.appendChild(b);
  };

  let lampuNyala = true;
  if (onLampu) tombol('Lights', (b) => {
    lampuNyala = !lampuNyala;
    b.classList.toggle('aktif', !lampuNyala);
    onLampu(lampuNyala);
  });

  let malam = false;
  if (onMalam) tombol('Day / Night', (b) => {
    malam = !malam;
    b.classList.toggle('aktif', malam);
    onMalam(malam);
  });

  document.body.appendChild(panel);
  return panel;
}