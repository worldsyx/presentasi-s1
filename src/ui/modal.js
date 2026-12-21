import { ASSET_MISSING_LABEL } from '../presentation/sections.js';

/**
 * Mengelola native <dialog closedby="any"> untuk preview galeri portofolio & sertifikat.
 * Mengikuti panduan aksesibilitas & modern-web-guidance:
 * - Tidak menambahkan role="dialog", aria-modal, atau focus trap manual.
 * - Menggunakan closedby="any" + fallback pointerdown/pointerup untuk Safari/browser lama.
 * - Mereset dialog.returnValue setiap kali ditutup.
 */
export function createPreviewModal(dialogEl) {
  const titleEl = dialogEl.querySelector('#preview-title');
  const subtitleEl = dialogEl.querySelector('#preview-subtitle');
  const stageEl = dialogEl.querySelector('#preview-stage');
  const captionEl = dialogEl.querySelector('#preview-caption');
  const noteEl = dialogEl.querySelector('#preview-note');
  const navEl = dialogEl.querySelector('#preview-gallery-nav');
  const prevBtn = dialogEl.querySelector('#preview-prev');
  const nextBtn = dialogEl.querySelector('#preview-next');
  const counterEl = dialogEl.querySelector('#preview-counter');

  let currentImages = [];
  let currentIndex = 0;

  // Fallback light-dismiss hanya bila browser belum mendukung closedBy
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (event) => {
      const rect = dialogEl.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };
    let pressedOutside = false;
    dialogEl.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    dialogEl.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) dialogEl.close();
      pressedOutside = false;
    });
  }

  dialogEl.addEventListener('close', () => {
    dialogEl.returnValue = '';
  });

  const renderFallback = (message) => {
    stageEl.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'asset-fallback asset-fallback--modal';
    box.innerHTML = `
      <svg aria-hidden="true" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="5" width="18" height="14" rx="2"></rect>
        <path d="M3 15l5-5 4 4 3-3 6 6"></path>
        <circle cx="8.5" cy="9.5" r="1.5"></circle>
      </svg>
      <strong>${ASSET_MISSING_LABEL}</strong>
      <p>${message}</p>
    `;
    stageEl.appendChild(box);
  };

  const renderSlide = () => {
    const item = currentImages[currentIndex];
    if (!item) return;

    stageEl.innerHTML = '';
    const img = document.createElement('img');
    img.src = item.thumbSrc || item.fullSrc;
    img.alt = item.alt || item.label || 'Preview aset proyek';
    img.className = 'preview-image';
    img.loading = 'eager';

    img.addEventListener('error', () => {
      renderFallback('File gambar tidak ditemukan atau gagal dimuat.');
    });

    stageEl.appendChild(img);
    captionEl.textContent = item.label || '';

    if (currentImages.length > 1) {
      navEl.hidden = false;
      counterEl.textContent = `${currentIndex + 1} / ${currentImages.length}`;
      prevBtn.disabled = currentIndex === 0;
      nextBtn.disabled = currentIndex === currentImages.length - 1;
    } else {
      navEl.hidden = true;
    }
  };

  prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
      currentIndex -= 1;
      renderSlide();
    }
  });

  nextBtn.addEventListener('click', () => {
    if (currentIndex < currentImages.length - 1) {
      currentIndex += 1;
      renderSlide();
    }
  });

  // Navigasi galeri dengan panah kiri/kanan saat modal terbuka
  dialogEl.addEventListener('keydown', (event) => {
    if (currentImages.length <= 1) return;
    if (event.key === 'ArrowLeft' && currentIndex > 0) {
      event.stopPropagation();
      currentIndex -= 1;
      renderSlide();
    } else if (event.key === 'ArrowRight' && currentIndex < currentImages.length - 1) {
      event.stopPropagation();
      currentIndex += 1;
      renderSlide();
    }
  });

  const openProject = (project, startIndex = 0) => {
    if (!project) return;
    currentImages = project.images || [];
    currentIndex = Math.max(0, Math.min(currentImages.length - 1, startIndex));
    titleEl.textContent = project.title;
    subtitleEl.textContent = project.subtitle || '';
    if (project.note) {
      noteEl.textContent = project.note;
      noteEl.hidden = false;
    } else {
      noteEl.hidden = true;
    }
    renderSlide();
    if (!dialogEl.open) dialogEl.showModal();
  };

  const openCertificate = (competitionData) => {
    currentImages = [];
    navEl.hidden = true;
    titleEl.textContent = 'Sertifikat Penghargaan — Juara 3';
    subtitleEl.textContent = competitionData.competitionName;
    captionEl.textContent = competitionData.organizer;
    if (competitionData.certificate.available && competitionData.certificate.src) {
      noteEl.hidden = true;
      currentImages = [
        {
          fullSrc: competitionData.certificate.src,
          alt: competitionData.certificate.alt,
          label: 'Sertifikat Penghargaan — Juara 3 (Wildan Daffa Khoirurofi)'
        }
      ];
      currentIndex = 0;
      renderSlide();
    } else {
      noteEl.textContent = competitionData.certificate.missingMessage;
      noteEl.hidden = false;
      renderFallback(
        'File sertifikat lomba Juara 3 (Exploration Batch 1 — Garuda Spark × Ngalup.co / Komdigi RI) belum tersedia di folder aset.'
      );
    }

    if (!dialogEl.open) dialogEl.showModal();
  };

  return {
    openProject,
    openCertificate,
    isOpen: () => dialogEl.open
  };
}
