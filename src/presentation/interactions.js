import * as THREE from 'three';

/**
 * Raycaster interaksi objek 3D:
 * - Membedakan klik dari drag OrbitControls (toleransi perpindahan <= 6px).
 * - Menampilkan tooltip singkat untuk objek interaktif.
 * - Mengarahkan klik kartu proyek langsung ke modal lightbox (tanpa zoom berlebihan).
 */
export function createInteractionManager({
  canvas,
  camera,
  interactables,
  tooltipEl,
  onSelectSection,
  onOpenProject,
  onOpenCertificate
}) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  let downX = 0;
  let downY = 0;
  let hoveredRoot = null;
  let active = true;

  const updatePointer = (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
  };

  const findHit = (event) => {
    updatePointer(event);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactables, false);
    return hits.length > 0 ? hits[0].object : null;
  };

  const clearHover = () => {
    if (hoveredRoot) {
      canvas.style.cursor = 'grab';
      hoveredRoot = null;
    }
    if (tooltipEl) {
      tooltipEl.hidden = true;
    }
  };

  const handlePointerDown = (event) => {
    downX = event.clientX;
    downY = event.clientY;
  };

  const handlePointerMove = (event) => {
    if (!active) return;
    // Jangan ganggu jika sedang drag
    if (event.buttons > 0) {
      clearHover();
      return;
    }

    const hit = findHit(event);
    if (!hit) {
      clearHover();
      return;
    }

    const { hoverLabel, interactiveRoot } = hit.userData;
    hoveredRoot = interactiveRoot || hit;
    canvas.style.cursor = 'pointer';

    if (tooltipEl && hoverLabel) {
      tooltipEl.textContent = hoverLabel;
      tooltipEl.hidden = false;
      const offsetX = Math.min(window.innerWidth - 220, event.clientX + 14);
      const offsetY = Math.max(12, event.clientY - 36);
      tooltipEl.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
    }
  };

  const handlePointerUp = (event) => {
    if (!active) return;
    const dist = Math.hypot(event.clientX - downX, event.clientY - downY);
    if (dist > 6) return; // Ini drag OrbitControls, bukan klik

    const hit = findHit(event);
    if (!hit) return;

    const { sectionIndex, action, projectId } = hit.userData;

    if (action === 'open-project' && projectId) {
      onOpenProject(projectId);
      return;
    }

    if (action === 'open-certificate') {
      if (typeof sectionIndex === 'number') onSelectSection(sectionIndex);
      onOpenCertificate();
      return;
    }

    if (typeof sectionIndex === 'number') {
      onSelectSection(sectionIndex);
    }
  };

  const handlePointerLeave = () => clearHover();

  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointerleave', handlePointerLeave);

  return {
    setActive(flag) {
      active = flag;
      if (!flag) clearHover();
    },
    dispose() {
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      clearHover();
    }
  };
}
