import { ASSET_MISSING_LABEL } from '../presentation/sections.js';

/**
 * Helper aman membuat elemen <img> dengan fallback konsisten jika gagal dimuat.
 */
function createSafeImage({ src, alt, className = '', fallbackText = ASSET_MISSING_LABEL, loading = 'lazy' }) {
  const wrapper = document.createElement('div');
  wrapper.className = `safe-image-wrap ${className}`.trim();

  if (!src) {
    wrapper.innerHTML = `<div class="asset-fallback"><span>${fallbackText}</span></div>`;
    return wrapper;
  }

  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  img.loading = loading;
  img.addEventListener('error', () => {
    wrapper.innerHTML = `<div class="asset-fallback"><span>${fallbackText}</span></div>`;
  });
  wrapper.appendChild(img);
  return wrapper;
}

/**
 * Merender kartu overlay HTML/CSS untuk tiap bagian presentasi.
 * Teks utama selalu di HTML/CSS (bukan tekstur 3D) agar kontras dan keterbacaan optimal.
 */
export function createOverlayRenderer(containerEl, { onOpenProject, onOpenCertificate, liveRegionEl } = {}) {
  let detailsExpanded = false;

  const buildBody = (section) => {
    const body = document.createElement('div');
    body.className = 'card-body';

    switch (section.type) {
      case 'intro': {
        const grid = document.createElement('div');
        grid.className = 'intro-layout';

        const photo = createSafeImage({
          src: section.data.photo.src,
          alt: section.data.photo.alt,
          className: 'intro-photo',
          fallbackText: 'Foto profil belum tersedia',
          loading: 'eager'
        });

        const info = document.createElement('div');
        info.className = 'intro-meta';
        info.innerHTML = `
          <div class="id-badge">
            <span class="id-label">Nama</span>
            <strong>${section.data.name}</strong>
          </div>
          <div class="id-badge">
            <span class="id-label">Kelas</span>
            <strong>${section.data.className}</strong>
          </div>
        `;
        grid.append(photo, info);
        body.appendChild(grid);
        break;
      }

      case 'reflection': {
        const items = [
          { label: 'Sebelum masuk SMK Telkom Sidoarjo', text: section.data.before, tone: 'neutral' },
          { label: 'Setelah masuk SMK Telkom Sidoarjo', text: section.data.after, tone: 'blue' },
          { label: 'Target & harapan awal Kelas X', text: section.data.target, tone: 'teal' }
        ];
        const list = document.createElement('div');
        list.className = 'stack-list';
        items.forEach((it) => {
          const item = document.createElement('div');
          item.className = `info-block info-block--${it.tone}`;
          item.innerHTML = `<span class="block-label">${it.label}</span><p>${it.text}</p>`;
          list.appendChild(item);
        });
        body.appendChild(list);

        const stickies = document.createElement('div');
        stickies.className = 'sticky-row';
        stickies.innerHTML = `
          <div class="sticky-note sticky-note--yellow">
            <span>Nilai terbesar 1 semester</span>
            <strong>${section.data.bestValue}</strong>
          </div>
          <div class="sticky-note sticky-note--pink">
            <span>Fokus perbaikan berikutnya</span>
            <strong>${section.data.improvementFocus}</strong>
          </div>
        `;
        body.appendChild(stickies);
        break;
      }

      case 'adaptation': {
        const list = document.createElement('div');
        list.className = 'stack-list';
        section.data.cards.forEach((card) => {
          const item = document.createElement('div');
          item.className = 'binder-card';
          item.innerHTML = `<span class="block-label">${card.label}</span><p>${card.text}</p>`;
          list.appendChild(item);
        });
        body.appendChild(list);

        const toolWrap = document.createElement('div');
        toolWrap.className = 'tools-row';
        toolWrap.setAttribute('aria-label', 'Tools programming');
        section.data.tools.forEach((tool) => {
          const badge = document.createElement('span');
          badge.className = 'tool-badge';
          badge.textContent = tool;
          toolWrap.appendChild(badge);
        });
        body.appendChild(toolWrap);
        break;
      }

      case 'implementation': {
        const stmt = document.createElement('p');
        stmt.className = 'lead-copy';
        stmt.textContent = section.data.skillStatement;
        body.appendChild(stmt);

        const cols = document.createElement('div');
        cols.className = 'two-col-chips';
        cols.innerHTML = `
          <div class="info-block info-block--blue">
            <span class="block-label">Keterampilan spesifik</span>
            <div class="chip-group">
              ${section.data.skills.map((s) => `<span class="chip">${s}</span>`).join('')}
            </div>
          </div>
          <div class="info-block info-block--orange">
            <span class="block-label">Mata pelajaran kejuruan</span>
            <div class="chip-group">
              ${section.data.subjects.map((s) => `<span class="chip chip--warm">${s}</span>`).join('')}
            </div>
          </div>
        `;
        body.appendChild(cols);
        break;
      }

      case 'competition': {
        const medal = document.createElement('div');
        medal.className = 'achievement-banner';
        medal.innerHTML = `
          <span class="achievement-pill">${section.data.achievement}</span>
          <div>
            <strong>${section.data.competitionName}</strong>
            <p>${section.data.organizer}</p>
          </div>
        `;
        body.appendChild(medal);

        const learning = document.createElement('div');
        learning.className = 'info-block info-block--teal';
        learning.innerHTML = `<span class="block-label">Pembelajaran utama</span><p>${section.data.learning}</p>`;
        body.appendChild(learning);

        const certBtn = document.createElement('button');
        certBtn.type = 'button';
        certBtn.className = 'cert-trigger';
        certBtn.innerHTML = section.data.certificate.available
          ? 'Lihat Sertifikat Penghargaan'
          : `<span class="dot-missing" aria-hidden="true"></span> Status Sertifikat: ${ASSET_MISSING_LABEL}`;
        certBtn.addEventListener('click', () => {
          if (onOpenCertificate) onOpenCertificate();
        });
        body.appendChild(certBtn);
        break;
      }

      case 'portfolio': {
        const grid = document.createElement('div');
        grid.className = 'portfolio-grid';
        section.data.projects.forEach((proj) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'portfolio-card';
          btn.setAttribute('aria-label', `Buka preview proyek ${proj.title}`);

          const thumbWrap = createSafeImage({
            src: proj.images[0]?.thumbSrc,
            alt: proj.images[0]?.alt || proj.title,
            className: 'portfolio-thumb',
            fallbackText: ASSET_MISSING_LABEL,
            loading: 'lazy'
          });

          const meta = document.createElement('div');
          meta.className = 'portfolio-meta';
          meta.innerHTML = `
            <strong>${proj.title}</strong>
            <span>${proj.images.length > 1 ? `${proj.images.length} gambar` : '1 gambar'}</span>
          `;

          btn.append(thumbWrap, meta);
          btn.addEventListener('click', () => {
            if (onOpenProject) onOpenProject(proj.id);
          });
          grid.appendChild(btn);
        });
        body.appendChild(grid);
        break;
      }

      case 'character': {
        const grid = document.createElement('div');
        grid.className = 'character-grid';
        section.data.items.forEach((item, idx) => {
          const card = document.createElement('article');
          card.className = 'char-card';
          card.style.setProperty('--card-tint', item.color);
          card.innerHTML = `
            <div class="char-head">
              <span class="char-num">0${idx + 1}</span>
              <h3>${item.name}</h3>
            </div>
            <p>${item.text}</p>
          `;
          grid.appendChild(card);
        });
        body.appendChild(grid);
        break;
      }

      case 'parents': {
        const figure = document.createElement('figure');
        figure.className = 'parent-quote';
        figure.innerHTML = `
          <blockquote>“${section.data.quote}”</blockquote>
          <figcaption>— ${section.data.author}</figcaption>
        `;
        body.appendChild(figure);
        break;
      }

      default:
        break;
    }

    return body;
  };

  const render = (section, { total = 8 } = {}) => {
    detailsExpanded = false;
    containerEl.dataset.side = section.overlaySide || 'right';
    containerEl.style.setProperty('--section-accent', section.accent || '#2563c7');

    const article = document.createElement('article');
    article.className = 'story-card';

    // Tape strip dekoratif halus di atas kartu scrapbook
    const tape = document.createElement('div');
    tape.className = 'card-tape';
    tape.setAttribute('aria-hidden', 'true');
    article.appendChild(tape);

    const header = document.createElement('header');
    header.className = 'card-header';
    header.innerHTML = `
      <div class="card-meta-row">
        <span class="step-pill">${section.number} / 0${total}</span>
        <span class="zone-chip">${section.zoneLabel}</span>
      </div>
      <p class="card-kicker">${section.kicker}</p>
      <h1 class="card-title" id="section-heading" tabindex="-1">${section.title}</h1>
      <p class="card-summary">${section.summary}</p>
    `;
    article.appendChild(header);

    article.appendChild(buildBody(section));

    if (section.details && section.details.length > 0) {
      const detailId = `details-${section.id}`;
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'details-toggle';
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-controls', detailId);
      toggleBtn.textContent = 'Baca selengkapnya';

      const detailPanel = document.createElement('div');
      detailPanel.id = detailId;
      detailPanel.className = 'details-panel';
      detailPanel.hidden = true;
      section.details.forEach((line) => {
        const p = document.createElement('p');
        p.textContent = line;
        detailPanel.appendChild(p);
      });

      toggleBtn.addEventListener('click', () => {
        detailsExpanded = !detailsExpanded;
        toggleBtn.setAttribute('aria-expanded', String(detailsExpanded));
        toggleBtn.textContent = detailsExpanded ? 'Tutup detail' : 'Baca selengkapnya';
        detailPanel.hidden = !detailsExpanded;
      });

      article.append(toggleBtn, detailPanel);
    }

    containerEl.innerHTML = '';
    containerEl.appendChild(article);

    // Perbarui judul tab halaman dan pengumuman polite screen reader
    document.title = `${section.number}/0${total} ${section.shortTitle} — Apa yang Tumbuh Selama 6 Bulan Ini`;
    if (liveRegionEl) {
      liveRegionEl.textContent = `Bagian ${section.number} dari ${total}: ${section.title}`;
    }
  };

  return { render };
}
