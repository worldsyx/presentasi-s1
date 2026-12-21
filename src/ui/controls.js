/**
 * Menghubungkan tombol navigasi, menu quick-jump, mode baca, mode 2D/3D,
 * tombol fullscreen/presentasi, serta shortcut keyboard.
 */
export function bindPresentationControls({
  sections,
  navigator,
  isModalOpen,
  onToggleReadMode,
  onToggle2DMode,
  onToggleFullscreen
}) {
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  const progressBar = document.getElementById('progress-fill');
  const counterEl = document.getElementById('nav-counter');
  const menuBtn = document.getElementById('btn-menu');
  const menuPanel = document.getElementById('quick-jump-menu');
  const menuList = document.getElementById('quick-jump-list');
  const readBtn = document.getElementById('btn-read-mode');
  const mode2DBtn = document.getElementById('btn-toggle-2d');
  const fullscreenBtn = document.getElementById('btn-fullscreen');
  const navDots = document.getElementById('nav-dots');

  // Bangun item menu lompat bagian
  const menuButtons = [];
  const dotButtons = [];

  sections.forEach((sec, idx) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'jump-item';
    btn.innerHTML = `<span class="jump-num">${sec.number}</span><span>${sec.shortTitle}</span>`;
    btn.addEventListener('click', () => {
      navigator.goToIndex(idx);
      closeMenu();
    });
    li.appendChild(btn);
    menuList.appendChild(li);
    menuButtons.push(btn);

    if (navDots) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'step-dot';
      dot.setAttribute('aria-label', `Menuju bagian ${sec.number}: ${sec.shortTitle}`);
      dot.addEventListener('click', () => navigator.goToIndex(idx));
      navDots.appendChild(dot);
      dotButtons.push(dot);
    }
  });

  const closeMenu = () => {
    menuPanel.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  const toggleMenu = () => {
    const isOpen = !menuPanel.hidden;
    menuPanel.hidden = isOpen;
    menuBtn.setAttribute('aria-expanded', String(!isOpen));
  };

  menuBtn.addEventListener('click', toggleMenu);

  // Tutup menu jika klik di luar
  document.addEventListener('click', (event) => {
    if (menuPanel.hidden) return;
    if (!menuPanel.contains(event.target) && !menuBtn.contains(event.target)) {
      closeMenu();
    }
  });

  prevBtn.addEventListener('click', () => navigator.prev());
  nextBtn.addEventListener('click', () => navigator.next());

  readBtn.addEventListener('click', () => {
    const active = onToggleReadMode();
    readBtn.setAttribute('aria-pressed', String(active));
  });

  mode2DBtn.addEventListener('click', () => {
    const is2D = onToggle2DMode();
    mode2DBtn.setAttribute('aria-pressed', String(is2D));
    mode2DBtn.querySelector('span').textContent = is2D ? 'Mode 3D' : 'Mode 2D';
  });

  fullscreenBtn.addEventListener('click', () => onToggleFullscreen());

  const syncFullscreenLabel = () => {
    const isFs = Boolean(document.fullscreenElement);
    fullscreenBtn.setAttribute('aria-pressed', String(isFs));
    fullscreenBtn.setAttribute('aria-label', isFs ? 'Keluar dari mode layar penuh' : 'Masuk ke mode layar penuh (Fullscreen)');
    fullscreenBtn.setAttribute('title', isFs ? 'Keluar Fullscreen' : 'Fullscreen');
    fullscreenBtn.querySelector('span').textContent = isFs ? 'Keluar Fullscreen' : 'Fullscreen';
  };
  document.addEventListener('fullscreenchange', syncFullscreenLabel);

  // Keyboard navigation global (ArrowLeft, ArrowRight, Space, Escape untuk menu)
  document.addEventListener('keydown', (event) => {
    if (isModalOpen()) return;

    const tag = event.target?.tagName?.toLowerCase();
    const isFormEl = tag === 'input' || tag === 'textarea' || tag === 'select' || event.target?.isContentEditable;

    if (event.key === 'Escape' && !menuPanel.hidden) {
      closeMenu();
      menuBtn.focus();
      return;
    }

    if (isFormEl) return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      navigator.next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      navigator.prev();
    } else if (event.code === 'Space' && tag !== 'button' && tag !== 'a') {
      event.preventDefault();
      navigator.next();
    }
  });

  const updateState = (index, total) => {
    const pct = ((index + 1) / total) * 100;
    progressBar.style.width = `${pct}%`;
    counterEl.textContent = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === total - 1;
    nextBtn.querySelector('span').textContent = index === total - 1 ? 'Selesai' : 'Next';

    menuButtons.forEach((btn, idx) => {
      btn.setAttribute('aria-current', idx === index ? 'step' : 'false');
      btn.classList.toggle('is-active', idx === index);
    });

    dotButtons.forEach((dot, idx) => {
      dot.setAttribute('aria-current', idx === index ? 'step' : 'false');
      dot.classList.toggle('is-active', idx === index);
    });
  };

  const set2DButtonState = (is2D, webglSupported) => {
    mode2DBtn.setAttribute('aria-pressed', String(is2D));
    mode2DBtn.querySelector('span').textContent = is2D ? 'Mode 3D' : 'Mode 2D';
    if (!webglSupported) {
      mode2DBtn.disabled = true;
      mode2DBtn.querySelector('span').textContent = 'Mode 2D Aktif';
    }
  };

  return {
    updateState,
    set2DButtonState
  };
}
