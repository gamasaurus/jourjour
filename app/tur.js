import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const LATAR = '#0a0820';
const MATA = 1.6; // tinggi mata pengunjung
const JARAK_TV = 5.5; // jarak antar TV foto
const TV = { w: 1.5, h: 1.15, layarX: -0.14, layarW: 1.04, layarH: 0.8, layarZ: 0.485 };

const halus = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function acak(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

/* ---------- bentuk TV ---------- */
function warnai(g, hex) {
  const geo = g.index ? g.toNonIndexed() : g;
  geo.deleteAttribute('uv');
  const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo;
}
function bentukTV() {
  const b = [];
  // seg 0 = kotak biasa. Detail kecil nggak perlu sudut bulat: ini dikali ratusan TV.
  const kotak = (w, h, d, x, y, z, warna, r = 0, seg = 0) => b.push(warnai((seg ? new RoundedBoxGeometry(w, h, d, seg, r) : new THREE.BoxGeometry(w, h, d)).translate(x, y, z), warna));
  kotak(TV.w, TV.h, 0.86, 0, 0, 0, '#ffffff', 0.07, 2);
  kotak(1.12, 0.84, 0.36, 0, 0.02, -0.55, '#4a4658');
  kotak(1.17, 0.93, 0.08, TV.layarX, 0, 0.42, '#17141f', 0.035, 1);
  kotak(0.24, 0.93, 0.05, 0.59, 0, 0.42, '#2a2634');
  for (let i = 0; i < 6; i++) kotak(0.16, 0.014, 0.02, 0.59, -0.1 - i * 0.05, 0.45, '#0b0a10');
  for (const y of [0.32, 0.1]) {
    b.push(warnai(new THREE.CylinderGeometry(0.066, 0.075, 0.07, 18).rotateX(Math.PI / 2).translate(0.59, y, 0.47), '#a9a3b8'));
    kotak(0.014, 0.1, 0.02, 0.59, y, 0.51, '#2a2634');
  }
  for (const x of [-0.55, 0.55]) kotak(0.16, 0.05, 0.5, x, -TV.h / 2 - 0.02, 0, '#17141f');
  return mergeGeometries(b);
}
function bentukAntena() {
  const b = [warnai(new THREE.SphereGeometry(0.12, 12, 6, 0, 6.3, 0, 1.57), '#17141f')];
  for (const r of [0.55, -0.42]) b.push(warnai(new THREE.CylinderGeometry(0.008, 0.012, 0.85, 5).translate(0, 0.42, 0).rotateZ(r), '#b9b4c8'));
  return mergeGeometries(b).translate(0, TV.h / 2, -0.1);
}
function bentukLayar() {
  const g = new THREE.PlaneGeometry(TV.layarW, TV.layarH, 8, 6), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (TV.layarW / 2), y = p.getY(i) / (TV.layarH / 2);
    p.setZ(i, 0.05 * (1 - x * x) * (1 - y * y));
  }
  return g.translate(TV.layarX, 0, TV.layarZ);
}

/* ---------- layar: semut -> foto ---------- */
const VERT = `
  #ifdef MASSAL
    attribute vec2 aAcak; varying vec2 vAcak;
  #endif
  varying vec2 vUv; varying float vKabut;
  void main() {
    vUv = uv;
    vec4 p = vec4(position, 1.0);
    #ifdef MASSAL
      vAcak = aAcak; p = instanceMatrix * p;
    #endif
    vec4 mv = modelViewMatrix * p;
    vKabut = 1.0 - exp(-pow(uKabut * mv.z, 2.0));
    gl_Position = projectionMatrix * mv;
  }`;
const FRAG = `
  precision highp float;
  uniform float uWaktu, uJelas, uTerang, uGlitch, uAmuk, uSunyi; uniform vec3 uLatar; uniform sampler2D uFoto, uKata;
  #ifdef MASSAL
    varying vec2 vAcak;
  #else
    uniform vec4 uPotong; uniform float uBenih, uAda, uTembus;
  #endif
  varying vec2 vUv; varying float vKabut;
  float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float retak(vec2 u, float s) {
    vec2 c = vec2(.25 + .5 * h(vec2(s, 1.)), .3 + .4 * h(vec2(s, 2.)));
    vec2 d = (u - c) * vec2(1.3, 1.); float r = length(d);
    float a = atan(d.y, d.x) / 6.2832 + .5, n = 7.;
    float k = a * n + (h(vec2(floor(r * 14.), s)) - .5) * .22;
    float sel = floor(k), jarak = abs(fract(k) - .5) / n * 6.2832 * r;
    float panjang = .12 + .5 * h(vec2(sel, s + 3.));
    return smoothstep(.007, .001, jarak) * step(r, panjang) + smoothstep(.03, .0, r) * .7;
  }
  void main() {
    #ifdef MASSAL
      float benih = vAcak.x * 91., hidup = vAcak.y, jelas = 0.;
    #else
      float benih = uBenih, hidup = 1., jelas = uJelas;
    #endif
    vec2 q = abs(vUv - .5) * 2.;
    float tepi = 1. - smoothstep(.93, 1.0, pow(pow(q.x, 9.) + pow(q.y, 9.), 1. / 9.));
    float t = floor(uWaktu * 15.) + benih * 7.;
    float semut = h(floor(vUv * vec2(150., 112.)) + vec2(mod(t * 17.3, 311.), mod(t * 9.1, 197.)));
    float pita = smoothstep(.0, .12, abs(fract(vUv.y + uWaktu * .11 + benih) - .5) - .06);
    vec3 statis = vec3(.62, .70, 1.) * semut * semut * mix(.75, .34, pita);
    vec3 w = statis;
    #ifdef MASSAL
      // tiap TV pengisi rusaknya beda: semut biasa, semut berwarna, layar biru, color bar sobek, atau bocoran foto
      float jenis = fract(vAcak.x * 7.31), langkah = floor(uWaktu * 9. + benih);
      float baris = floor(vUv.y * 22.);
      vec2 u = vUv;
      u.x += (h(vec2(baris, langkah)) - .5) * .5 * step(.62, h(vec2(baris, langkah + 9.)));
      u.x += sin(vUv.y * 9. + uWaktu * 3. + benih) * .03;
      u.y = fract(u.y + uWaktu * (.08 + vAcak.x * .25));
      if (jenis < .16) {
        w = mix(vec3(.02, .06, .85), statis, .22);
        w += vec3(.8) * step(.965, fract(u.y)) + vec3(.55, .6, 1.) * step(.8, h(vec2(floor(u.x * 9.), baris + langkah))) * step(.75, h(vec2(baris, langkah)));
      } else if (jenis < .32) {
        float b = floor(fract(u.x) * 7.);
        w = vec3(step(b, 1.5) + step(3.5, b) * step(b, 5.5), step(b, 3.5), step(b, .5) + step(1.5, b) * step(b, 2.5) + step(3.5, b) * step(b, 4.5) + step(5.5, b)) * .5;
        w = mix(w, statis, .3);
      } else if (jenis < .56) {
        float putar = floor(uWaktu * .55 + benih);
        vec2 z = vec2(.12 + .4 * h(vec2(putar, benih)), .3 + .32 * h(vec2(benih, putar)));
        vec2 k = floor(u * vec2(26., 20.)) / vec2(26., 20.);
        vec2 a = z + mix(u, k, step(.55, h(vec2(baris, putar)))) * vec2(.34, .28);
        vec3 f = vec3(texture2D(uFoto, a + vec2(.02, 0.)).r, texture2D(uFoto, a).g, texture2D(uFoto, a - vec2(.02, 0.)).b) * 1.5;
        w = mix(statis, f, .82 * step(.4, h(vec2(putar, benih + 3.))));
      } else if (jenis < .74) {
        w = statis * mix(vec3(.2, 1.5, .9), vec3(1.6, .3, 1.1), step(.65, jenis));
      }
      // Distraksi: TV di sekeliling (yang mati pun) ikut neriakin satu kata
      float ikut = step(h(vec2(benih, floor(uWaktu * 1.4 + benih))), uAmuk * .85);
      w = mix(w, texture2D(uKata, vec2(u.x, vUv.y)).rgb * 1.4 + statis * .16, ikut);
      hidup = max(hidup, uAmuk * .9);
    #endif
    #ifndef MASSAL
      float rusak = 1. - jelas;
      vec2 u = vUv;
      float baris = floor(u.y * 34.);
      u.x += (h(vec2(baris, t)) - .5) * .34 * rusak * rusak * step(.35, h(vec2(baris, t + 5.)));
      u.x += sin(u.y * 16. + uWaktu * 5.) * .03 * rusak;
      u.y = fract(u.y + rusak * rusak * uWaktu * .6 * step(.25, rusak));
      // foto yang sudah jernih pun sesekali kesetrum
      u.x += (h(vec2(floor(vUv.y * 15.), t + 2.)) - .5) * .22 * uGlitch * step(.55, h(vec2(floor(vUv.y * 15.), t)));
      float geser = .022 * rusak + .016 * uGlitch;
      vec2 k = vec2(geser, 0.);
      vec3 f = vec3(
        texture2D(uFoto, uPotong.xy + (u + k) * uPotong.zw).r,
        texture2D(uFoto, uPotong.xy + u * uPotong.zw).g,
        texture2D(uFoto, uPotong.xy + (u - k) * uPotong.zw).b);
      f *= 1.12;
      w = mix(statis, f, smoothstep(.12, .82, jelas) * uAda);
      // makin lama makin sering mukanya nembus katanya
      w = mix(w, texture2D(uKata, vec2(u.x, vUv.y)).rgb * 1.4 + statis * .2, uAmuk * step(uTembus, h(vec2(floor(uWaktu * 2.6), benih))));
    #endif
    w *= 1. - (.16 * (1. - jelas * .75)) * step(.5, fract(vUv.y * 112.));
    float r = retak(vUv, floor(benih * 13.)) * (1. - smoothstep(.45, .95, jelas));
    w = mix(w, vec3(.01, .01, .025), min(r, 1.) * .9);
    w *= hidup * mix(1. - dot(vUv - .5, vUv - .5) * 1.1, 1., jelas * .7) * uTerang * (1. - .985 * uSunyi);
    w += vec3(.012, .011, .028);
    gl_FragColor = vec4(mix(w * tepi, uLatar, vKabut), 1.);
    #include <colorspace_fragment>
  }`;

function gambarUji(nomor) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const x = c.getContext('2d');
  ['#b9b6c6', '#b8a94e', '#4ea7a5', '#4f9a5c', '#94508f', '#a3484c', '#3f479c'].forEach((w, i) => { x.fillStyle = w; x.fillRect(i * 512 / 7, 0, 75, 384); });
  x.fillStyle = '#100d24'; x.fillRect(0, 262, 512, 122);
  x.fillStyle = '#f4f0ff'; x.font = '600 34px monospace'; x.textAlign = 'center';
  x.fillText('BELUM ADA FOTO', 256, 316); x.font = '26px monospace'; x.fillText('SLOT ' + String(nomor).padStart(2, '0'), 256, 352);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function gambarKata(kata) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const x = c.getContext('2d');
  x.fillStyle = '#5c0716'; x.fillRect(0, 0, 512, 384);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '900 100px Arial, sans-serif';
  const ukuran = Math.min(230, (100 * 450) / x.measureText(kata).width);
  x.font = `900 ${ukuran}px Arial, sans-serif`; x.fillText(kata, 256, 200);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Kecilkan foto sebelum masuk GPU: foto HP 4000px bisa makan puluhan MB per lembar.
function muatFoto(src, maks) {
  return new Promise((ok, gagal) => {
    const im = new Image();
    im.onload = () => {
      const s = Math.min(1, maks / Math.max(im.naturalWidth, im.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
      ok(t);
    };
    im.onerror = () => gagal(new Error('Foto gagal dimuat: ' + src));
    im.src = src;
  });
}
function potongan(tex, aspek, [fx, fy]) {
  const a = tex.image.width / tex.image.height;
  const w = a > aspek ? aspek / a : 1, h = a > aspek ? 1 : a / aspek;
  const x = Math.min(1 - w, Math.max(0, fx - w / 2)), y = Math.min(1 - h, Math.max(0, 1 - fy - h / 2));
  return [x, y, w, h];
}

// potong manual: [kiri, atas, lebar], tinggi ngikut aspek layar
function potongManual(tex, aspek, [kiri, atas, lebar]) {
  const h = Math.min(1 - atas, (lebar * tex.image.width) / tex.image.height / aspek);
  return [kiri, 1 - atas - h, lebar, h];
}

/* ---------- glitch layar penuh ---------- */
const FRAG_AKHIR = `
  precision highp float;
  uniform sampler2D uGambar; uniform float uWaktu, uGlitch, uKuat, uTenang, uAmuk; uniform vec2 uUkuran;
  varying vec2 vUv;
  float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  void main() {
    vec2 u = vUv; float g = uGlitch, t = floor(uWaktu * mix(14., 7., step(.5, uAmuk)));
    // pita tracking VHS yang merayap naik
    float pos = fract(uWaktu * .07) * 1.3 - .15, pita = exp(-pow((u.y - pos) * 26., 2.)) * uKuat * (1. - .9 * uTenang);
    u.x += pita * (.012 + .03 * (h(vec2(floor(u.y * 190.), t)) - .5));
    // gambar sobek per baris, tebal-tipisnya acak
    float b1 = floor(u.y * (7. + 9. * h(vec2(t, 1.)))), b2 = floor(u.y * 46.);
    u.x += (h(vec2(b1, t)) - .5) * .26 * g * step(1. - g * .55, h(vec2(b1, t + 3.)));
    u.x += (h(vec2(b2, t)) - .5) * .07 * g * step(1. - g * .5, h(vec2(b2, t + 7.)));
    // blok gambar yang nyasar
    vec2 sel = floor(vUv * vec2(9., 9. * uUkuran.y / uUkuran.x));
    float blok = step(1. - g * .13, h(sel + t));
    u += blok * (vec2(h(sel + t + 1.), h(sel + t + 2.)) - .5) * .22;
    vec2 c = vUv - .5;
    vec2 pecah = vec2(.0011 * uKuat + .013 * g + pita * .006, 0.) + c * dot(c, c) * .008 * uKuat;
    vec3 w = vec3(texture2D(uGambar, u + pecah).r, texture2D(uGambar, u).g, texture2D(uGambar, u - pecah).b);
    // pendar layar TV
    vec3 pendar = textureLod(uGambar, u, 3.).rgb * .3 + textureLod(uGambar, u, 4.5).rgb * .4 + textureLod(uGambar, u, 6.).rgb * .4;
    w += pendar * vec3(.42, .45, .55);
    float terang = max(w.r, max(w.g, w.b));
    w = mix(w, w.brg * 1.25, blok * step(.5, h(sel + t + 5.)) * smoothstep(.02, .12, terang));
    float bintik = h(floor(vUv * uUkuran / 2.) + mod(t * 13.7, 251.));
    w *= 1. + (bintik - .5) * (.55 * uKuat * (1. - .7 * uTenang) + .8 * g);
    w += pita * step(.9, bintik) * .16;
    w *= 1. - .1 * uKuat * step(.5, fract(vUv.y * uUkuran.y / 4.));
    w *= mix(vec3(1.), vec3(1.3, .72, .82), uAmuk); // merahnya tetap, nggak berkedip
    w *= 1. - dot(c, c) * .75;
    gl_FragColor = vec4(max(w, 0.), 1.);
    #include <colorspace_fragment>
  }`;

/* ---------- suara semut TV ---------- */
function buatSuara() {
  let ac, gain, nyala = false;
  return {
    set(v) {
      nyala = v;
      if (v && !ac) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        ac = new AC();
        const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const s = ac.createBufferSource(); s.buffer = buf; s.loop = true;
        const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.5;
        gain = ac.createGain(); gain.gain.value = 0;
        s.connect(f).connect(gain).connect(ac.destination); s.start();
      }
      if (v) ac?.resume(); else if (gain) gain.gain.setTargetAtTime(0, ac.currentTime, 0.1);
    },
    // Makin dekat makin berisik, lalu senyap begitu fotonya muncul.
    atur(jelas, amuk = 0, sunyi = 0) { if (ac && nyala) gain.gain.setTargetAtTime((0.012 + 0.05 * Math.sin(Math.PI * Math.min(1, jelas)) + 0.1 * amuk) * (1 - sunyi), ac.currentTime, sunyi > 0.5 ? 0.015 : 0.12); },
    // letupan pendek waktu gambar sobek
    letup(kuat) {
      if (!ac || !nyala) return;
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sawtooth';
      for (let i = 0; i < 6; i++) o.frequency.setValueAtTime(60 + Math.random() * 900, t + i * 0.035);
      g.gain.setValueAtTime(0.028 * kuat, t);
      for (let i = 1; i < 6; i++) g.gain.setValueAtTime(Math.random() < 0.4 ? 0 : 0.028 * kuat, t + i * 0.035);
      g.gain.setValueAtTime(0, t + 0.21);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.22);
      gain.gain.setValueAtTime(0.07 * kuat, t);
    },
    jeda(v) { if (ac) v ? ac.suspend() : nyala && ac.resume(); },
    buang() { ac?.close(); },
  };
}

/* ================= TUR ================= */
export function buatTur(kanvas, { foto: daftar, distraksi, akhir, onPindah, onJelas, onKetuk, onFase }) {
  const foto = [...daftar, distraksi]; // Distraksi = TV terakhir sebelum dinding
  const sentuh = matchMedia('(hover: none)').matches;
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas: kanvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, sentuh ? 1.75 : 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(LATAR);
  scene.fog = new THREE.FogExp2(LATAR, 0.062);
  const kamera = new THREE.PerspectiveCamera(60, 1, 0.05, 90);
  const R = acak(2024);
  const n = foto.length;

  const gTV = bentukTV(), gLayar = bentukLayar(), gAntena = bentukAntena();
  const kosong = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); kosong.needsUpdate = true;
  const glitch = { value: 0 }, bocor = { value: kosong };
  const amuk = { value: 0 }, sunyi = { value: 0 }, kata = { value: gambarKata(distraksi.kata) };
  const waktu = { value: 0 }, latar = { value: new THREE.Color(LATAR) };
  const bahanLayar = (massal, u = {}, kabut = 0.062) => new THREE.ShaderMaterial({
    defines: massal ? { MASSAL: 1 } : {},
    vertexShader: 'uniform float uKabut;' + VERT, fragmentShader: FRAG,
    uniforms: { uWaktu: waktu, uLatar: latar, uGlitch: glitch, uFoto: bocor, uKata: kata, uAmuk: massal ? amuk : { value: 0 }, uSunyi: sunyi, uKabut: { value: kabut }, uJelas: { value: 0 }, uTerang: { value: 1 }, ...u },
  });

  /* ----- susun posisi semua TV ----- */
  const badan = []; // { m, warna, hidup, layar }
  const antena = [];
  const WARNA = ['#8b7f94', '#6f6a86', '#a08c7c', '#5d5a78', '#7f8794', '#94707a'];
  const taruh = (x, y, z, yaw, { skala = 1, miring = 0, layar = true, hidup, ant = false } = {}) => {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, miring, 'YXZ')), new THREE.Vector3(skala, skala, skala));
    badan.push({ m, warna: WARNA[Math.floor(R() * WARNA.length)], hidup: hidup ?? (R() < 0.62 ? 0.35 + R() * 0.55 : 0), layar });
    if (ant) antena.push(m);
    return m;
  };

  const utama = foto.map((f, i) => {
    const sisi = i % 2 ? -1 : 1, x = 2 * sisi, z = -i * JARAK_TV, yaw = -0.6 * sisi, tumpuk = i % 3 !== 2;
    const y = TV.h / 2 + 0.045;
    if (tumpuk) taruh(x + 0.05 * sisi, y, z - 0.05, yaw + (R() - 0.5) * 0.3);
    const m = taruh(x, tumpuk ? y + TV.h + 0.045 : y, z, yaw, { miring: (R() - 0.5) * 0.05, layar: false, ant: tumpuk });
    return { m, f };
  });
  const zUjung = -(n - 1) * JARAK_TV;
  const zDinding = zUjung - 15;
  // tumpukan TV pengisi di kiri-kanan lorong
  for (let z = 4; z > zDinding + 1; z -= 1.9) for (const sisi of [-1, 1]) {
    for (const kolom of [0, 1]) {
      const x = sisi * (3.75 + kolom * 1.75 + R() * 0.4), zz = z + (R() - 0.5) * 0.7, tinggi = Math.floor(R() * 3.3) + (kolom ? 1 : 0);
      let y = 0;
      for (let k = 0; k < tinggi; k++) {
        const s = 0.72 + R() * 0.3; y += (TV.h * s) / 2 + 0.045 * s;
        taruh(x + (R() - 0.5) * 0.15, y, zz, -sisi * (0.75 + (R() - 0.5) * 0.8), { skala: s, ant: k === tinggi - 1 && R() < 0.4 });
        y += (TV.h * s) / 2;
      }
    }
  }
  // satu-dua yang jatuh terguling di lantai
  for (let i = 0; i < n; i++) if (i % 2 === 0) taruh(-2.5 * (i % 4 ? -1 : 1) , 0.72, -i * JARAK_TV - 2.6, (i % 4 ? -1 : 1) * 0.9, { skala: 0.8, miring: 1.45 });
  // dinding akhir: 3 x 4 TV
  const KOL = 3, BAR = 4, dinding = [];
  for (let b = 0; b < BAR; b++) for (let k = 0; k < KOL; k++) {
    const m = taruh((k - 1) * (TV.w + 0.02), TV.h / 2 + 0.05 + b * (TV.h + 0.03), zDinding + (R() - 0.5) * 0.06, (R() - 0.5) * 0.03, { layar: false, ant: b === BAR - 1 && k !== 1 });
    dinding.push({ m, k, b });
  }
  const tengahDinding = new THREE.Vector3(0, 0.05 + (BAR * (TV.h + 0.03)) / 2, zDinding + 0.5);

  /* ----- mesh (di-instance: ratusan TV, cuma beberapa draw call) ----- */
  const bBadan = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.05 });
  const dunia = new THREE.Group();
  const iBadan = new THREE.InstancedMesh(gTV, bBadan, badan.length);
  badan.forEach((t, i) => { iBadan.setMatrixAt(i, t.m); iBadan.setColorAt(i, new THREE.Color(t.warna)); });
  const pengisi = badan.filter((t) => t.layar);
  const gLayarMassal = gLayar.clone();
  gLayarMassal.setAttribute('aAcak', new THREE.InstancedBufferAttribute(new Float32Array(pengisi.flatMap((t) => [R(), t.hidup])), 2));
  const iLayar = new THREE.InstancedMesh(gLayarMassal, bahanLayar(true), pengisi.length);
  pengisi.forEach((t, i) => iLayar.setMatrixAt(i, t.m));
  const iAntena = new THREE.InstancedMesh(gAntena, bBadan, antena.length);
  antena.forEach((m, i) => iAntena.setMatrixAt(i, m));
  for (const o of [iBadan, iLayar, iAntena]) { o.frustumCulled = false; dunia.add(o); }

  const layarFoto = [];
  const tambahLayar = (m, u, idx, kabut) => {
    const o = new THREE.Mesh(gLayar, bahanLayar(false, { uFoto: { value: kosong }, uPotong: { value: new THREE.Vector4(0, 0, 1, 1) }, uBenih: { value: R() * 90 }, uAda: { value: 0 }, uTembus: { value: 0 }, ...u }, kabut));
    o.matrixAutoUpdate = false; o.matrix.copy(m); o.userData.i = idx; dunia.add(o); layarFoto.push(o);
    return o;
  };
  // TV Distraksi tetap nyala waktu semuanya senyap
  utama.forEach((t, i) => { t.layar = tambahLayar(t.m, i === n - 1 ? { uSunyi: { value: 0 } } : {}, i, 0.062); });
  dinding.forEach((t) => { t.layar = tambahLayar(t.m, {}, n, 0.03); });
  scene.add(dunia);

  // lantai basah: dunia dicerminkan, ditutup lantai setengah tembus
  const cermin = new THREE.Group(); cermin.scale.y = -1;
  dunia.children.forEach((o) => {
    let c;
    if (o.isInstancedMesh) { c = new THREE.InstancedMesh(o.geometry, o.material, o.count); c.instanceMatrix = o.instanceMatrix; c.instanceColor = o.instanceColor; c.frustumCulled = false; }
    else { c = new THREE.Mesh(o.geometry, o.material); c.matrixAutoUpdate = false; c.matrix.copy(o.matrix); }
    cermin.add(c);
  });
  scene.add(cermin);
  const lantai = new THREE.Mesh(new THREE.PlaneGeometry(60, 120).rotateX(-Math.PI / 2).translate(0, 0, -30), new THREE.MeshBasicMaterial({ color: '#0b0922', transparent: true, opacity: 0.8 }));
  scene.add(lantai);

  // kabel berserakan
  const kabel = [];
  for (let i = 0; i < 16; i++) {
    const z = 3 - R() * (3 - zDinding), s = R() < 0.5 ? -1 : 1, p = [];
    for (let k = 0; k < 6; k++) p.push(new THREE.Vector3(s * (4 - k * 1.3) + (R() - 0.5), 0.02, z + (R() - 0.5) * 2.4));
    kabel.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 36, 0.016, 5));
  }
  scene.add(new THREE.Mesh(mergeGeometries(kabel), new THREE.MeshStandardMaterial({ color: '#1b1730', roughness: 0.5 })));

  // debu
  const gd = new THREE.BufferGeometry(), pd = new Float32Array(260 * 3);
  for (let i = 0; i < 260; i++) { pd[i * 3] = (R() - 0.5) * 9; pd[i * 3 + 1] = R() * 4.5; pd[i * 3 + 2] = 5 + R() * (zDinding - 5); }
  gd.setAttribute('position', new THREE.BufferAttribute(pd, 3));
  scene.add(new THREE.Points(gd, new THREE.PointsMaterial({ color: '#b8b2ff', size: 0.018, transparent: true, opacity: 0.5, depthWrite: false })));

  scene.add(new THREE.HemisphereLight('#a19bdc', '#241c58', 1.9));
  const lampu = new THREE.PointLight('#aebcff', 9, 9, 1.6); scene.add(lampu);
  const hangat = new THREE.PointLight('#ffb469', 30, 16, 1.4); hangat.position.set(0, 5.6, zDinding + 3); scene.add(hangat);

  // hasil render masuk ke tekstur dulu, baru dirusak di layar penuh
  const sasaran = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: sentuh ? 2 : 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const bahanAkhir = new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FRAG_AKHIR, depthTest: false, depthWrite: false,
    uniforms: { uGambar: { value: sasaran.texture }, uWaktu: waktu, uGlitch: glitch, uKuat: { value: diam ? 0 : 1 }, uTenang: { value: 0 }, uAmuk: amuk, uUkuran: { value: new THREE.Vector2(1, 1) } },
  });
  const layarAkhir = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bahanAkhir); layarAkhir.frustumCulled = false;
  const adeganAkhir = new THREE.Scene(); adeganAkhir.add(layarAkhir);

  /* ----- foto ----- */
  let mati = false;
  const tekstur = [];
  const aspek = TV.layarW / TV.layarH;
  const pasang = (layar, tex, pot) => { layar.material.uniforms.uFoto.value = tex; layar.material.uniforms.uPotong.value.set(...pot); layar.material.uniforms.uAda.value = 1; };
  utama.forEach(({ f, layar }, i) => {
    const uji = () => { const t = gambarUji(i + 1); tekstur.push(t); pasang(layar, t, [0, 0, 1, 1]); };
    if (!f.src) return uji();
    muatFoto(f.src, 1024).then((t) => { if (mati) return t.dispose(); tekstur.push(t); pasang(layar, t, f.potong ? potongManual(t, aspek, f.potong) : potongan(t, aspek, f.fokus || [0.5, 0.5])); })
      .catch((e) => { console.error(e); if (!mati) uji(); });
  });
  muatFoto(akhir.src, 1280).then((t) => {
    if (mati) return t.dispose();
    tekstur.push(t); bocor.value = t;
    // potongan disambung layar ke layar (bingkai TV dilewati), jadi nggak ada muka yang hilang di balik bingkai
    const asp = (KOL * TV.layarW) / (BAR * TV.layarH);
    const [x, y, w, h] = akhir.potong ? potongManual(t, asp, akhir.potong) : potongan(t, asp, akhir.fokus || [0.5, 0.5]);
    dinding.forEach((d) => pasang(d.layar, t, [x + (d.k / KOL) * w, y + (d.b / BAR) * h, w / KOL, h / BAR]));
  }).catch((e) => console.error(e));

  /* ----- jalur kamera: titik 0 = pintu, 1..n = TV, n+1 = dinding ----- */
  const M = n + 1;
  let jalur, arah, jarak = [];
  const zoom = { pas: 1, rapat: 1 }; // jarak ke layar: pas = layar penuh satu lebar, rapat = masuk ke dalam layar
  function ukur() {
    const w = kanvas.clientWidth || innerWidth, h = kanvas.clientHeight || innerHeight, a = w / h;
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(bahanAkhir.uniforms.uUkuran.value);
    sasaran.setSize(bahanAkhir.uniforms.uUkuran.value.x, bahanAkhir.uniforms.uUkuran.value.y);
    bahanAkhir.uniforms.uUkuran.value.divideScalar(renderer.getPixelRatio() / 1.5);
    kamera.aspect = a; kamera.fov = a < 0.8 ? 60 : 50;
    kamera.setViewOffset(w, h, 0, h * (a < 0.8 ? 0.07 : 0.09), w, h);
    const tv = Math.tan((kamera.fov * Math.PI) / 360), th = tv * a;
    const pas = (lebar, tinggi, isi) => Math.max(lebar / 2 / th, tinggi / 2 / tv / isi);
    const dTV = Math.min(3.3, Math.max(1.8, pas(1.42, 0.95, 0.62)));
    zoom.pas = Math.min(dTV, pas(TV.layarW * 1.06, TV.layarH, 0.62));
    zoom.rapat = Math.min(zoom.pas, a < 0.8 ? 0.85 : 0.55);
    const dDinding = Math.min(11, pas(KOL * TV.w + 0.2, BAR * TV.h, 0.74));
    const titik = [new THREE.Vector3(0, MATA + 0.1, 6.5)], tengah = [];
    arah = [new THREE.Vector3(0, -0.02, -1)]; jarak = [1];
    utama.forEach(({ m }) => {
      const c = new THREE.Vector3(TV.layarX, 0, TV.layarZ).applyMatrix4(m), nor = new THREE.Vector3(0, 0, 1).transformDirection(m);
      const p = c.clone().addScaledVector(nor, dTV); p.y = THREE.MathUtils.lerp(c.y, MATA, 0.35);
      titik.push(p); arah.push(c.clone().sub(p).normalize()); jarak.push(dTV);
      tengah.push(new THREE.Vector3(0, MATA, c.z - 0.6));
    });
    titik.push(new THREE.Vector3(0, THREE.MathUtils.lerp(tengahDinding.y, MATA, 0.3), tengahDinding.z + dDinding));
    arah.push(tengahDinding.clone().sub(titik[M]).normalize()); jarak.push(dDinding);
    // sisipkan titik tengah lorong di antara dua TV biar kamera nggak nabrak
    const semua = [];
    titik.forEach((p, i) => { semua.push(p); if (i < M) semua.push(i === 0 ? p.clone().lerp(titik[1], 0.5).setX(0) : tengah[i - 1]); });
    jalur = new THREE.CatmullRomCurve3(semua, false, 'centripetal');
    kamera.updateProjectionMatrix();
  }
  ukur();

  /* ----- kendali ----- */
  let kini = 0, tuju = 0, terkunci = true, seret = null, tengok = 0, tengokTuju = 0, terakhir = 0, posisi = -1, jelasLama = false;
  const batas = (v) => Math.min(M, Math.max(0, v));
  const sinar = new THREE.Raycaster(), tikus = new THREE.Vector2();
  const ke = (v) => { tuju = batas(v); terakhir = 0; };
  const turun = (e) => { if (terkunci || seret) return; seret = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, mulai: tuju, gerak: false }; kanvas.setPointerCapture?.(e.pointerId); };
  const geser = (e) => {
    if (!seret || e.pointerId !== seret.id) return;
    if (Math.hypot(e.clientX - seret.x0, e.clientY - seret.y0) > 8) seret.gerak = true;
    if (!seret.gerak) return;
    tuju = batas(tuju + ((seret.y - e.clientY) / innerHeight) * 2.2);
    tengokTuju = THREE.MathUtils.clamp(tengokTuju + ((e.clientX - seret.x) / innerWidth) * 1.3, -0.6, 0.6);
    seret.x = e.clientX; seret.y = e.clientY; terakhir = performance.now();
  };
  const naik = (e) => {
    if (!seret || e.pointerId !== seret.id) return;
    const s = seret; seret = null; tengokTuju = 0;
    if (e.type === 'pointercancel') return;
    if (s.gerak) {
      // usapan pendek tetap maju satu TV
      const d = tuju - s.mulai; if (Math.abs(d) > 0.12 && Math.abs(d) < 0.5) tuju = batas(Math.round(s.mulai) + Math.sign(d));
      return;
    }
    const k = kanvas.getBoundingClientRect();
    tikus.set(((e.clientX - k.left) / k.width) * 2 - 1, -((e.clientY - k.top) / k.height) * 2 + 1);
    sinar.setFromCamera(tikus, kamera);
    const kena = sinar.intersectObjects(layarFoto, false)[0]; if (!kena) return;
    const i = kena.object.userData.i;
    if (Math.abs(kini - (i + 1)) < 0.15) onKetuk(i); else ke(i + 1);
  };
  const roda = (e) => { e.preventDefault(); if (terkunci) return; tuju = batas(tuju + THREE.MathUtils.clamp(e.deltaY * (e.deltaMode === 1 ? 30 : 1), -160, 160) / 520); terakhir = performance.now(); };
  const tombol = (e) => {
    if (terkunci) return;
    if (['ArrowUp', 'ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); ke(Math.round(tuju) + 1); }
    if (['ArrowDown', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); ke(Math.round(tuju) - 1); }
  };
  kanvas.addEventListener('pointerdown', turun); kanvas.addEventListener('pointermove', geser);
  kanvas.addEventListener('pointerup', naik); kanvas.addEventListener('pointercancel', naik);
  kanvas.addEventListener('wheel', roda, { passive: false }); addEventListener('keydown', tombol); addEventListener('resize', ukur);

  /* ----- loop ----- */
  const suara = buatSuara();
  const v = new THREE.Vector3(), d = new THREE.Vector3(), depan = new THREE.Vector3(0, -0.03, -1), mata = new THREE.Vector3(), posLampu = new THREE.Vector3();
  // glitch datang dalam letupan pendek: acak tiap beberapa detik, dan selalu waktu pindah saluran.
  // Yang digeser posisi dan warna, bukan terang-gelap satu layar, biar nggak jadi kedipan strobo.
  let letupan = 0, sisaLetup = 0, durasi = 1, berikut = 2.5;
  const letup = (kuat, lamanya) => { if (diam) return; letupan = kuat; sisaLetup = durasi = lamanya; suara.letup(kuat); };
  /* ----- Distraksi: putus -> berusaha benci -> senyap -> nggak bisa ----- */
  const D = n, T_BENCI = 2.4, T_SENYAP = 8, T_NGGAK_BISA = 9.3; // detik sejak berhenti di TV-nya
  let jam = 0, fase = -1, jedaLetup = 0;
  const uD = utama[n - 1].layar.material.uniforms, warnaLampu = new THREE.Color('#aebcff'), biru = new THREE.Color('#aebcff'), merah = new THREE.Color('#ff3b52');
  function distraksiJalan(dt) {
    const jauh = Math.abs(kini - D);
    if (jauh < 0.12) jam += dt; else if (jauh > 0.75) jam = 0;
    const dekat = 1 - halus(0.3, 0.8, jauh);
    const lewat = jam >= T_SENYAP;
    const isi = lewat ? 0 : dekat * (0.45 + 0.55 * halus(0, T_BENCI, jam));
    amuk.value = isi;
    sunyi.value = lewat ? 1 - halus(0.12, 0.6, jauh) : 0;
    uD.uAmuk.value = lewat ? 0 : dekat * halus(T_BENCI - 0.6, T_BENCI, jam);
    uD.uTembus.value = 0.15 + 0.6 * halus(T_BENCI, T_SENYAP, jam);
    uD.uTerang.value = lewat ? halus(T_SENYAP + 0.9, T_NGGAK_BISA + 0.5, jam) : 1;
    uD.uJelas.value = lewat ? 1 - halus(0.3, 0.7, jauh) : dekat * 0.6;
    const f = jauh > 0.3 ? -1 : jam < T_BENCI ? 0 : jam < T_SENYAP ? 1 : jam < T_NGGAK_BISA ? -1 : 2;
    if (f !== fase) { fase = f; onFase(f); }
    if (isi > 0.6 && (jedaLetup -= dt) < 0) { jedaLetup = 0.25 + Math.random() * 0.5; suara.letup(0.9); }
    if (lewat) { sisaLetup = 0; berikut = Math.max(berikut, 2); }
    warnaLampu.copy(biru).lerp(merah, isi);
    return lewat ? 1 - halus(0.1, 0.5, jauh) : 0;
  }
  // zoom: makin lama berhenti di depan TV, makin ditarik masuk ke layarnya
  let maju = 0, diamDi = 0;
  function zoomJalan(dt) {
    const k = Math.round(kini), jauh = Math.abs(kini - k), adaTV = k >= 1 && k <= n;
    diamDi = adaTV && jauh < 0.12 ? diamDi + dt : 0;
    let target = 0, laju = 1.1;
    if (diamDi > 0.3) target = jarak[k] - zoom.pas;
    if (k === D && diamDi > 0) {
      if (jam > T_BENCI && jam < T_SENYAP) { target = jarak[k] - THREE.MathUtils.lerp(zoom.pas, zoom.rapat, halus(T_BENCI, T_SENYAP - 0.4, jam)); laju = 3; }
      if (jam >= T_SENYAP) laju = 7; // mundur waktu layar gelap, jadi nggak kelihatan
    }
    if (diamDi === 0) laju = 3.5;
    maju += (target - maju) * (1 - Math.exp(-dt * laju));
    if (adaTV) kamera.position.addScaledVector(arah[k], maju * (1 - halus(0.02, 0.42, jauh)));
  }
  let raf = 0, lama = performance.now();
  if (process.env.NODE_ENV !== 'production') window.__tur = { lompat: (x) => { kini = tuju = batas(x); gambar(performance.now()); return renderer.info.render; }, letup, status: () => ({ kini, tuju, terkunci }), simulasi: (detik) => { const t0 = Date.now(); let t = performance.now(); lama = t; for (let i = 0; i < detik * 60; i++) gambar((t += 1000 / 60)); lama = performance.now(); return { kini, tuju, msPerFrame: (Date.now() - t0) / (detik * 60) }; } };
  function gambar(now) {
    const dt = Math.min(0.05, (now - lama) / 1000); lama = now;
    waktu.value = diam ? 1 : (now / 1000) % 600;
    if (!seret && now - terakhir > 350) tuju += (Math.round(tuju) - tuju) * (1 - Math.exp(-dt * 8));
    // batasi kecepatan biar rasanya jalan kaki, bukan teleport
    const beda = tuju - kini, langkahMaks = dt * Math.max(0.75, Math.abs(beda) * 0.9);
    kini += diam ? beda : THREE.MathUtils.clamp(beda * (1 - Math.exp(-dt * 2.8)), -langkahMaks, langkahMaks);
    tengok += (tengokTuju - tengok) * (1 - Math.exp(-dt * 6));

    const tenangD = distraksiJalan(dt);
    jalur.getPoint(kini / M, kamera.position);
    if (!diam) zoomJalan(dt);
    const i = Math.min(M - 1, Math.floor(kini)), f = kini - i;
    const a = 1 - halus(0, 0.36, f), b = i === M - 1 ? halus(0.3, 1, f) : halus(0.5, 1, f);
    d.set(0, 0, 0).addScaledVector(arah[i], a).addScaledVector(arah[i + 1], b).addScaledVector(depan, Math.max(0, 1 - a - b)).normalize();
    if (!diam) { const jalan = Math.min(1, Math.abs(beda) * 3); kamera.position.y += Math.sin(kini * 17) * 0.018 * jalan + Math.sin(now / 1700) * 0.006; }
    kamera.lookAt(v.copy(kamera.position).add(d)); kamera.rotateY(tengok);

    const kelip = diam ? 1 : 0.86 + 0.14 * Math.sin(now * 0.021) * Math.sin(now * 0.0137);
    berikut -= dt; if (berikut < 0) { berikut = 3 + Math.random() * 5; letup(0.3 + Math.random() * 0.35, 0.16 + Math.random() * 0.25); }
    sisaLetup = Math.max(0, sisaLetup - dt);
    glitch.value = diam ? 0 : Math.max(letupan * Math.sqrt(sisaLetup / durasi), Math.min(0.16, Math.abs(beda) * 0.2) * (1 - sunyi.value), amuk.value * (0.72 + 0.28 * Math.sin(now * 0.0031) * Math.sin(now * 0.0047)));
    let puncak = 0;
    utama.forEach((t, k) => {
      if (k === n - 1) return; // diatur distraksiJalan
      const j = 1 - halus(0.1, 0.62, Math.abs(kini - (k + 1)));
      t.layar.material.uniforms.uJelas.value = j; puncak = Math.max(puncak, j);
    });
    dinding.forEach((t, k) => {
      // layar dinding nyala satu-satu, nggak serentak
      const tunda = ((k * 5) % 12) / 12 * 0.32;
      const j = halus(0.52 + tunda, 0.68 + tunda, kini - (M - 1));
      t.layar.material.uniforms.uJelas.value = j; puncak = Math.max(puncak, j);
    });
    const dekat = Math.min(n - 1, Math.max(0, Math.round(kini) - 1));
    posLampu.set(TV.layarX, 0, 1.25).applyMatrix4(utama[dekat].m);
    lampu.position.lerp(posLampu, 1 - Math.exp(-dt * 5)); lampu.intensity = 13 * kelip * (1 - 0.8 * sunyi.value); lampu.color.copy(warnaLampu); hangat.intensity = 30 * (1 - 0.95 * Math.max(sunyi.value, amuk.value));
    puncak = Math.max(puncak, tenangD);
    suara.atur(puncak, amuk.value, sunyi.value); bahanAkhir.uniforms.uTenang.value = puncak;

    const p = Math.round(kini); if (p !== posisi) { if (posisi >= 0) letup(1, 0.45); posisi = p; onPindah(p); }
    const j = p > 0 && Math.abs(kini - p) < 0.12; if (j !== jelasLama) { jelasLama = j; onJelas(j); }
    renderer.setRenderTarget(sasaran); renderer.render(scene, kamera);
    renderer.setRenderTarget(null); renderer.render(adeganAkhir, kamera);
  }
  // HP yang ngos-ngosan otomatis turun resolusinya, daripada patah-patah
  let hitung = 0, total = 0, sebelum = 0;
  const putar = (now) => {
    raf = requestAnimationFrame(putar);
    const d = now - sebelum; sebelum = now;
    if (d < 200) { total += d; if (++hitung === 90) { const pr = renderer.getPixelRatio(); if (total / 90 > 27 && pr > 1) { renderer.setPixelRatio(Math.max(1, pr * 0.8)); ukur(); } hitung = total = 0; } }
    gambar(now);
  };
  raf = requestAnimationFrame(putar);
  const sembunyi = () => { cancelAnimationFrame(raf); suara.jeda(document.hidden); if (!document.hidden) { lama = performance.now(); raf = requestAnimationFrame(putar); } };
  document.addEventListener('visibilitychange', sembunyi);

  return {
    ke,
    langkah: (s) => ke(Math.round(tuju) + s),
    kunci: (x) => { terkunci = x; if (x) { seret = null; tengokTuju = 0; } },
    suara: (x) => suara.set(x),
    buang() {
      mati = true; cancelAnimationFrame(raf); suara.buang();
      removeEventListener('keydown', tombol); removeEventListener('resize', ukur); document.removeEventListener('visibilitychange', sembunyi);
      kanvas.removeEventListener('pointerdown', turun); kanvas.removeEventListener('pointermove', geser); kanvas.removeEventListener('pointerup', naik); kanvas.removeEventListener('pointercancel', naik); kanvas.removeEventListener('wheel', roda);
      tekstur.forEach((t) => t.dispose()); kosong.dispose(); kata.value.dispose(); sasaran.dispose(); bahanAkhir.dispose(); layarAkhir.geometry.dispose();
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); if (o.isInstancedMesh) o.dispose(); });
      renderer.dispose();
    },
  };
}
