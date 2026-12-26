const pad = n => String(n).padStart(2, '0');
const keTeks = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const tgl = $('tanggal');
tgl.value = keTeks(new Date());

async function api(url, metode = 'GET', data) {
  try {
    const kirim = () => fetch(url, {
      method: metode,
      headers: data ? {
        'Content-Type': 'application/json',
        'X-Sandi': encodeURIComponent(ambil('noteline:sandi') || '')
      } : {},
      body: data ? JSON.stringify(data) : undefined
    });
    let r = await kirim();
    if (r.status === 401) {
      const sandi = prompt('Masukkan sandi untuk mengubah ceklis:');
      if (sandi !== null) {
        simpan('noteline:sandi', sandi);
        r = await kirim();
      }
      if (r.status === 401) {
        alert('Sandi salah. Hanya pemilik yang bisa mengubah ceklis.');
        return null;
      }
    }
    if (!r.ok) throw new Error();
    return await r.json();
  } catch {
    $('ringkas').textContent = 'Gagal terhubung. Pastikan server masih berjalan, lalu coba lagi.';
    return null;
  }
}

async function muat() {
  const hari = tgl.value;
  const daftar = await api(`api/tugas?tanggal=${hari}`);
  if (!daftar || hari !== tgl.value) return;
  const selesai = daftar.filter(t => t.selesai).length;
  $('progres').value = daftar.length ? selesai / daftar.length : 0;
  $('ringkas').textContent = daftar.length
    ? `${selesai} dari ${daftar.length} selesai`
    : 'Belum ada kebiasaan. Tambahkan di bawah.';
  $('tugas').replaceChildren(...daftar.map(t => {
    const li = el('li'), label = el('label'), box = el('input'), hapus = el('button', '×');
    box.type = 'checkbox';
    box.checked = !!t.selesai;
    box.onchange = async () => {
      await api(`api/tugas/${t.id}/centang`, 'POST', { tanggal: hari, selesai: box.checked });
      muat();
    };
    hapus.setAttribute('aria-label', 'Hapus ' + t.teks);
    hapus.onclick = async () => {
      if (!confirm(`Hapus "${t.teks}" mulai tanggal ini?`)) return;
      await api(`api/tugas/${t.id}/hapus`, 'POST', { tanggal: hari });
      muat();
    };
    label.append(box, el('span', t.teks));
    li.append(label, hapus);
    return li;
  }));
}

$('tambah').onsubmit = async e => {
  e.preventDefault();
  const teks = $('teks').value.trim();
  if (teks && await api('api/tugas', 'POST', { teks, tanggal: tgl.value })) {
    $('teks').value = '';
    muat();
  }
};

function geser(n) {
  const d = new Date(tgl.value + 'T12:00');
  d.setDate(d.getDate() + n);
  tgl.value = keTeks(d);
  muat();
}
$('kemarin').onclick = () => geser(-1);
$('besok').onclick = () => geser(1);
tgl.onchange = () => { if (!tgl.value) tgl.value = keTeks(new Date()); muat(); };

function mode(ceklis) {
  $('ceklis').hidden = !ceklis;
  kertas.hidden = ceklis;
  document.querySelector('nav').hidden = ceklis;
  $('daftar').hidden = ceklis;
  $('tabCeklis').setAttribute('aria-pressed', ceklis);
  $('tabCatatan').setAttribute('aria-pressed', !ceklis);
  if (ceklis) muat();
}
$('tabCatatan').onclick = () => mode(false);
$('tabCeklis').onclick = () => mode(true);