// DAFTAR FOTO GALERI. Cuma file ini yang perlu diubah buat nambah foto.
//
// 1. Taruh file di public/foto/ (idealnya sisi terpanjang 1280px, di bawah 400 KB).
// 2. Isi `src`. Kalau src masih null, TV-nya nampilin layar uji "belum ada foto".
// 3. `fokus` = titik tengah potongan di layar TV, [x, y] dari 0 sampai 1 (0,0 = kiri atas).
//    Foto utuhnya tetap kelihatan waktu TV diketuk.
export const FOTO = [
  { src: '/foto/pertemuan_gbk.jpeg', judul: 'Natal di GBK', teks: 'Ini anak kok lucu banget sih.', fokus: [0.5, 0.52] },
  { src: null, judul: 'Sushi', teks: 'Jawaban paling aman kalau aku mau bikin kamu senang.' },
  { src: null, judul: 'Dimsum mentai', teks: 'Satu porsi nggak pernah cukup, kan?' },
  { src: null, judul: 'Ayam Mak Dura', teks: 'Jangan tanya kenapa ini masuk daftar.' },
  { src: null, judul: 'Marley', teks: 'Dia sehat, kalau kamu pengen tahu.' },
  { src: null, judul: '', teks: '' },
  { src: null, judul: '', teks: '' },
];

// Bab Distraksi: full glitch, semua TV neriakin `kata`, lalu senyap dan tinggal fotonya.
// teks = tiga kalimat yang muncul berurutan. potong = [kiri, atas, lebar], di-zoom ke muka dia.
export const DISTRAKSI = {
  src: '/foto/pertemuan_gbk.jpeg',
  potong: [0.11, 0.26, 0.42],
  judul: 'Distraksi',
  kata: 'BENCI',
  teks: ['Kita sempat putus.', 'Aku berusaha benci kamu.', 'Tapi nggak bisa.'],
};

// Dinding TV di ujung tur: satu foto kepecah ke 12 layar. Paling pas foto kotak (1:1).
export const AKHIR = {
  src: '/foto/pertemuan_gbk.jpeg',
  // potong = [kiri, atas, lebar] dari 0 sampai 1. Diatur supaya tiap muka jatuh di satu layar.
  // Kalau fotonya diganti, hapus baris ini dulu, lalu atur ulang kalau perlu.
  potong: [0.158, 0.18, 0.8],
  judul: 'Memang kamu.',
  teks: 'Aku mengucap syukur tiap kali aku melihat kamu.',
};
