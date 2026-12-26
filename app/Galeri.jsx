'use client';

import { useEffect, useRef, useState } from 'react';
import { FOTO, DISTRAKSI, AKHIR } from './foto';

const SEMUA = [...FOTO, DISTRAKSI, AKHIR];
const dua = (n) => String(n).padStart(2, '0');

export default function Galeri() {
  const kanvas = useRef(null);
  const tur = useRef(null);
  const [status, setStatus] = useState('muat'); // muat | siap | gagal
  const [masuk, setMasuk] = useState(false);
  const [suara, setSuara] = useState(false);
  const [di, setDi] = useState(0); // 0 = pintu masuk, 1..n = TV ke-n
  const [jelas, setJelas] = useState(false);
  const [fase, setFase] = useState(-1); // kalimat Distraksi yang lagi tampil
  const [buka, setBuka] = useState(null);
  const tutupRef = useRef(null);

  useEffect(() => {
    let mati = false;
    import('./tur')
      .then(({ buatTur }) => {
        if (mati) return;
        tur.current = buatTur(kanvas.current, {
          foto: FOTO,
          distraksi: DISTRAKSI,
          onFase: setFase,
          akhir: AKHIR,
          onPindah: setDi,
          onJelas: setJelas,
          onKetuk: (i) => SEMUA[i].src && setBuka(i),
        });
        setStatus('siap');
      })
      .catch((e) => { console.error(e); if (!mati) setStatus('gagal'); });
    return () => { mati = true; tur.current?.buang(); tur.current = null; };
  }, []);

  useEffect(() => { tur.current?.kunci(!masuk || buka !== null); }, [masuk, buka, status]);

  useEffect(() => {
    if (buka === null) return;
    const sebelum = document.activeElement;
    tutupRef.current?.focus();
    const esc = (e) => { if (e.key === 'Escape') setBuka(null); };
    addEventListener('keydown', esc);
    return () => { removeEventListener('keydown', esc); sebelum?.focus?.(); };
  }, [buka]);

  const mulai = (pakaiSuara) => {
    tur.current.suara(pakaiSuara);
    setSuara(pakaiSuara);
    setMasuk(true);
    tur.current.ke(1);
  };

  if (status === 'gagal') {
    return (
      <main className="g-biasa">
        <h1>Galeri</h1>
        {SEMUA.filter((f) => f.src && f !== DISTRAKSI).map((f, i) => (
          <figure key={i}><img src={f.src} alt={f.judul} /><figcaption>{f.teks}</figcaption></figure>
        ))}
      </main>
    );
  }

  const f = di > 0 ? SEMUA[di - 1] : null;
  const kacau = f === DISTRAKSI;
  const teks = kacau ? DISTRAKSI.teks[fase] : f?.teks;
  const tampil = kacau ? fase >= 0 : jelas && f;
  return (
    <main className="g">
      <canvas ref={kanvas} className="g-kanvas" aria-label="Ruangan gelap penuh TV rusak" />

      <div className={'g-cover' + (masuk ? ' pergi' : '')} inert={masuk}>
        <h1 className="g-rusak" data-teks="Galeri">Galeri</h1>
        <span className="g-untuk">untuk Manda</span>
        <p>Semua TV di sini rusak. Coba deketin.</p>
        <div className="g-pilih">
          <button className="g-utama" disabled={status !== 'siap'} onClick={() => mulai(true)}>
            {status === 'siap' ? 'Masuk dengan suara' : 'Menyalakan TV'}
          </button>
          <button className="g-kedua" disabled={status !== 'siap'} onClick={() => mulai(false)}>Tanpa suara</button>
        </div>
      </div>

      <div className={'g-hud' + (masuk ? ' ada' : '')} inert={!masuk || buka !== null}>
        {di > 0 && <span key={di} className="g-ch">CH {kacau && fase !== 2 ? '??' : dua(di)}</span>}
        <button className="g-suara" aria-pressed={suara} onClick={() => { tur.current.suara(!suara); setSuara(!suara); }}>
          {suara ? 'Suara nyala' : 'Suara mati'}
        </button>
        <div className={'g-teks' + (tampil ? ' ada' : '') + (kacau ? ' kacau' : '') + (kacau && fase === 2 ? ' reda' : '')} aria-live="polite">
          {f?.judul && !(kacau && fase !== 0) && <h2 className="g-rusak" data-teks={f.judul}>{f.judul}</h2>}
          {teks && <p key={teks} className={kacau ? 'g-rusak' : undefined} data-teks={kacau ? teks : undefined}>{teks}</p>}
          {f && !kacau && !f.judul && !f.teks && <p>Slot ini masih kosong.</p>}
        </div>
        <nav className="g-nav" aria-label="Pindah TV">
          <button aria-label="TV sebelumnya" disabled={di <= 0} onClick={() => tur.current.langkah(-1)}>
            <svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <span className="g-hint">
            {di >= SEMUA.length ? 'Ujung ruangan' : <><span className="g-hp">Geser ke atas buat jalan</span><span className="g-pc">Scroll buat jalan</span></>}
          </span>
          <button aria-label="TV berikutnya" disabled={di >= SEMUA.length} onClick={() => tur.current.langkah(1)}>
            <svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </nav>
      </div>

      {buka !== null && (
        <div className="g-buka" role="dialog" aria-modal="true" aria-label={SEMUA[buka].judul || 'Foto'} onClick={() => setBuka(null)}>
          <img src={SEMUA[buka].src} alt={SEMUA[buka].judul} />
          <button ref={tutupRef}>Tutup</button>
        </div>
      )}
    </main>
  );
}
