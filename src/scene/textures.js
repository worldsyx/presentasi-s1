import * as THREE from 'three';

/**
 * Helper pembuat tekstur Canvas 2D bergaya Playful Tactile Workspace / Scrapbook.
 * Semua tekstur menggunakan colorSpace SRGB agar warna akurat dengan ACESFilmicToneMapping.
 */
function finishTexture(canvas, { repeat = null, anisotropy = 4 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createWoodTexture({ base = '#c89b6e', grain = '#a5774b', planks = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  // Serat kayu halus
  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * 512;
    ctx.strokeStyle = grain;
    ctx.globalAlpha = 0.06 + (i % 5) * 0.025;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 64) {
      const wave = Math.sin(x * 0.015 + i * 0.4) * 3.5;
      ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  ctx.globalAlpha = 1;

  if (planks) {
    const rows = 4;
    const h = 512 / rows;
    for (let r = 0; r < rows; r++) {
      // Variasi nada warna tiap papan
      ctx.fillStyle = r % 2 === 0 ? 'rgba(255,244,225,0.08)' : 'rgba(90,55,28,0.07)';
      ctx.fillRect(0, r * h, 512, h);

      ctx.strokeStyle = 'rgba(72,44,22,0.28)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, r * h);
      ctx.lineTo(512, r * h);
      ctx.stroke();

      const jointX = ((r * 197 + 90) % 440) + 36;
      ctx.beginPath();
      ctx.moveTo(jointX, r * h);
      ctx.lineTo(jointX, (r + 1) * h);
      ctx.stroke();
    }
    return finishTexture(canvas, { repeat: [4, 4] });
  }

  return finishTexture(canvas, { repeat: [1, 1] });
}

export function createCuttingMatTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Biru blueprint khas referensi desain
  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#2a6fd6');
  grad.addColorStop(1, '#1d53ab');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Noise halus agar terasa seperti karet mat
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect((i * 73) % 1024, (i * 139) % 512, 2, 2);
  }

  // Grid minor
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 1;
  const step = 32;
  for (let x = 32; x <= 992; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 32);
    ctx.lineTo(x, 480);
    ctx.stroke();
  }
  for (let y = 32; y <= 480; y += step) {
    ctx.beginPath();
    ctx.moveTo(32, y);
    ctx.lineTo(992, y);
    ctx.stroke();
  }

  // Grid mayor
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 2;
  for (let x = 32; x <= 992; x += step * 4) {
    ctx.beginPath();
    ctx.moveTo(x, 32);
    ctx.lineTo(x, 480);
    ctx.stroke();
  }
  for (let y = 32; y <= 480; y += step * 4) {
    ctx.beginPath();
    ctx.moveTo(32, y);
    ctx.lineTo(992, y);
    ctx.stroke();
  }

  // Bingkai luar + tanda sudut
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 960, 448);

  // Label angka penggaris kecil
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  for (let i = 0; i <= 7; i++) {
    ctx.fillText(String(i * 10), 32 + i * step * 4, 24);
    ctx.fillText(String(i * 10), 32 + i * step * 4, 502);
  }

  // Label kecil X SIJA 2
  ctx.textAlign = 'left';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('SMK TELKOM SIDOARJO · X SIJA 2', 50, 462);

  return finishTexture(canvas);
}

export function createPegboardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Permukaan papan krem hangat agar screenshot berwarna menonjol
  ctx.fillStyle = '#efe7d8';
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle top banner accent
  ctx.fillStyle = '#2563c7';
  ctx.fillRect(0, 0, 1024, 18);

  // Pola lubang pegboard rapi
  for (let y = 44; y < 490; y += 34) {
    for (let x = 36; x < 1000; x += 34) {
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = '#b9aa92';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y - 1, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = '#8b7b64';
      ctx.fill();
    }
  }

  // Label judul kecil di papan (berada di pita atas biru agar tidak tertumpuk pin)
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PORTOFOLIO PROYEK · KLIK KARTU DI MADING UNTUK PREVIEW', 512, 10);

  return finishTexture(canvas);
}

export function createRugTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f3ece0';
  ctx.fillRect(0, 0, 512, 512);

  // Tekstur anyaman halus
  ctx.strokeStyle = 'rgba(180, 158, 128, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 512; i += 10) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Border biru & kuning lembut
  ctx.strokeStyle = '#2563c7';
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 464, 464);

  ctx.strokeStyle = '#f5c84c';
  ctx.lineWidth = 6;
  ctx.setLineDash([16, 12]);
  ctx.strokeRect(46, 46, 420, 420);
  ctx.setLineDash([]);

  // Judul sudut halus
  ctx.fillStyle = '#334155';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('REFLEKSI KARAKTER', 256, 86);

  return finishTexture(canvas);
}

export function createNotebookPageTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, 512, 512);

  // Garis margin merah muda
  ctx.strokeStyle = 'rgba(239, 91, 140, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(58, 0);
  ctx.lineTo(58, 512);
  ctx.stroke();

  // Garis buku tulis biru lembut
  ctx.strokeStyle = 'rgba(37, 99, 199, 0.2)';
  ctx.lineWidth = 1.5;
  for (let y = 56; y < 490; y += 28) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(492, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#1e2433';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('Refleksi 6 Bulan', 76, 82);

  ctx.fillStyle = '#475569';
  ctx.font = '20px sans-serif';
  ctx.fillText('• Suka teknologi → sistemnya', 76, 140);
  ctx.fillText('• Target: Web Programming', 76, 196);
  ctx.fillText('• Terbesar: Spreadsheet', 76, 252);
  ctx.fillText('• Fokus: Matematika', 76, 308);

  // Stempel garis kuning highlighter
  ctx.fillStyle = 'rgba(245, 200, 76, 0.42)';
  ctx.fillRect(72, 232, 300, 28);
  ctx.fillStyle = 'rgba(239, 91, 140, 0.25)';
  ctx.fillRect(72, 288, 250, 28);

  return finishTexture(canvas);
}

export function createLabelTexture({
  title,
  subtitle = '',
  bg = '#ffffff',
  fg = '#1e2433',
  accent = '#2563c7',
  width = 512,
  height = 256,
  centered = true
}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Aksen pita atas
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, width, Math.round(height * 0.16));

  ctx.fillStyle = fg;
  ctx.textAlign = centered ? 'center' : 'left';
  ctx.textBaseline = 'middle';

  const tx = centered ? width / 2 : 34;
  const ty = subtitle ? height * 0.5 : height * 0.56;
  ctx.font = `bold ${Math.round(height * 0.22)}px sans-serif`;
  ctx.fillText(title, tx, ty, width - 56);

  if (subtitle) {
    ctx.fillStyle = '#475569';
    ctx.font = `600 ${Math.round(height * 0.11)}px sans-serif`;
    ctx.fillText(subtitle, tx, height * 0.75, width - 56);
  }

  return finishTexture(canvas);
}

export function createCertificatePlaceholderTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fdf8ee';
  ctx.fillRect(0, 0, 768, 540);

  // Border putus-putus menandakan placeholder jujur
  ctx.strokeStyle = '#c29b54';
  ctx.lineWidth = 6;
  ctx.strokeRect(26, 26, 716, 488);

  ctx.strokeStyle = '#b4232e';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.strokeRect(44, 44, 680, 452);
  ctx.setLineDash([]);

  // Ikon medali sederhana
  ctx.beginPath();
  ctx.arc(384, 155, 52, 0, Math.PI * 2);
  ctx.fillStyle = '#f5c84c';
  ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#7c2d12';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('#3', 384, 158);

  ctx.fillStyle = '#b4232e';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('JUARA 3 · MINI HACKATHON', 384, 250);

  ctx.fillStyle = '#1e2433';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Exploration (Batch 1) · 48 Jam', 384, 294);

  ctx.fillStyle = '#64748b';
  ctx.font = '600 18px sans-serif';
  ctx.fillText('Garuda Spark Innovation Hub × Ngalup.co', 384, 336);
  ctx.fillText('Komdigi RI', 384, 364);

  // Label jujur: aset belum tersedia
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(184, 412, 400, 48);
  ctx.fillStyle = '#334155';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Aset sertifikat belum tersedia', 384, 437);

  return finishTexture(canvas);
}

export function createGreetingCardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fff9f0';
  ctx.fillRect(0, 0, 512, 640);

  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 464, 592);

  // Hati sederhana hangat
  ctx.fillStyle = '#ef5b8c';
  ctx.beginPath();
  ctx.moveTo(256, 200);
  ctx.bezierCurveTo(256, 170, 205, 130, 176, 170);
  ctx.bezierCurveTo(150, 205, 195, 250, 256, 290);
  ctx.bezierCurveTo(317, 250, 362, 205, 336, 170);
  ctx.bezierCurveTo(307, 130, 256, 170, 256, 200);
  ctx.fill();

  ctx.fillStyle = '#1e2433';
  ctx.textAlign = 'center';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText('Terima Kasih', 256, 365);

  ctx.fillStyle = '#92400e';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('untuk Orang Tua', 256, 412);

  ctx.fillStyle = '#475569';
  ctx.font = '20px sans-serif';
  ctx.fillText('SMK Telkom Sidoarjo', 256, 515);
  ctx.fillText('Wildan Daffa K. · X SIJA 2', 256, 552);

  return finishTexture(canvas);
}

export function createLaptopScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#162036';
  ctx.fillRect(0, 0, 512, 320);

  // Top bar editor
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 30);
  ['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(20 + i * 20, 15, 5, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });

  // Potongan garis kode dekoratif (bukan teks konten utama)
  const lines = [
    { w: 180, c: '#60a5fa', x: 34 },
    { w: 250, c: '#34d399', x: 56 },
    { w: 210, c: '#fbbf24', x: 56 },
    { w: 140, c: '#f472b6', x: 56 },
    { w: 90, c: '#94a3b8', x: 34 },
    { w: 280, c: '#38bdf8', x: 34 },
    { w: 200, c: '#a78bfa', x: 56 },
    { w: 240, c: '#34d399', x: 56 },
    { w: 110, c: '#fbbf24', x: 34 }
  ];
  lines.forEach((line, idx) => {
    ctx.fillStyle = line.c;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(line.x, 58 + idx * 24, line.w, 10);
  });
  ctx.globalAlpha = 1;

  // Panel preview kecil di kanan
  ctx.fillStyle = '#2563c7';
  ctx.fillRect(356, 56, 128, 210);
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(368, 70, 104, 182);
  ctx.fillStyle = '#f5c84c';
  ctx.fillRect(378, 84, 84, 34);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(378, 130, 84, 12);
  ctx.fillRect(378, 152, 68, 12);
  ctx.fillRect(378, 174, 84, 12);
  ctx.fillStyle = '#ef5b8c';
  ctx.fillRect(378, 206, 52, 24);

  return finishTexture(canvas);
}

export function createCharacterCardTexture(title, bg, index) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 320, 400);

  // Tape strip dekoratif di atas
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillRect(104, 0, 112, 28);

  // Nomor lingkaran
  ctx.beginPath();
  ctx.arc(160, 108, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#1e2433';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`0${index + 1}`, 160, 110);

  ctx.fillStyle = '#1e2433';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText(title, 160, 214, 270);

  // Garis catatan dekoratif
  ctx.fillStyle = 'rgba(30,36,51,0.22)';
  ctx.fillRect(52, 274, 216, 8);
  ctx.fillRect(52, 298, 184, 8);
  ctx.fillRect(52, 322, 146, 8);

  return finishTexture(canvas);
}

export function createImageFallbackTexture(label = 'Aset belum tersedia') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(20, 20, 472, 280);
  ctx.setLineDash([]);

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 160);

  return finishTexture(canvas);
}
