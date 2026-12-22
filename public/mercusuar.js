(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];
  var W = 1000, H = 3900, N = 16;

  /* =========================================================
     DATA BAB
     ========================================================= */
  var CH = [
    { t: 'Kapal yang karam', l: 'Sebuah kapal karam, tidak jauh dari mercusuar yang dulu menuntunnya.', c: ['#4a6fe0', '#101b55'], ic: 'wreck' },
    { t: 'Natal di GBK', l: 'Bando Santa yang kelap-kelip.', c: ['#2fae86', '#0f3b3c'], ic: 'tree' },
    { t: 'Doa yang dijawab', l: 'Setiap aku berdoa, nggak lama kamu muncul.', c: ['#8a7cf8', '#2b237a'], ic: 'bubble' },
    { t: 'Kita', l: 'Alibi kirim foto.', c: ['#2fb488', '#0d3a3a'], ic: 'phone' },
    { t: 'Hal-hal kecil', l: 'Hal-hal yang cuma aku yang tahu.', c: ['#ff9f72', '#8a2f55'], ic: 'sushi' },
    { t: 'Layak', l: 'Karena kamu layak.', c: ['#ff98bb', '#7a2a72'], ic: 'bouquet' },
    { t: 'Bahagia', l: 'Bahagiaku itu kamu.', c: ['#ff7a98', '#6e1f55'], ic: 'balloon' },
    { t: 'Jarak', l: 'Aku yang retak duluan.', c: ['#7276a8', '#202246'], ic: 'crack' },
    { t: 'Sunyi', l: 'Namamu masih berisik di kepalaku.', c: ['#5057a8', '#14163d'], ic: 'moon' },
    { t: 'Jeda', l: 'Titik-titik di ujung doa.', c: ['#f0a862', '#5a2a45'], ic: 'candle' },
    { t: 'Maaf dan terima kasih', l: 'Dua hal yang belum sempat kubilang dengan benar.', c: ['#ebb88f', '#6a3558'], ic: 'letter' },
    { t: 'Ujian', l: 'Mungkin ini ujian buat ngetes aku yaa.', c: ['#6474c0', '#1c2352'], ic: 'storm' },
    { t: 'Bintang', l: 'Semua bintang telah mengenali namamu.', c: ['#4247a8', '#0c0f3a'], ic: 'stars' },
    { t: 'Aman', l: 'Kamu nggak pernah sendirian.', c: ['#4bbccd', '#123a5e'], ic: 'umbrella' },
    { t: 'Tetap', l: 'Pintunya masih kebuka.', c: ['#86cfe8', '#22507e'], ic: 'boats' },
    { t: 'Fajar', l: 'Lampunya masih menyala.', c: ['#ffc59a', '#c0567e'], ic: 'lily' }
  ];
  var P = [[500, 3680], [250, 3470], [640, 3280], [330, 3090], [720, 2900], [280, 2710], [640, 2520], [380, 2330], [700, 2140], [300, 1950], [660, 1760], [340, 1570], [690, 1380], [330, 1190], [620, 1000], [450, 780]];
  var LH = [560, 550];

  /* =========================================================
     GAMBAR (SVG)
     ========================================================= */
  function starPts(cx, cy, r, n) { n = n || 5; var s = ''; for (var i = 0; i < n * 2; i++) { var a = Math.PI / n * i - Math.PI / 2, rr = i % 2 ? r * .45 : r; s += (cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1) + ' '; } return s; }
  function heart(cx, cy, s, fill) { return '<path transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')" d="M0 9 C-14 -2 -6 -12 0 -4.5 C6 -12 14 -2 0 9Z" fill="' + fill + '"/>'; }
  function flower(cx, cy, r, col) { var s = ''; for (var i = 0; i < 5; i++) { var a = i / 5 * Math.PI * 2; s += '<circle cx="' + (cx + Math.cos(a) * r * .8).toFixed(1) + '" cy="' + (cy + Math.sin(a) * r * .8).toFixed(1) + '" r="' + (r * .62).toFixed(1) + '" fill="' + col + '"/>'; } return s + '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * .45) + '" fill="#ffd27a"/>'; }
  function lilyF(cx, cy, s) {
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')"><ellipse cx="0" cy="6" rx="22" ry="7" fill="#2f8f6a"/><path d="M-3 6 L0 -1 L3 6Z" fill="#1d6b4e"/>' +
      '<path d="M0 -16 C-6 -8 -6 0 0 4 C6 0 6 -8 0 -16Z" fill="#fffaf0"/><path d="M-13 -6 C-10 1 -5 4 0 4 C-3 -1 -7 -4 -13 -6Z" fill="#fff0e6"/><path d="M13 -6 C10 1 5 4 0 4 C3 -1 7 -4 13 -6Z" fill="#fff0e6"/><circle cx="0" cy="0" r="2" fill="#ffd27a"/></g>';
  }
  function boat(cx, cy, s, flip) {
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + (flip ? -s : s) + ' ' + s + ')"><path d="M-22 0 H22 L14 12 H-14Z" fill="#f4f0ff"/><path d="M-2 0 V-26 L16 0Z" fill="#fff"/><path d="M-4 0 V-20 L-16 0Z" fill="#dcd6ff"/></g>';
  }
  function icon(k) {
    switch (k) {
      case 'wreck': return '<g transform="rotate(-16)"><path d="M-46 4 H46 L35 26 H-35Z" fill="#0b1030"/><rect x="-22" y="-7" width="28" height="11" rx="2" fill="#0b1030"/><path d="M-3 -6 V-46" stroke="#0b1030" stroke-width="4"/><path d="M0 -42 L28 -10 H0Z" fill="#cdd7ff" opacity=".9"/><path d="M-6 -36 L-24 -12 H-6Z" fill="#9fb0f0" opacity=".7"/><circle cx="32" cy="-2" r="3.5" fill="#ffd27a"/></g><g fill="none" stroke="#bfe3ff" stroke-width="2"><circle cx="30" cy="-36" r="4.5"/><circle cx="38" cy="-50" r="3"/><circle cx="31" cy="-60" r="2"/></g>';
      case 'tree': return '<path d="M0 -44 L-22 -14 H-11 L-30 12 H-15 L-36 38 H36 L15 12 H30 L11 -14 H22Z" fill="#4fdba3"/><path d="M0 -44 L-22 -14 H-11 L-30 12 H-15 L-36 38 H0Z" fill="#2fb383"/><rect x="-6" y="38" width="12" height="12" fill="#8a5a36"/><polygon points="' + starPts(0, -48, 11) + '" fill="#ffd27a"/>' +
        '<g><circle class="twl" cx="-10" cy="-18" r="3" fill="#ff8fb1"/><circle class="twl" cx="8" cy="-8" r="3" fill="#ffd27a"/><circle class="twl" cx="-16" cy="8" r="3" fill="#9fd8ff"/><circle class="twl" cx="14" cy="18" r="3" fill="#ff8fb1"/><circle class="twl" cx="-4" cy="26" r="3" fill="#ffd27a"/><circle class="twl" cx="22" cy="30" r="3" fill="#9fd8ff"/><circle class="twl" cx="-24" cy="30" r="3" fill="#fff"/></g>';
      case 'bubble': return '<path d="M-40 -32 H40 a12 12 0 0 1 12 12 V16 a12 12 0 0 1 -12 12 H-4 L-22 44 L-19 28 H-40 a12 12 0 0 1 -12 -12 V-20 a12 12 0 0 1 12 -12Z" fill="#f4f0ff"/>' + heart(0, -4, 2.2, '#ff6b9a') + '<polygon points="' + starPts(42, -44, 8, 4) + '" fill="#ffd27a"/><polygon points="' + starPts(-46, -42, 5, 4) + '" fill="#fff"/>';
      case 'phone': return '<rect x="-27" y="-48" width="54" height="96" rx="11" fill="#14163a"/><rect x="-22" y="-40" width="44" height="80" rx="5" fill="#0d2f2a"/><rect x="-6" y="-31" width="25" height="28" rx="5" fill="#2bb673"/><rect x="-3" y="-28" width="19" height="17" rx="2" fill="#ffb3c7"/><path d="M3 -8 l2 2 l4 -4 M8 -8 l2 2 l4 -4" stroke="#53bdeb" stroke-width="1.6" fill="none"/><rect x="-17" y="2" width="24" height="10" rx="5" fill="#2a4a52"/><rect x="-17" y="16" width="16" height="10" rx="5" fill="#2a4a52"/>' + heart(30, -44, 1.3, '#ff8fb1');
      case 'sushi': return '<ellipse cx="0" cy="20" rx="50" ry="17" fill="#f2f4ff"/><ellipse cx="0" cy="18" rx="42" ry="12" fill="#dfe4ff"/><g><rect x="-38" y="2" width="32" height="16" rx="8" fill="#fffaf0"/><rect x="-40" y="-6" width="36" height="12" rx="6" fill="#ff8a5c"/><path d="M-32 -5 l-4 10 M-24 -5 l-4 10 M-16 -5 l-4 10" stroke="#ffd6c2" stroke-width="1.6"/></g><g><rect x="6" y="2" width="32" height="16" rx="8" fill="#fffaf0"/><rect x="4" y="-6" width="36" height="12" rx="6" fill="#ff8a5c"/><path d="M12 -5 l-4 10 M20 -5 l-4 10 M28 -5 l-4 10" stroke="#ffd6c2" stroke-width="1.6"/></g><path d="M-46 -26 L30 -40 M-44 -20 L32 -32" stroke="#c98a4a" stroke-width="3.5" stroke-linecap="round"/>';
      case 'straw': return '<path d="M0 -26 C-26 -30 -40 -6 -30 16 C-22 34 -8 44 0 46 C8 44 22 34 30 16 C40 -6 26 -30 0 -26Z" fill="#ff4f6d"/><path d="M0 -26 C-26 -30 -40 -6 -30 16 C-22 34 -8 44 0 46 C-10 30 -16 0 0 -26Z" fill="#e63a5a"/>' +
        '<g fill="#ffe08a">' + [[-14, -8], [6, -12], [18, 2], [-4, 6], [-18, 14], [10, 18], [0, 30], [-10, 26], [20, 20]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="1.6" ry="2.4"/>'; }).join('') + '</g>' +
        '<path d="M0 -26 L-18 -38 L-6 -30 L-10 -46 L0 -32 L10 -46 L6 -30 L18 -38Z" fill="#3fbf7f"/><path d="M0 -32 V-48" stroke="#2fa36c" stroke-width="3" stroke-linecap="round"/>';
      case 'dimsum': return '<ellipse cx="0" cy="24" rx="50" ry="14" fill="#c98a4a"/><path d="M-50 10 H50 V24 A50 14 0 0 1 -50 24Z" fill="#d99b5a"/><path d="M-50 14 H50 M-50 19 H50" stroke="#b97a3c" stroke-width="1.5"/><ellipse cx="0" cy="10" rx="50" ry="13" fill="#e8b27a"/>' +
        [-24, 0, 24].map(function (x, i) { return '<g transform="translate(' + x + ' ' + (i === 1 ? -6 : 2) + ')"><path d="M-15 8 C-17 -8 -6 -16 0 -16 C6 -16 17 -8 15 8Z" fill="#fff7ea"/><path d="M-6 -12 Q0 -6 6 -12 M-3 -15 Q0 -10 3 -15" stroke="#ead9c0" stroke-width="1.4" fill="none"/><path d="M-13 -4 C-6 -12 6 -12 13 -4 C12 2 -12 2 -13 -4Z" fill="#ff8a4c"/><circle cx="-4" cy="-6" r="1.2" fill="#2b2b2b"/><circle cx="5" cy="-5" r="1.2" fill="#2b2b2b"/></g>'; }).join('');
      case 'cookie': return '<circle cx="0" cy="4" r="40" fill="#b9773c"/><circle cx="0" cy="4" r="40" fill="none" stroke="#9c5f2c" stroke-width="3"/><path d="M-30 -6 Q-10 -22 10 -10 Q24 -2 32 -12 Q30 14 8 22 Q-16 28 -30 -6Z" fill="#8fbf4a"/><path d="M-24 -2 Q-8 -14 8 -6" stroke="#b5dd72" stroke-width="3" fill="none"/>' +
        '<g fill="#5a3418">' + [[-20, 18], [14, -22], [24, 20], [-26, -18], [2, 30]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="5" ry="3.5"/>'; }).join('') + '</g>';
      case 'drum': return '<path d="M-6 6 L22 34" stroke="#f4efe6" stroke-width="7" stroke-linecap="round"/><circle cx="25" cy="31" r="6" fill="#f4efe6"/><circle cx="31" cy="27" r="6" fill="#f4efe6"/><ellipse cx="-16" cy="-12" rx="30" ry="25" transform="rotate(40 -16 -12)" fill="#d9883f"/><ellipse cx="-22" cy="-18" rx="14" ry="9" transform="rotate(40 -22 -18)" fill="#f2b36a"/>';
      case 'heart': return heart(0, 0, 4.6, '#ff6b9a') + '<ellipse cx="-14" cy="-14" rx="7" ry="4" transform="rotate(-35 -14 -14)" fill="#fff" opacity=".45"/>';
      case 'paw': return '<ellipse cx="0" cy="16" rx="24" ry="20" fill="#f4f0ff"/><ellipse cx="-28" cy="-10" rx="10" ry="13" fill="#f4f0ff"/><ellipse cx="-10" cy="-28" rx="10" ry="13" fill="#f4f0ff"/><ellipse cx="12" cy="-28" rx="10" ry="13" fill="#f4f0ff"/><ellipse cx="30" cy="-10" rx="10" ry="13" fill="#f4f0ff"/>';
      case 'bouquet': return '<path d="M-4 14 Q-30 -4 -36 -26 Q-14 -18 -2 10Z" fill="#3fbf7f"/><path d="M4 14 Q30 -4 38 -24 Q14 -18 2 10Z" fill="#2fa36c"/>' + flower(-18, -22, 12, '#ff8fb1') + flower(16, -26, 12, '#c9b6ff') + flower(-1, -40, 12, '#fff') + flower(0, -10, 11, '#ffb38a') + '<path d="M-24 6 L0 50 L24 6Z" fill="#f7d9e3"/><path d="M-24 6 L0 50 L-6 6Z" fill="#efc3d3"/><path d="M-10 22 Q0 30 10 22" stroke="#ff6b9a" stroke-width="3" fill="none"/>';
      case 'balloon': return '<path d="M0 26 q-9 10 0 18 t0 16" stroke="#f4f0ff" stroke-width="2" fill="none"/>' + heart(0, -8, 4.2, '#ff5c8a') + '<ellipse cx="-14" cy="-22" rx="6" ry="4" transform="rotate(-35 -14 -22)" fill="#fff" opacity=".5"/><path d="M-4 25 h8 l-4 5z" fill="#e04a74"/>';
      case 'crack': return '<path d="M-48 -18 L-20 -6 L-30 10 L4 18 L-4 32 L28 46" stroke="#0c0d24" stroke-width="5" fill="none" stroke-linejoin="round"/>' + burst(-20, -36, 16, '#ffd27a') + burst(24, -24, 12, '#ff8fb1') + burst(30, 8, 9, '#9fd8ff');
      case 'moon': return '<path d="M8 -34 A34 34 0 1 0 8 34 A27 27 0 1 1 8 -34Z" fill="#ffe9b0"/><g fill="#2c2f6e"><ellipse cx="-6" cy="30" rx="30" ry="10"/><ellipse cx="18" cy="24" rx="20" ry="9"/></g><polygon points="' + starPts(32, -30, 6, 4) + '" fill="#fff"/><polygon points="' + starPts(40, 0, 4, 4) + '" fill="#fff"/>';
      case 'candle': return '<circle cx="0" cy="-34" r="26" fill="#ffcf5c" opacity=".18"/><rect x="-12" y="-14" width="24" height="56" rx="4" fill="#f6ead6"/><path d="M-12 -10 q6 10 10 0 q4 14 8 0 q2 6 6 2 V-14 H-12Z" fill="#fff6e6"/><path d="M0 -14 V-20" stroke="#3a2a2a" stroke-width="2"/><g class="flame"><path d="M0 -46 C-11 -32 -9 -22 0 -19 C9 -22 11 -32 0 -46Z" fill="#ffb347"/><path d="M0 -36 C-5 -29 -4 -23 0 -21 C4 -23 5 -29 0 -36Z" fill="#fff3c4"/></g><ellipse cx="0" cy="44" rx="26" ry="5" fill="#000" opacity=".2"/>';
      case 'letter': return '<rect x="-42" y="-26" width="84" height="56" rx="5" fill="#f6efe4"/><path d="M-42 -24 L0 8 L42 -24" stroke="#d8c8b2" stroke-width="2.5" fill="none"/><path d="M-42 30 L-10 4 M42 30 L10 4" stroke="#e5d8c5" stroke-width="2" fill="none"/>' + heart(0, 8, 1.7, '#e0475b');
      case 'storm': return '<g fill="#c3c6f0"><circle cx="-18" cy="-14" r="16"/><circle cx="4" cy="-24" r="21"/><circle cx="26" cy="-12" r="14"/><rect x="-34" y="-14" width="64" height="18" rx="9"/></g><polygon points="6,-2 -8,22 2,22 -6,44 18,12 8,12 14,-2" fill="#ffd84d"/><path d="M-26 12 l-4 10 M-16 16 l-4 10 M24 12 l-4 10 M34 8 l-4 10" stroke="#9fd8ff" stroke-width="2.5" stroke-linecap="round"/>';
      case 'stars': return '<path d="M-36 26 L-24 -22 L0 8 L24 -22 L36 26" stroke="rgba(255,255,255,.55)" stroke-width="1.5" fill="none"/><g fill="#fff"><circle cx="-36" cy="26" r="3.5"/><circle cx="-24" cy="-22" r="4"/><circle cx="0" cy="8" r="3.5"/><circle cx="24" cy="-22" r="4"/><circle cx="36" cy="26" r="3.5"/></g><polygon points="' + starPts(0, -40, 10) + '" fill="#ffd27a"/><polygon points="' + starPts(-44, -40, 4, 4) + '" fill="#fff" class="twl"/><polygon points="' + starPts(40, -4, 4, 4) + '" fill="#fff" class="twl"/>';
      case 'umbrella': return '<path d="M0 -42 V-46" stroke="#f4f0ff" stroke-width="3"/><path d="M-46 0 A46 42 0 0 1 46 0 Q34 -9 23 0 Q11 -9 0 0 Q-11 -9 -23 0 Q-34 -9 -46 0Z" fill="#ffd27a"/><path d="M-23 0 Q-20 -30 0 -42 Q-8 -20 -11 -4Z" fill="#ffc048"/><path d="M0 0 V32 a7 7 0 0 1 -14 0" stroke="#f4f0ff" stroke-width="3" fill="none" stroke-linecap="round"/>' + heart(22, 24, 1.5, '#ff8fb1') + '<g fill="#f4f0ff" opacity=".8"><ellipse cx="-34" cy="30" rx="4" ry="3"/><circle cx="-38" cy="24" r="1.6"/><circle cx="-34" cy="22" r="1.6"/><circle cx="-30" cy="24" r="1.6"/></g>';
      case 'boats': return '<path d="M-50 20 q12 -6 24 0 t24 0 t24 0 t24 0" stroke="rgba(255,255,255,.4)" stroke-width="2" fill="none"/>' + boat(-20, 4, 1.05, false) + boat(22, -4, .8, false) + '<path d="M-48 34 q12 -6 24 0 t24 0" stroke="rgba(255,255,255,.3)" stroke-width="2" fill="none"/>';
      case 'lily': return lilyF(-12, 10, 1.7) + lilyF(24, -8, 1.1) + lilyF(-26, -20, .8);
      case 'lighthouse': return lighthouseSVG(0, 30, .52, false);
    }
    return '';
  }
  function burst(cx, cy, r, col) { var s = '<g stroke="' + col + '" stroke-width="2.4" stroke-linecap="round">'; for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2; s += '<path d="M' + (cx + Math.cos(a) * r * .35).toFixed(1) + ' ' + (cy + Math.sin(a) * r * .35).toFixed(1) + ' L' + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1) + '"/>'; } return s + '</g>'; }
  function planet(i, pre, withIcon) {
    var c = CH[i].c, id = pre + i;
    return '<defs><radialGradient id="g' + id + '" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></radialGradient></defs>' +
      '<circle r="58" fill="url(#g' + id + ')"/><circle r="58" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.5"/>' +
      '<path d="M-41 41 A58 58 0 0 0 41 41 A58 58 0 0 0 52 -26 A62 62 0 0 1 -41 41Z" fill="rgba(0,0,0,.16)"/>' +
      '<ellipse cx="-22" cy="-30" rx="14" ry="6" transform="rotate(-30 -22 -30)" fill="#fff" opacity=".12"/>' +
      (withIcon ? '<g transform="scale(.82)">' + icon(CH[i].ic) + '</g>' : '');
  }
  function lighthouseSVG(x, y, s, beam) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-150 30 Q-120 -14 -60 -6 Q-20 -30 30 -14 Q90 -30 140 4 Q170 18 160 40 Q0 70 -150 30Z" fill="#1a1546"/><path d="M-120 14 Q-80 -8 -40 -2 Q0 -18 40 -6" stroke="#2c2670" stroke-width="5" fill="none"/>' +
      '<path d="M-28 -8 L-20 -150 H20 L28 -8Z" fill="#f4f0ff"/><path d="M-25.5 -50 L-24 -74 H24 L25.5 -50Z M-23 -98 L-22 -122 H22 L23 -98Z" fill="#ff6b8a"/>' +
      '<path d="M-28 -8 L-20 -150 H0 V-8Z" fill="#000" opacity=".1"/><rect x="-30" y="-158" width="60" height="9" rx="2" fill="#2a2460"/>' +
      '<rect x="-17" y="-196" width="34" height="38" fill="#fff1c9"/><g fill="#2a2460"><rect x="-17" y="-196" width="3" height="38"/><rect x="-1.5" y="-196" width="3" height="38"/><rect x="14" y="-196" width="3" height="38"/></g>' +
      '<path d="M-24 -196 L0 -222 L24 -196Z" fill="#2a2460"/><circle cx="0" cy="-226" r="4" fill="#2a2460"/><rect x="-8" y="-40" width="16" height="32" rx="8" fill="#2a2460"/></g>';
  }

  var seed = 11; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  function catmull(pts) {
    var segs = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      segs.push('M' + p1[0] + ' ' + p1[1] + ' C' + c1[0].toFixed(1) + ' ' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) + ' ' + p2[0] + ' ' + p2[1]);
    }
    return segs;
  }
  var ROUTE = P.concat([[LH[0] - 168, LH[1] + 78]]);
  var SEG = catmull(ROUTE);

  function buildMap() {
    var s = '<svg id="mapsvg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
      '<defs>' +
      '<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33267a"/><stop offset=".25" stop-color="#241d6c"/><stop offset=".6" stop-color="#16145a"/><stop offset="1" stop-color="#070826"/></linearGradient>' +
      '<linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc39a"/><stop offset=".08" stop-color="#f592b4"/><stop offset=".22" stop-color="#8a62c8" stop-opacity=".8"/><stop offset=".5" stop-color="#3a2a8a" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="lhGlow"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".75"/><stop offset=".3" stop-color="#ffcf7a" stop-opacity=".22"/><stop offset="1" stop-color="#ffb860" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="beamG" x1="0" x2="1"><stop offset="0" stop-color="#fff0c8" stop-opacity=".5"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="routeG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff8fb1"/><stop offset=".5" stop-color="#ffb38a"/><stop offset="1" stop-color="#ffd27a"/></linearGradient>' +
      ['#ff6fb1', '#6fd3ff', '#9b7bff', '#ffd27a', '#5ee0b5'].map(function (c, i) { return '<radialGradient id="neb' + i + '"><stop offset="0" stop-color="' + c + '" stop-opacity=".22"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'; }).join('') +
      '</defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#night)"/>' +
      '<rect id="dawnRect" width="' + W + '" height="' + H + '" fill="url(#dawn)" opacity="0"/>';
    // awan warna (nebula laut)
    for (var i = 0; i < 11; i++) s += '<circle cx="' + (rnd() * W).toFixed(0) + '" cy="' + (300 + rnd() * (H - 400)).toFixed(0) + '" r="' + (180 + rnd() * 260).toFixed(0) + '" fill="url(#neb' + (i % 5) + ')"/>';
    // kerlip
    var tw = ['', '', ''];
    for (i = 0; i < 220; i++) tw[i % 3] += '<circle cx="' + (rnd() * W).toFixed(0) + '" cy="' + (rnd() * H).toFixed(0) + '" r="' + (.6 + rnd() * 1.6).toFixed(1) + '" opacity="' + (.25 + rnd() * .7).toFixed(2) + '"/>';
    s += '<g fill="#fff"><g class="tw1">' + tw[0] + '</g><g class="tw2">' + tw[1] + '</g><g class="tw3">' + tw[2] + '</g></g>';
    // ombak
    var wv = ['', ''];
    for (i = 0; i < 150; i++) { var x = rnd() * W, y = rnd() * H, w = 10 + rnd() * 16; wv[i % 2] += 'M' + x.toFixed(0) + ' ' + y.toFixed(0) + ' q' + (w / 2).toFixed(0) + ' -6 ' + w.toFixed(0) + ' 0 t' + w.toFixed(0) + ' 0 '; }
    s += '<g fill="none" stroke="rgba(200,210,255,.13)" stroke-width="2" stroke-linecap="round"><path class="wv1" d="' + wv[0] + '"/><path class="wv2" d="' + wv[1] + '"/></g>';
    // tanda kedalaman
    s += '<g font-family="Inter, sans-serif" font-size="13" font-weight="700" letter-spacing="3" fill="rgba(255,255,255,.28)">';
    for (i = 1; i <= 7; i++) { var yy = 600 + i * 430; s += '<path d="M972 ' + yy + ' h18" stroke="rgba(255,255,255,.28)"/><text x="964" y="' + (yy + 5) + '" text-anchor="end">−' + (i * 20) + ' M</text>'; }
    // label permukaan & dasar ikut skala kedalaman di tepi kanan, biar nggak numpuk sama mercusuar / tombol navigasi
    s += '<path d="M972 600 h18" stroke="rgba(255,255,255,.28)"/><text x="964" y="605" text-anchor="end">PERMUKAAN</text>';
    s += '<path d="M972 3800 h18" stroke="rgba(255,255,255,.28)"/><text x="964" y="3805" text-anchor="end">DASAR LAUT</text></g>';
    // mawar angin
    s += '<g transform="translate(110 3740)" opacity=".45"><circle r="34" fill="none" stroke="#fff" stroke-width="1"/><polygon points="0,-46 6,-6 0,0 -6,-6" fill="#ffd27a"/><polygon points="0,46 6,6 0,0 -6,6" fill="#fff"/><polygon points="46,0 6,6 0,0 6,-6" fill="#fff"/><polygon points="-46,0 -6,6 0,0 -6,-6" fill="#fff"/><text y="-52" text-anchor="middle" font-family="Inter" font-size="12" font-weight="700" fill="#ffd27a">U</text></g>';
    // rute
    var full = SEG.join(' ');
    s += '<path d="' + full + '" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>';
    s += '<g id="routeDone" fill="none" stroke-linecap="round">';
    SEG.forEach(function (d, k) { s += '<path class="rg" data-k="' + k + '" d="' + d + '" stroke="url(#routeG)" stroke-width="14" opacity=".18"/><path class="rd" data-k="' + k + '" d="' + d + '" stroke="url(#routeG)" stroke-width="4.5"/>'; });
    s += '</g>';
    // planet tiap bab
    P.forEach(function (p, k) {
      var right = p[0] < 500, px = clamp(p[0] + (right ? -175 : 175), 80, 920), py = p[1] + (k % 2 ? 10 : -10);
      if (k === 15) { px = 230; py = 820; }
      s += '<g transform="translate(' + px + ' ' + py + ')"><g class="float" style="animation-delay:-' + (k * .7).toFixed(1) + 's">' + planet(k, 'm', true) + '</g></g>';
    });
    // mercusuar
    s += '<circle cx="560" cy="423" r="220" fill="url(#lhGlow)" id="lhHalo"/>';
    s += '<g class="beam"><polygon points="560,423 1460,350 1460,496" fill="url(#beamG)"/></g>';
    s += lighthouseSVG(LH[0], LH[1] + 50, 1, true);
    s += '<g id="lilies">' + [[400, 630, 1.3], [470, 660, .9], [700, 630, 1.2], [760, 600, .8], [330, 600, .8], [640, 670, 1]].map(function (l) { return '<g class="lily-m">' + lilyF(l[0], l[1], l[2]) + '</g>'; }).join('') + '</g>';
    s += '</svg>';
    return s;
  }

  /* =========================================================
     DUNIA + TITIK
     ========================================================= */
  var world = $('#world');
  world.innerHTML = buildMap();
  var svg = $('#mapsvg');
  var rdPaths = $$('.rd', svg), rgPaths = $$('.rg', svg), segLen = rdPaths.map(function (p) { return p.getTotalLength(); });
  rdPaths.forEach(function (p, k) { p.style.strokeDasharray = segLen[k]; p.style.strokeDashoffset = segLen[k]; rgPaths[k].style.strokeDasharray = segLen[k]; rgPaths[k].style.strokeDashoffset = segLen[k]; });
  function setSeg(k, f) { var o = segLen[k] * (1 - f); rdPaths[k].style.strokeDashoffset = o; rgPaths[k].style.strokeDashoffset = o; }
  function segPt(k, f) { var pt = rdPaths[k].getPointAtLength(segLen[k] * clamp(f, 0, 1)); return [pt.x, pt.y]; }

  var stops = [], lbls = [];
  P.forEach(function (p, k) {
    var b = document.createElement('button');
    b.className = 'stop s-locked'; b.style.left = p[0] + 'px'; b.style.top = p[1] + 'px'; b.dataset.i = k;
    b.setAttribute('aria-label', 'Bab ' + ROM[k] + ': ' + CH[k].t);
    b.innerHTML = '<span class="ring"></span><span class="hex">' + ROM[k] + '</span>';
    world.appendChild(b); stops.push(b);
    var l = document.createElement('div'), right = p[0] < 500;
    l.className = 'lbl locked ' + (right ? 'r' : 'l');
    l.style.left = (right ? p[0] + 40 : p[0] - 235) + 'px'; l.style.top = p[1] + 'px';
    l.innerHTML = '<b>' + CH[k].t + '</b><small>' + CH[k].l + '</small><em>' + (k === 0 ? 'mulai di sini · ketuk' : 'ketuk untuk membaca') + '</em>';
    world.appendChild(l); lbls.push(l);
    b.addEventListener('click', function (e) { if (e.detail === 0) tapStop(k); }); // keyboard
  });
  var startTag = document.createElement('div'); startTag.id = 'start'; startTag.textContent = 'MULAI DI SINI';
  startTag.style.left = (P[0][0] + 38) + 'px'; startTag.style.top = P[0][1] + 'px';
  var ship = document.createElement('div'); ship.id = 'ship';
  ship.innerHTML = '<div class="in"><svg viewBox="0 0 56 46"><circle cx="40" cy="22" r="10" fill="#ffd27a" opacity=".25"/><path d="M6 30h44l-7 11H13z" fill="#ffcf7a"/><path d="M6 30h44l-2 3H8z" fill="#ffe3a8"/><path d="M27 4v26" stroke="#f4f0ff" stroke-width="2.2"/><path d="M29 6l15 22H29z" fill="#fff"/><path d="M25 10L13 28h12z" fill="#dcd6ff"/><path d="M27 4l9 3-9 3z" fill="#ff8fb1"/><circle cx="40" cy="27" r="2.6" fill="#fff6d8"/></svg></div>';
  world.appendChild(ship);
  var segsEl = $('#segs'); for (var q = 0; q < N; q++) segsEl.appendChild(document.createElement('i'));

  /* =========================================================
     STATUS (tersimpan di HP dia)
     ========================================================= */
  var KEY = 'mercusuar-v1', u = 0, finished = false;
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { u = clamp(sv.u | 0, 0, N); finished = !!sv.f && u >= N; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ u: u, f: finished })); } catch (e) {} }

  var shipPos = [0, 0];
  function placeShip(x, y, dirx) { shipPos = [x, y]; ship.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; if (dirx) ship.classList.toggle('flip', dirx < 0); }
  function shipRest() {
    if (u === 0) placeShip(P[0][0] + 6, P[0][1] + 62);
    else if (u >= N) { var e = segPt(N - 1, 1); placeShip(e[0], e[1]); }
    else { var a = segPt(u - 1, .68); placeShip(a[0], a[1]); }
  }
  function refresh() {
    for (var k = 0; k < N; k++) {
      var st = k < u ? 'read' : k === u ? 'next' : 'locked';
      stops[k].className = 'stop s-' + st; lbls[k].className = 'lbl ' + (P[k][0] < 500 ? 'r ' : 'l ') + st;
      segsEl.children[k].className = k < u ? 'r' : k === u ? 'n' : '';
      if (k < N) setSeg(k, k < u ? 1 : 0);
    }
    $('#progBab').textContent = u >= N ? 'Semua bab selesai' : 'Bab ' + (u + 1) + ' dari ' + N;
    $('#progPct').textContent = Math.round(u / N * 100) + '% dibaca';
    var d = u / N; $('#dawnRect').setAttribute('opacity', (finished ? 1 : Math.pow(d, 1.6) * .75).toFixed(3));
    svg.classList.toggle('done', finished);
    audio.update(d, finished);
  }

  /* =========================================================
     KAMERA
     ========================================================= */
  var view = $('#view'), vw = innerWidth, vh = innerHeight, sMap = 1, sOv = .4;
  var cam = { x: W / 2, y: 600, s: .5 };
  function dims() { vw = innerWidth; vh = innerHeight; sMap = clamp(Math.min(vw / 430, vh / 700), .8, 1.15); sOv = Math.min(vw / (W + 40), 1); }
  function clampCam(c) {
    var hw = vw / 2 / c.s, hh = vh / 2 / c.s;
    c.x = W * c.s <= vw ? W / 2 : clamp(c.x, hw, W - hw);
    c.y = H * c.s <= vh ? H / 2 : clamp(c.y, hh, H - hh);
    return c;
  }
  function apply() { world.style.transform = 'translate(' + (vw / 2 - cam.x * cam.s).toFixed(2) + 'px,' + (vh / 2 - cam.y * cam.s).toFixed(2) + 'px) scale(' + cam.s.toFixed(4) + ')'; }
  var anim = null, vel = null;
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function flyTo(x, y, s, dur, cb) {
    vel = null; var a = { x: cam.x, y: cam.y, s: cam.s }, b = clampCam({ x: x, y: y, s: s }), t0 = performance.now();
    anim = function (now) { var t = Math.min(1, (now - t0) / dur), e = ease(t); cam.x = a.x + (b.x - a.x) * e; cam.y = a.y + (b.y - a.y) * e; cam.s = a.s + (b.s - a.s) * e; apply(); if (t >= 1) { anim = null; if (cb) cb(); } };
  }
  function focusStop(k, dur, cb) { var p = k >= N ? [LH[0], LH[1] + 120] : P[k], sh = k >= N ? 0 : (p[0] < 500 ? 95 : -95); flyTo(p[0] + sh, p[1] + 30, sMap, dur || 900, cb); }
  function screenOf(x, y) { return [vw / 2 + (x - cam.x) * cam.s, vh / 2 + (y - cam.y) * cam.s]; }

  /* ---------- geser peta ---------- */
  var drag = null, inputLock = true;
  view.addEventListener('pointerdown', function (e) {
    if (inputLock || (drag && drag.id !== e.pointerId)) return;
    anim = null; vel = null;
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, t: e.target, vx: 0, vy: 0, lt: performance.now() };
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.lx, dy = e.clientY - drag.ly, now = performance.now();
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 7) drag.moved = true;
    if (drag.moved) { cam.x -= dx / cam.s; cam.y -= dy / cam.s; clampCam(cam); apply(); var dt = Math.max(1, now - drag.lt); drag.vx = dx / dt * 16; drag.vy = dy / dt * 16; }
    drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = now;
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null;
    if (!d.moved) { var st = d.t.closest ? d.t.closest('.stop') : null; if (st) tapStop(+st.dataset.i); else ripple(e.clientX, e.clientY); }
    else if (performance.now() - d.lt < 80) vel = { x: d.vx, y: d.vy };
  }
  window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', function (e) { if (drag && e.pointerId === drag.id) drag = null; });
  view.addEventListener('wheel', function (e) { if (inputLock) return; e.preventDefault(); anim = null; vel = null; cam.y += e.deltaY / cam.s; cam.x += e.deltaX / cam.s; clampCam(cam); apply(); }, { passive: false });

  function ripple(x, y) {
    var r = document.createElement('i'); r.className = 'rip'; r.style.left = x + 'px'; r.style.top = y + 'px'; $('#mapfx').appendChild(r);
    if (r.animate) r.animate([{ transform: 'scale(.1)', opacity: .9 }, { transform: 'scale(1.4)', opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = function () { r.remove(); };
    else setTimeout(function () { r.remove(); }, 1000);
    audio.drop();
  }
  var toastT;
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2600); }

  /* ---------- loop ---------- */
  function loop(now) {
    if (anim) anim(now);
    else if (vel) { cam.x -= vel.x / cam.s; cam.y -= vel.y / cam.s; vel.x *= .93; vel.y *= .93; clampCam(cam); apply(); if (Math.abs(vel.x) + Math.abs(vel.y) < .3) vel = null; }
    if (sail) sail(now);
    requestAnimationFrame(loop);
  }

  /* =========================================================
     BERLAYAR KE BAB BERIKUTNYA
     ========================================================= */
  var sail = null;
  function sailFrom(k, cb) { // dari bab k ke k+1
    inputLock = true; var from = shipPos.slice(), t0 = performance.now(), dur = 2600;
    var last = null;
    sail = function (now) {
      var t = Math.min(1, (now - t0) / dur), e = ease(t), pos;
      if (e < .08) { var a = segPt(k, 0), f = e / .08; pos = [from[0] + (a[0] - from[0]) * f, from[1] + (a[1] - from[1]) * f]; }
      else { var f2 = (e - .08) / .92 * (k === N - 1 ? 1 : .68); pos = segPt(k, f2); setSeg(k, Math.min(1, f2 / (k === N - 1 ? 1 : .68))); }
      placeShip(pos[0], pos[1], last ? pos[0] - last[0] : 0); last = pos;
      cam.x += (pos[0] - cam.x) * .12; cam.y += (pos[1] - 40 - cam.y) * .12; cam.s += (sMap - cam.s) * .08; clampCam(cam); apply();
      if (t >= 1) { sail = null; setSeg(k, 1); inputLock = false; if (cb) cb(); }
    };
  }
  function advance(k, autoOpen) { // bab k selesai dibaca
    if (k !== u) {
      if (k === N - 1 && u >= N) { showFinale(); return; }
      if (autoOpen && k + 1 < N && k + 1 <= u) focusStop(k + 1, 900, function () { openReader(k + 1); });
      return;
    }
    u = k + 1; save();
    sailFrom(k, function () {
      refresh(); audio.chime();
      if (u >= N) { finish(); return; }
      var s = stops[u]; s.querySelector('.hex').animate && s.querySelector('.hex').animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 600, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      if (autoOpen) focusStop(u, 800, function () { setTimeout(function () { openReader(u); }, 200); });
      else toast('Bab ' + ROM[u] + ' sudah menyala.');
    });
    // tandai segmen di HUD langsung
    segsEl.children[k].className = 'r';
  }
  function showFinale() {
    inputLock = true;
    flyTo(LH[0] - 40, LH[1] - 40, Math.max(sOv * 1.6, .7), 2200, function () { inputLock = false; setTimeout(function () { $('#fin').classList.add('on'); audio.chime(); }, 300); });
  }
  function finish() { finished = true; save(); refresh(); showFinale(); }
  function tapStop(k) {
    if (k > u) {
      stops[k].classList.remove('shake'); void stops[k].offsetWidth; stops[k].classList.add('shake');
      toast('Pelan-pelan, baca Bab ' + ROM[Math.min(u, N - 1)] + ' dulu ya.');
      return;
    }
    audio.drop();
    focusStop(k, 650, function () { openReader(k); });
  }

  /* =========================================================
     PEMBACA BAB
     ========================================================= */
  var reader = $('#reader'), rscroll = $('#rscroll'), rbody = $('#rbody'), rfx = $('#rfx'), cur = -1, seenEnd = false, io = null, pendingNext = false, closing = false;
  function splitChars(el, txt) { el.innerHTML = ''; txt.split(' ').forEach(function (w, wi, arr) { var span = document.createElement('span'); span.style.whiteSpace = 'nowrap'; span.style.display = 'inline-block';
    w.split('').forEach(function (c) { var ch = document.createElement('span'); ch.className = 'ch'; ch.textContent = c; span.appendChild(ch); }); el.appendChild(span); if (wi < arr.length - 1) el.appendChild(document.createTextNode(' ')); });
    $$('.ch', el).forEach(function (c, i) { c.style.transitionDelay = (0.75 + i * .035) + 's'; }); }
  function openReader(k) {
    if (closing) return;
    cur = k; seenEnd = false; pendingNext = false;
    $('#remb').className = 'remb';
    $('#remb').innerHTML = '<svg viewBox="-80 -80 160 160"><g class="float">' + planet(k, 'r', true) + '</g></svg>';
    $('#reye').textContent = 'Bab ' + ROM[k] + ' · ' + (k + 1) + ' dari ' + N;
    splitChars($('#rtitle'), CH[k].t); $('#rlead').textContent = CH[k].l;
    rbody.innerHTML = $('#t' + k).innerHTML;
    $$('.ic', rbody).forEach(function (s) { s.innerHTML = '<svg viewBox="-60 -60 120 120">' + icon(s.dataset.ic) + '</svg>'; });
    var ph = $('#ph', rbody);
    if (ph) [[25.2, 36], [26.6, 34.6], [28, 33.6], [29.4, 32.8], [30.8, 32.3], [32.2, 32], [33.6, 31.8]].forEach(function (p, i) { var t = document.createElement('i'); t.className = 'twk'; t.style.left = p[0] + '%'; t.style.top = p[1] + '%'; t.style.animationDelay = (-i * .2) + 's'; ph.appendChild(t); });
    $('#rnext').textContent = k === N - 1 ? 'Lihat mercusuarnya' : 'Lanjut ke Bab ' + ROM[k + 1];
    rscroll.scrollTop = 0; $('#rbar').style.width = 0; rfx.innerHTML = '';
    // munculkan elemen saat dibaca
    var items = Array.prototype.slice.call(rbody.children);
    items.forEach(function (el) { el.classList.add('rv'); });
    if (io) io.disconnect();
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (!en.isIntersecting) return; var el = en.target; io.unobserve(el);
        if (el.id === 'rfoot') { seenEnd = true; return; }
        el.classList.add('in'); special(el); }); }, { root: rscroll, threshold: .18 });
      items.forEach(function (el) { io.observe(el); }); io.observe($('#rfoot'));
    } else { items.forEach(function (el) { el.classList.add('in'); }); seenEnd = true; }
    // buka dengan lingkaran dari titik bab
    var p = screenOf(P[k][0], P[k][1]);
    reader.classList.remove('anim', 'shown');
    var c0 = 'circle(0px at ' + p[0] + 'px ' + p[1] + 'px)', c1 = 'circle(150vmax at ' + p[0] + 'px ' + p[1] + 'px)';
    reader.style.clipPath = c0; reader.style.webkitClipPath = c0;
    reader.classList.add('open'); reader.setAttribute('aria-hidden', 'false');
    void reader.offsetWidth;
    reader.classList.add('anim'); reader.style.clipPath = c1; reader.style.webkitClipPath = c1;
    requestAnimationFrame(function () { reader.classList.add('shown'); });
    setTimeout(function () { if (cur === k) document.body.classList.add('reading'); }, 1000);
    audio.whoosh();
    try { history.pushState({ r: 1 }, ''); } catch (e) {}
  }
  function special(el) {
    var fx = el.dataset ? el.dataset.fx : null;
    if (fx === 'chat') setTimeout(function () { el.classList.add('seen'); }, 1300);
    if (fx === 'fireworks') fireworks();
    if (fx === 'petals') petals();
    if (fx === 'stars') starfall();
  }
  rscroll.addEventListener('scroll', function () { var m = rscroll.scrollHeight - rscroll.clientHeight; $('#rbar').style.width = (m > 0 ? rscroll.scrollTop / m * 100 : 0) + '%'; }, { passive: true });
  function requestClose(next) {
    if (cur < 0 || closing) return;
    pendingNext = !!next;
    if (history.state && history.state.r) { try { history.back(); return; } catch (e) {} }
    doClose();
  }
  window.addEventListener('popstate', function () { if (cur >= 0 && !closing) doClose(); });
  function doClose() {
    var k = cur; closing = true;
    var p = screenOf(P[k][0], P[k][1]), c0 = 'circle(0px at ' + p[0] + 'px ' + p[1] + 'px)';
    document.body.classList.remove('reading');
    reader.classList.remove('shown'); reader.style.clipPath = c0; reader.style.webkitClipPath = c0;
    reader.setAttribute('aria-hidden', 'true');
    setTimeout(function () {
      reader.classList.remove('open', 'anim'); rbody.innerHTML = ''; rfx.innerHTML = ''; cur = -1; closing = false;
      document.body.classList.remove('reading');
      if (seenEnd || pendingNext) advance(k, pendingNext);
    }, 950);
  }
  $('#rclose').addEventListener('click', function () { requestClose(false); });
  $('#rmap').addEventListener('click', function () { seenEnd = true; requestClose(false); });
  $('#rnext').addEventListener('click', function () { seenEnd = true; requestClose(cur < N - 1); });

  /* ---------- efek ---------- */
  function fireworks() {
    var cols = ['#ffd27a', '#ff8fb1', '#9fd8ff', '#c9b6ff'];
    for (var k = 0; k < 4; k++) (function (k) { setTimeout(function () {
      if (cur < 0) return; var cx = vw * (.15 + Math.random() * .7), cy = vh * (.12 + Math.random() * .35), col = cols[k % 4];
      for (var j = 0; j < 18; j++) { var d = document.createElement('i'); d.className = 'spark'; d.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;background:' + col; rfx.appendChild(d);
        if (!d.animate) { d.remove(); continue; }
        var a = j / 18 * Math.PI * 2, r = 50 + Math.random() * 80;
        d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + (Math.cos(a) * r).toFixed(0) + 'px,' + (Math.sin(a) * r + 40).toFixed(0) + 'px) scale(.2)', opacity: 0 }], { duration: 1300 + Math.random() * 600, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = (function (d) { return function () { d.remove(); }; })(d); }
      audio.pop();
    }, k * 450); })(k);
  }
  function petals() {
    for (var j = 0; j < 22; j++) (function (j) { setTimeout(function () {
      if (cur < 0) return; var p = document.createElement('i'); p.className = 'petal'; p.style.left = (Math.random() * 100) + '%'; rfx.appendChild(p);
      if (!p.animate) { p.remove(); return; }
      var dx = (Math.random() - .5) * 160, rot = (Math.random() - .5) * 720;
      p.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(' + dx + 'px,' + (vh + 60) + 'px) rotate(' + rot + 'deg)' }], { duration: 6000 + Math.random() * 4000, easing: 'linear' }).onfinish = function () { p.remove(); };
    }, j * 260); })(j);
  }
  function starfall() {
    for (var j = 0; j < 16; j++) { var s = document.createElement('i'); s.className = 'spark'; s.style.cssText = 'left:' + (Math.random() * 100) + '%;top:' + (Math.random() * 70) + '%;background:#fff'; rfx.appendChild(s);
      if (s.animate) s.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.3)' }, { opacity: 0, transform: 'scale(.3)' }], { duration: 2400, delay: Math.random() * 2000, iterations: 3 }).onfinish = (function (s) { return function () { s.remove(); }; })(s); }
  }

  /* =========================================================
     SUARA: ombak + musik latar, dibuat langsung oleh browser
     ========================================================= */
  var audio = (function () {
    var ac = null, master, lp, padLp, on = false;
    function build() {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ac = new AC(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      var len = ac.sampleRate * 4, b = ac.createBuffer(2, len, ac.sampleRate);
      for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch), lv = 0; for (var i = 0; i < len; i++) { lv = (lv + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = lv * 3.2; } }
      var src = ac.createBufferSource(); src.buffer = b; src.loop = true;
      lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; lp.Q.value = .6;
      var swell = ac.createGain(); swell.gain.value = .5; var lfo = ac.createOscillator(); lfo.frequency.value = .085; var lfoG = ac.createGain(); lfoG.gain.value = .3;
      lfo.connect(lfoG); lfoG.connect(swell.gain); src.connect(lp); lp.connect(swell); swell.connect(master); src.start(); lfo.start();
      padLp = ac.createBiquadFilter(); padLp.type = 'lowpass'; padLp.frequency.value = 900;
      var padG = ac.createGain(); padG.gain.value = .05; padLp.connect(padG); padG.connect(master);
      var plfo = ac.createOscillator(); plfo.frequency.value = .05; var plfoG = ac.createGain(); plfoG.gain.value = .025; plfo.connect(plfoG); plfoG.connect(padG.gain); plfo.start();
      [110, 164.81, 220.5, 261.63, 329.63].forEach(function (f, i) { var o = ac.createOscillator(); o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = i % 2 ? 6 : -6; var g = ac.createGain(); g.gain.value = i < 2 ? .5 : .16; o.connect(g); g.connect(padLp); o.start(); });
      return true;
    }
    function set(v) {
      if (v && !ac && !build()) return; if (!ac) return; on = v;
      if (v) { ac.resume(); master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(.55, ac.currentTime, 1.2); } else master.gain.setTargetAtTime(0, ac.currentTime, .3);
      $('#sound').classList.toggle('on', v);
    }
    function tone(f1, f2, dur, vol, type) { if (!ac || !on) return; var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine';
      o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur * .5); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05); }
    return {
      set: set, toggle: function () { set(!on); },
      update: function (d, done) { if (!ac) return; var t = ac.currentTime; lp.frequency.setTargetAtTime(clamp(450 + d * 700 + (done ? 500 : 0), 160, 2000), t, .8); padLp.frequency.setTargetAtTime(clamp(700 + d * 1200 + (done ? 800 : 0), 250, 2800), t, 1); },
      drop: function () { tone(880 + Math.random() * 500, 260, .5, .08); },
      chime: function () { tone(660, 660, 1.4, .07, 'triangle'); var self = this; setTimeout(function () { tone(990, 990, 1.6, .06, 'triangle'); }, 180); },
      pop: function () { tone(300 + Math.random() * 200, 90, .5, .06); },
      whoosh: function () { tone(220, 520, .7, .04, 'sine'); }
    };
  })();
  $('#sound').addEventListener('click', function () { audio.toggle(); });

  /* =========================================================
     PANDUAN
     ========================================================= */
  var G = [
    ['Hai, Manda.', 'Ini surat, tapi bentuknya peta. Bacanya pelan-pelan aja, nggak usah buru-buru.'],
    ['Ini rute kita.', 'Setiap titik di laut ini satu bab. Kapal kecil itu mulai dari dasar, terus pelan-pelan berlayar ke arah mercusuar.'],
    ['Ketuk titik yang menyala.', 'Bab berikutnya baru menyala setelah bab sebelumnya selesai dibaca. Geser layar buat jelajahi petanya.']
  ], gi = 0;
  function showGuide(i) {
    gi = i; $('#gT').textContent = G[i][0]; $('#gP').textContent = G[i][1]; $('#gS').textContent = (i + 1) + ' / 3';
    $$('#guide .bars i').forEach(function (b, j) { b.classList.toggle('on', j <= i); });
    $('#gNext').textContent = i === 2 ? 'Mulai' : 'Lanjut';
    $('#guide').classList.add('on');
    if (i === 0) flyTo(500, 520, sOv * 1.25, 1600);
    if (i === 1) flyTo(500, H - 700, sOv, 4200);
    if (i === 2) focusStop(Math.min(u, N - 1), 1400);
  }
  function endGuide() {
    $('#guide').classList.remove('on'); document.body.classList.remove('hidden-ui'); inputLock = false;
    focusStop(Math.min(u, N - 1), 900);
  }
  $('#gNext').addEventListener('click', function () { if (gi < 2) showGuide(gi + 1); else endGuide(); });
  $('#gSkip').addEventListener('click', endGuide);
  $('#bHelp').addEventListener('click', function () { inputLock = true; document.body.classList.add('hidden-ui'); showGuide(0); });
  $('#bShip').addEventListener('click', function () { $('#bOv').classList.remove('on'); focusStop(Math.min(u, N), 900); });
  $('#bOv').addEventListener('click', function () { var on = !this.classList.contains('on'); this.classList.toggle('on', on); if (on) flyTo(cam.x, cam.y, sOv, 900); else flyTo(cam.x, cam.y, sMap, 900); });
  $('#fAgain').addEventListener('click', function () { $('#fin').classList.remove('on'); focusStop(0, 2200, function () { openReader(0); }); });
  $('#fClose').addEventListener('click', function () { $('#fin').classList.remove('on'); });

  /* =========================================================
     LOADER + MULAI
     ========================================================= */
  var ct = $('#ctitle'); ct.innerHTML = ct.textContent.split('').map(function (c, i) { return '<span style="transition-delay:' + (0.2 + i * .07) + 's">' + c + '</span>'; }).join('');
  var pre = new Image(); pre.src = 'foto/pertemuan_gbk.jpeg';
  var ready = false, shown = 0;
  Promise.race([
    Promise.all([document.fonts ? document.fonts.ready : Promise.resolve(), pre.decode ? pre.decode().catch(function () {}) : Promise.resolve(), new Promise(function (r) { setTimeout(r, 1400); })]),
    new Promise(function (r) { setTimeout(r, 6000); })
  ]).then(function () { ready = true; });
  var loadIv = setInterval(function () {
    var cap = ready ? 100 : 88; shown += (cap - shown) * .08 + (ready ? 1.5 : .2); if (shown > cap) shown = cap;
    $('#pbarI').style.width = shown + '%';
    if (ready && shown >= 100) { clearInterval(loadIv); $('#cover').classList.add('ready'); }
  }, 30);
  var started = false;
  function enter(withSound) {
    if (started) return; started = true; clearInterval(loadIv);
    if (withSound) audio.set(true);
    $('#cover').classList.add('gone');
    refresh();
    if (u > 0 || finished) {
      document.body.classList.remove('hidden-ui'); inputLock = false;
      if (finished) { flyTo(LH[0] - 40, LH[1] - 40, Math.max(sOv * 1.6, .7), 2000); }
      else focusStop(u, 2000, function () { toast('Selamat datang lagi. Lanjut dari Bab ' + ROM[u] + '.'); });
    } else setTimeout(function () { showGuide(0); }, 700);
  }
  $('#enterSound').addEventListener('click', function () { enter(true); });
  $('#enterQuiet').addEventListener('click', function () { enter(false); });

  dims(); var s0 = Math.max(sOv * 1.5, .6); cam = clampCam({ x: LH[0], y: LH[1] - vh * .1 / s0, s: s0 }); apply(); shipRest(); refresh();
  setTimeout(function () { $('#cover').classList.add('in'); }, 60);
  requestAnimationFrame(loop);
  addEventListener('resize', function () { dims(); clampCam(cam); apply(); });
})();
