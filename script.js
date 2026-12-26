const $ = id => document.getElementById(id);
const kertas = $('kertas');
let halaman = 0, sibuk = false;

// penyimpanan ceklis & halaman terakhir di browser
const ambil = k => { try { return localStorage.getItem(k); } catch { return null; } };
const simpan = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

function el(tag, teks, kelas) {
  const e = document.createElement(tag);
  if (teks) e.textContent = teks;
  if (kelas) e.className = kelas;
  return e;
}

function baris(teks, kunci) {
  const cek = teks.match(/^\[( |x|X)\]\s*(.*)/);
  if (cek) {
    const label = el('label'), box = el('input');
    box.type = 'checkbox';
    const lama = ambil(kunci + cek[2]);
    box.checked = lama === null ? cek[1] !== ' ' : lama === '1';
    box.onchange = () => simpan(kunci + cek[2], box.checked ? '1' : '0');
    label.append(box, el('span', cek[2]));
    return label;
  }
  if (teks.startsWith('# ')) return el('h3', teks.slice(2));
  if (teks.startsWith('- ')) return el('li', teks.slice(2));
  if (teks.startsWith('> ')) return el('blockquote', teks.slice(2));
  return el('p', teks);
}

function tampil() {
  const c = CATATAN[halaman];
  const isi = el('div', '', 'isi');
  c.isi.trim().split('\n').forEach(t => isi.append(baris(t.trim(), 'noteline:' + c.judul + ':')));
  kertas.replaceChildren(el('h2', c.judul), el('p', c.tanggal, 'tanggal'), isi);
  kertas.scrollTop = 0;
  $('nomor').textContent = `Halaman ${halaman + 1} dari ${CATATAN.length}`;
  $('daftar').value = halaman;
  $('prev').disabled = halaman === 0;
  $('next').disabled = halaman === CATATAN.length - 1;
  simpan('noteline:halaman', halaman);
}

function buka(n) {
  if (sibuk || n === halaman || n < 0 || n >= CATATAN.length) return;
  sibuk = true;
  kertas.className = 'kertas keluar';
  kertas.addEventListener('animationend', () => {
    halaman = n;
    tampil();
    kertas.className = 'kertas masuk';
    kertas.addEventListener('animationend', () => {
      kertas.className = 'kertas';
      sibuk = false;
    }, { once: true });
  }, { once: true });
}

if (typeof CATATAN === 'undefined' || !CATATAN.length) {
  kertas.textContent = 'Isi belum terbaca. Cek catatan.js: pastikan tanda kurung, koma, dan backtick lengkap.';
} else {
  $('nama').textContent = document.title = NAMA_BUKU;
  CATATAN.forEach((c, i) => $('daftar').add(new Option(`${i + 1}. ${c.judul}`, i)));
  halaman = Math.min(Number(ambil('noteline:halaman')) || 0, CATATAN.length - 1);
  tampil();

  $('prev').onclick = () => buka(halaman - 1);
  $('next').onclick = () => buka(halaman + 1);
  $('daftar').onchange = e => buka(Number(e.target.value));
  document.addEventListener('keydown', e => {
    if (kertas.hidden || /^(SELECT|INPUT)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') buka(halaman - 1);
    if (e.key === 'ArrowRight') buka(halaman + 1);
  });
  let x = null;
  $('buku').addEventListener('touchstart', e => x = e.touches[0].clientX, { passive: true });
  $('buku').addEventListener('touchend', e => {
    if (kertas.hidden) return;
    const geser = e.changedTouches[0].clientX - x;
    if (Math.abs(geser) > 60) buka(halaman + (geser < 0 ? 1 : -1));
  });
}