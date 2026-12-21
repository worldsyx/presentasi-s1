/**
 * Data konten resmi & pemetaan aset presentasi 3D.
 * Sumber utama: PRD_Web_Presentasi_3D_Revisi.md (Bagian 3 & 8).
 * Jangan menambahkan nilai, tanggal, prestasi, atau deskripsi yang tidak ada pada sumber.
 */

export const ASSET_MISSING_LABEL = 'Aset belum tersedia';

/**
 * Daftar proyek & galeri screenshot terverifikasi dari folder `dokumentasi projek/`.
 * Thumbnail teroptimasi disimpan di `./assets/thumbs/`, sedangkan `fullSrc` mengarah
 * ke file asli tanpa memodifikasi atau mengganti nama file sumber.
 */
export const PORTFOLIO_PROJECTS = [
  {
    id: 'resilience',
    title: 'Resilience',
    subtitle: 'Web Stasiun Medis & Aplikasi Pasien',
    boardSlot: { col: 0, row: 0, tilt: -0.045, pinColor: '#ef5b8c' },
    images: [
      {
        label: 'Portal Dokter & Nakes (Web)',
        thumbSrc: './assets/thumbs/resilience-web.jpg',
        fullSrc: './dokumentasi projek/Screenshot 2026-12-20 125751.png',
        alt: 'Tampilan web Resilience untuk stasiun kerja medis dan pemantauan pasien rawat jalan'
      },
      {
        label: 'Aplikasi Pasien (Mobile)',
        thumbSrc: './assets/thumbs/resilience-app.jpg',
        fullSrc: './dokumentasi projek/Screenshot 2026-12-20 125822.png',
        alt: 'Tampilan mobile Resilience untuk pemantauan detak jantung, oksigen, dan jadwal obat pasien'
      }
    ]
  },
  {
    id: 'smartstock',
    title: 'SmartStock',
    subtitle: 'Manager Portal & Operator Portal Gudang',
    boardSlot: { col: 1, row: 0, tilt: 0.03, pinColor: '#f5c84c' },
    images: [
      {
        label: 'Manager Portal & AI Chatbot',
        thumbSrc: './assets/thumbs/smartstock-manager.jpg',
        fullSrc: './dokumentasi projek/Screenshot 2026-12-20 133230.png',
        alt: 'Tampilan SmartStock Manager Portal beserta panel asisten AI stok gudang'
      },
      {
        label: 'Operator Portal Gudang',
        thumbSrc: './assets/thumbs/smartstock-operator.jpg',
        fullSrc: './dokumentasi projek/Screenshot 2026-12-20 133517.png',
        alt: 'Tampilan SmartStock Operator Portal untuk pencatatan barang masuk, keluar, dan scan QR'
      }
    ]
  },
  {
    id: 'sija-tjat',
    title: 'SIJA & TJAT',
    subtitle: 'Informasi Bidang Keahlian SMK Telkom Sidoarjo',
    boardSlot: { col: 2, row: 0, tilt: -0.025, pinColor: '#2fa39b' },
    images: [
      {
        label: 'Halaman Utama SIJA & TJAT',
        thumbSrc: './assets/thumbs/sija-tjat.jpg',
        fullSrc: './dokumentasi projek/Screenshot 2026-12-20 133615.png',
        alt: 'Tampilan website SIJA dan TJAT SMK Telkom Sidoarjo'
      }
    ]
  },
  {
    id: 'simulasi-percakapan',
    title: 'Simulasi Percakapan Interaktif',
    subtitle: 'Pilihan Respons & Dialog',
    boardSlot: { col: 0, row: 1, tilt: 0.035, pinColor: '#3b82f6' },
    images: [
      {
        label: 'Bagian 2: Insiden Kafe',
        thumbSrc: './assets/thumbs/simulasi-percakapan.jpg',
        fullSrc: './dokumentasi projek/Screenshot 2026-12-20 133705.png',
        alt: 'Tampilan simulasi percakapan interaktif dengan dialog Hana dan pilihan respons Yes atau No'
      }
    ]
  },
  {
    id: 'ppdb-smk-telkom',
    title: 'PPDB SMK Telkom',
    subtitle: 'Formulir Pendaftaran Siswa Baru',
    boardSlot: { col: 1, row: 1, tilt: -0.03, pinColor: '#b4232e' },
    images: [
      {
        label: 'Formulir Data Pribadi',
        thumbSrc: './assets/thumbs/ppdb-smk-telkom.jpg',
        fullSrc: './dokumentasi projek/Screenshot 2026-12-20 134529.png',
        alt: 'Tampilan halaman formulir pendaftaran PPDB SMK Telkom Sidoarjo'
      }
    ]
  },
  {
    id: 'portfolio-huening-kai',
    title: 'Portfolio Web — Huening Kai',
    subtitle: 'Aset dokumentasi terkait',
    note: 'Tersedia di folder dokumentasi projek/. Perlu konfirmasi bila ingin dikelompokkan ulang.',
    boardSlot: { col: 2, row: 1, tilt: 0.04, pinColor: '#8b5cf6' },
    images: [
      {
        label: 'Halaman Profil Web',
        thumbSrc: './assets/thumbs/huening-kai.jpg',
        fullSrc: './dokumentasi projek/Screenshot 2026-12-20 125849.png',
        alt: 'Tampilan halaman web profil bertema Huening Kai dari folder dokumentasi projek'
      }
    ]
  }
];

/**
 * Aset profil & sertifikat.
 */
export const PROFILE_PHOTO = {
  src: './desain/foto gua.jpeg',
  alt: 'Foto profil siswa Wildan Daffa Khoirurofi berseragam SMK Telkom Sidoarjo',
  available: true
};

export const CERTIFICATE_ASSET = {
  src: './dokumentasi projek/WhatsApp Image 2026-12-18 at 00.45.08.jpeg',
  alt: 'Sertifikat penghargaan Juara 3 Exploration Batch 1 Mini Hackathon — Wildan Daffa Khoirurofi',
  available: true,
  missingMessage: 'Sertifikat belum tersedia di folder desain/ atau dokumentasi projek/.'
};

/**
 * 8 Bagian Presentasi sesuai urutan wajib PRD §4.
 */
export const SECTIONS = [
  {
    id: 'pembuka',
    number: '01',
    shortTitle: 'Pembuka',
    title: 'Apa yang Tumbuh Selama 6 Bulan Ini',
    kicker: 'Yayasan Pendidikan Telkom — SMK Telkom Sidoarjo, Indonesia',
    accent: '#2563c7',
    zoneLabel: 'Meja Utama · Identitas',
    summary: 'Laporan hasil belajar semester ganjil Wildan Daffa Khoirurofi (Kelas X SIJA 2).',
    camera: {
      position: [0.18, 1.56, 2.75],
      target: [0.22, 0.96, -0.05]
    },
    mobileCamera: {
      position: [-0.2, 1.75, 2.85],
      target: [0, 0.86, 0]
    },
    overlaySide: 'right',
    type: 'intro',
    data: {
      institution: 'Yayasan Pendidikan Telkom — SMK Telkom Sidoarjo, Indonesia',
      name: 'Wildan Daffa Khoirurofi',
      className: 'X SIJA 2',
      photo: PROFILE_PHOTO
    },
    details: [
      'Presentasi ini merangkum perjalanan, adaptasi, keterampilan, pengalaman lomba, karya proyek, dan refleksi karakter selama 6 bulan pertama di SMK Telkom Sidoarjo.',
      'Kamu bisa menggunakan tombol Prev/Next, tombol panah keyboard, atau mengklik objek interaktif langsung di atas meja kerja 3D.'
    ]
  },
  {
    id: 'refleksi-umum',
    number: '02',
    shortTitle: 'Refleksi Umum',
    title: 'Refleksi Umum',
    kicker: 'Perubahan Pemahaman Diri & Target',
    accent: '#e0a800',
    zoneLabel: 'Buku Catatan · Refleksi',
    summary: 'Dari sekadar suka teknologi, kini saya memahami bahwa saya menyukai sistemnya.',
    camera: {
      position: [0.35, 1.48, 1.72],
      target: [0.32, 0.82, 0.1]
    },
    overlaySide: 'left',
    type: 'reflection',
    data: {
      before: 'Hal yang saya pahami tentang diri saya adalah saya seorang anak yang suka dengan teknologi.',
      after: 'Hal baru yang saya pahami tentang diri saya adalah saya suka pada sistemnya.',
      target: 'Mengembangkan skill di bidang web programming dan itu tercapai karena lomba dan tugas sekolah.',
      bestValue: 'Spreadsheet',
      improvementFocus: 'Matematika'
    },
    details: [
      'Perubahan terbesar selama satu semester adalah melihat teknologi bukan hanya sebagai alat pakai, tetapi bagaimana sebuah sistem bekerja dari awal sampai akhir.',
      'Target awal kelas X di bidang web programming dapat tercapai melalui latihan tugas sekolah serta pengalaman mengikuti lomba.'
    ]
  },
  {
    id: 'adaptasi-tools',
    number: '03',
    shortTitle: 'Adaptasi & Tools',
    title: 'Adaptasi Lingkungan & Pembelajaran',
    kicker: 'Sosial, Kedisiplinan, dan Tools Programming',
    accent: '#2fa39b',
    zoneLabel: 'Meja Samping Kiri · Binder & Tools',
    summary: 'Beradaptasi dengan teman tanpa membeda-bedakan, patuh aturan sekolah, dan mulai menguasai web programming.',
    camera: {
      position: [-1.18, 1.56, 2.15],
      target: [-1.72, 0.88, 0.18]
    },
    overlaySide: 'right',
    type: 'adaptation',
    data: {
      cards: [
        {
          label: 'Sosial dengan teman dan lingkungan',
          text: 'Saya berhasil beradaptasi dengan teman dengan berteman dengan semua orang tanpa membedakan kelas, kelamin, tinggi badan, berat badan, merk HP, dan lain-lain.'
        },
        {
          label: 'Aturan sekolah',
          text: 'Saya memahami dan mematuhi tata tertib sekolah dengan cukup baik seperti saya tidak pernah datang terlambat ke sekolah.'
        },
        {
          label: 'Keterampilan saya',
          text: 'Dari mata pelajaran umum dan produktif, saya menguasai keterampilan dasar seperti web programming dan saya mampu mengoperasikan beberapa tools programming.'
        }
      ],
      tools: ['VS Code', 'Hermes', 'Figma', 'Antigravity']
    },
    details: [
      'Empat tools programming yang sudah mampu dioperasikan pada semester ini: VS Code, Hermes, Figma, dan Antigravity.',
      'Kebiasaan datang tepat waktu menjadi bukti nyata penyesuaian terhadap tata tertib SMK Telkom Sidoarjo.'
    ]
  },
  {
    id: 'implementasi',
    number: '04',
    shortTitle: 'Implementasi',
    title: 'Implementasi Pembelajaran',
    kicker: 'Mapel Kejuruan & Dasar Pemrograman',
    accent: '#f97316',
    zoneLabel: 'Rak Meja Samping · Modul & Folder',
    summary: 'Penerapan pengolahan data dan web programming dari Informatika serta Dasar Pemrograman.',
    camera: {
      position: [-1.25, 1.52, 1.28],
      target: [-1.78, 0.95, -0.35]
    },
    overlaySide: 'right',
    type: 'implementation',
    data: {
      skillStatement: 'Pengolahan data dan web programming yang saya pelajari dari mapel kejuruan Informatika dan Dasar Pemrograman.',
      skills: ['Pengolahan Data', 'Web Programming'],
      subjects: ['Informatika', 'Dasar Pemrograman']
    },
    details: [
      'Pembelajaran dari kedua mata pelajaran ini menjadi fondasi saat mengerjakan proyek web maupun pengolahan data seperti Spreadsheet.'
    ]
  },
  {
    id: 'data-lomba',
    number: '05',
    shortTitle: 'Data Lomba',
    title: 'Data Lomba & Capaian',
    kicker: 'Juara 3 · Mini Hackathon 48 Jam',
    accent: '#b4232e',
    zoneLabel: 'Dinding Kiri · Bingkai Sertifikat',
    summary: 'Juara 3 Exploration (Batch 1) — Mini Hackathon mengubah ide menjadi karya digital menggunakan AI dalam 48 jam.',
    camera: {
      position: [-1.58, 1.82, 1.25],
      target: [-1.72, 1.82, -1.14]
    },
    overlaySide: 'right',
    type: 'competition',
    data: {
      organizer: 'Garuda Spark Innovation Hub in Collaboration with Ngalup.co (Sparkation) — Kementerian Komunikasi dan Digital Republik Indonesia.',
      competitionName: 'Exploration (Batch 1) — Mini Hackathon untuk ubah ide menjadi karya digital menggunakan AI dalam 48 jam.',
      achievement: 'Juara 3',
      learning: 'Penggunaan AI di bidang programming.',
      certificate: CERTIFICATE_ASSET
    },
    details: [
      'Lomba ini mendorong pemahaman praktis mengenai penggunaan AI dalam proses programming dengan batas waktu 48 jam.',
      'Klik bingkai sertifikat di dinding kiri atau tombol "Lihat Sertifikat Penghargaan" untuk memperbesar sertifikat asli.'
    ]
  },
  {
    id: 'portofolio',
    number: '06',
    shortTitle: 'Portofolio',
    title: 'Portofolio Proyek',
    kicker: 'Pegboard / Mading Dokumentasi Karya',
    accent: '#2563c7',
    zoneLabel: 'Dinding Utama · Mading Proyek',
    summary: 'Kumpulan screenshot proyek dari folder dokumentasi. Klik kartu di mading atau daftar di bawah untuk memperbesar gambar.',
    camera: {
      position: [0.0, 1.66, 2.48],
      target: [0.0, 1.44, -1.14]
    },
    overlaySide: 'bottom',
    type: 'portfolio',
    data: {
      projects: PORTFOLIO_PROJECTS
    },
    details: [
      'Beberapa proyek memiliki lebih dari satu screenshot (Resilience: 2 gambar, SmartStock: 2 gambar) yang dapat dijelajahi di dalam tampilan modal.',
      'Tidak ada deskripsi fungsi, teknologi, atau hasil tambahan di luar bukti visual pada aset sumber.'
    ]
  },
  {
    id: 'ujian-karakter',
    number: '07',
    shortTitle: 'Ujian Karakter',
    title: 'Nilai Ujian Karakter',
    kicker: 'Refleksi Enam Aspek Karakter',
    accent: '#16a34a',
    zoneLabel: 'Sudut Karpet · 6 Kartu Scrapbook',
    summary: 'Catatan perkembangan dan hal yang perlu diperbaiki pada Sholat, BTQ, Leadership, Literasi, Kebugaran, dan Beep Test.',
    camera: {
      position: [1.55, 1.92, 3.15],
      target: [1.1, 0.08, 1.38]
    },
    overlaySide: 'left',
    type: 'character',
    data: {
      items: [
        {
          id: 'sholat',
          name: 'Sholat',
          color: '#fef08a',
          text: 'Meningkatkan rasa tanggung jawab saya terhadap ibadah saya dan yang mungkin harus saya benahi adalah rasa ingin menunda-nunda sholat.'
        },
        {
          id: 'btq',
          name: 'BTQ',
          color: '#bbf7d0',
          text: "Kemampuan saya dalam membaca dan menulis Al-Qur'an meningkat dengan baik."
        },
        {
          id: 'leadership',
          name: 'Leadership',
          color: '#bfdbfe',
          text: 'Meningkatkan kedisiplinan dan rasa tanggung jawab saya dan yang harus diperbaiki rasa ingin mengeluh.'
        },
        {
          id: 'literasi',
          name: 'Literasi',
          color: '#fecdd3',
          text: 'Mendapat pemahaman lebih lanjut tentang buku yang saya baca dan untuk perbaikan mungkin saya akan mulai membaca buku non fiksi.'
        },
        {
          id: 'kebugaran',
          name: 'Kebugaran',
          color: '#fed7aa',
          text: 'Mendapat stamina yang cukup baik untuk lari dan senam tetapi saya harus memperbaiki kebugaran saya terutama untuk push up dan lain-lain.'
        },
        {
          id: 'beep-test',
          name: 'Beep Test',
          color: '#ddd6fe',
          text: 'Di beep test saya merasa sudah cukup baik dan mungkin untuk kedepannya bisa meningkatkan ke level selanjutnya.'
        }
      ]
    },
    details: [
      'Enam aspek karakter ini direfleksikan secara jujur sebagai bahan evaluasi menuju semester berikutnya.'
    ]
  },
  {
    id: 'pesan-orang-tua',
    number: '08',
    shortTitle: 'Pesan Orang Tua',
    title: 'Pesan untuk Orang Tua',
    kicker: 'Penutup & Ungkapan Terima Kasih',
    accent: '#d97706',
    zoneLabel: 'Sudut Kanan Meja · Bingkai & Lampu Hangat',
    summary: 'Ucapan terima kasih kepada orang tua atas kesempatan belajar dan membuktikan diri di SMK Telkom Sidoarjo.',
    camera: {
      position: [1.22, 1.42, 1.88],
      target: [1.65, 0.96, 0.02]
    },
    overlaySide: 'left',
    type: 'parents',
    data: {
      quote: 'Terima kasih sudah memberikan saya kesempatan untuk belajar dan membuktikan diri di SMK Telkom Sidoarjo ini.',
      author: 'Wildan Daffa Khoirurofi — X SIJA 2'
    },
    details: [
      'Ejaan dirapikan dari kutipan asli ("Trimakasih ... smk telkom sidarjo") menjadi Bahasa Indonesia baku tanpa mengubah makna.'
    ]
  }
];
