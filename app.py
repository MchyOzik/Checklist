import os
import secrets
import sqlite3
import time
from datetime import date
from pathlib import Path
from urllib.parse import unquote

from flask import Flask, abort, g, jsonify, render_template, request

app = Flask(__name__)
DB = Path(__file__).with_name("noteline.db")

# sandi untuk mengubah ceklis, dibuat otomatis (boleh kamu ganti isinya)
FILE_SANDI = Path(__file__).with_name("sandi.txt")
if not FILE_SANDI.exists() or not FILE_SANDI.read_text(encoding="utf-8").strip():
    FILE_SANDI.write_text(secrets.token_urlsafe(9) + "\n", encoding="utf-8")
    FILE_SANDI.chmod(0o600)
SANDI = FILE_SANDI.read_text(encoding="utf-8").strip()

SKEMA = """
CREATE TABLE IF NOT EXISTS tugas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teks TEXT NOT NULL,
    dibuat TEXT NOT NULL,
    dihapus TEXT
);
CREATE TABLE IF NOT EXISTS centang (
    tugas_id INTEGER NOT NULL REFERENCES tugas(id),
    tanggal TEXT NOT NULL,
    PRIMARY KEY (tugas_id, tanggal)
);
"""

with sqlite3.connect(DB) as awal:
    awal.executescript(SKEMA)


def db():
    if "db" not in g:
        g.db = sqlite3.connect(DB)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.before_request
def jaga():
    # semua orang boleh melihat, hanya pemilik sandi yang boleh mengubah
    if request.method == "POST":
        kirim = unquote(request.headers.get("X-Sandi", ""))
        if not secrets.compare_digest(kirim.encode(), SANDI.encode()):
            time.sleep(1)
            abort(401)


@app.teardown_appcontext
def tutup(_):
    if "db" in g:
        g.db.close()


def cek_tanggal(nilai):
    try:
        return date.fromisoformat(str(nilai)).isoformat()
    except ValueError:
        abort(400)


def data_json():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        abort(400)
    return data


@app.get("/")
def beranda():
    return render_template("index.html")


@app.get("/api/tugas")
def daftar():
    hari = cek_tanggal(request.args.get("tanggal"))
    baris = db().execute(
        """SELECT t.id, t.teks, c.tugas_id IS NOT NULL AS selesai
           FROM tugas t
           LEFT JOIN centang c ON c.tugas_id = t.id AND c.tanggal = ?
           WHERE t.dibuat <= ? AND (t.dihapus IS NULL OR t.dihapus > ?)
           ORDER BY t.id""",
        (hari, hari, hari),
    )
    return jsonify([dict(b) for b in baris])


@app.post("/api/tugas")
def tambah():
    data = data_json()
    teks = str(data.get("teks", "")).strip()[:200]
    if not teks:
        abort(400)
    with db() as k:
        k.execute("INSERT INTO tugas (teks, dibuat) VALUES (?, ?)",
                  (teks, cek_tanggal(data.get("tanggal"))))
    return jsonify(ok=True)


@app.post("/api/tugas/<int:id>/centang")
def centang(id):
    data = data_json()
    hari = cek_tanggal(data.get("tanggal"))
    with db() as k:
        if data.get("selesai"):
            k.execute("INSERT OR IGNORE INTO centang VALUES (?, ?)", (id, hari))
        else:
            k.execute("DELETE FROM centang WHERE tugas_id = ? AND tanggal = ?", (id, hari))
    return jsonify(ok=True)


@app.post("/api/tugas/<int:id>/hapus")
def hapus(id):
    # riwayat hari-hari sebelumnya tetap disimpan
    hari = cek_tanggal(data_json().get("tanggal"))
    with db() as k:
        k.execute("UPDATE tugas SET dihapus = ? WHERE id = ?", (hari, id))
    return jsonify(ok=True)


if __name__ == "__main__":
    from waitress import serve

    serve(app, host=os.environ.get("HOST", "127.0.0.1"),
          port=int(os.environ.get("PORT", "5000")))