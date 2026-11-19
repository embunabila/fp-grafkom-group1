// ============================================================
// 🎛️ UI.JS — PEMILIK: EMBUN
// ------------------------------------------------------------
// Panel di pojok layar: petunjuk kontrol + tombol-tombol.
// Tombol tidak tahu cara kerja lampu dsb.; ia hanya memanggil fungsi
// yang dikirim dari main.js (onLampu, onMalam, ...).
//
// TODO:
//   🟡 [ ] Tombol ganti mode kamera orbit ↔ jalan (bareng Della)
//   🟡 [ ] Tampilan panel dirapikan (warna, ikon, bisa disembunyikan)
// ============================================================

export function buatUI({ onLampu, onMalam } = {}) {
  const panel = document.createElement('div');
  Object.assign(panel.style, {
    position: 'fixed', top: '12px', left: '12px', padding: '10px 12px',
    background: 'rgba(20,20,22,0.75)', color: '#fff', borderRadius: '8px',
    font: '13px/1.5 Arial, sans-serif', maxWidth: '260px', userSelect: 'none',
  });

  panel.innerHTML = `
    <b>Ruang Kelas IF-105</b><br>
    🖱️ Drag: putar kamera<br>
    🔍 Scroll: zoom<br>
    👆 Klik TV / pintu / kursi: interaksi<br>
  `;

  const tombol = (teks, aksi) => {
    const b = document.createElement('button');
    b.textContent = teks;
    Object.assign(b.style, { marginTop: '8px', marginRight: '6px', padding: '4px 10px', cursor: 'pointer' });
    b.addEventListener('click', aksi);
    panel.appendChild(b);
  };

  let lampuNyala = true;
  if (onLampu) tombol('💡 Lampu', () => { lampuNyala = !lampuNyala; onLampu(lampuNyala); });

  let malam = false;
  if (onMalam) tombol('🌙 Siang/Malam', () => { malam = !malam; onMalam(malam); });

  document.body.appendChild(panel);
  return panel;
}
