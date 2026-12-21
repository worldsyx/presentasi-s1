import * as THREE from 'three';
import { SECTIONS, PORTFOLIO_PROJECTS } from './presentation/sections.js';
import { createNavigator } from './presentation/navigation.js';
import { createInteractionManager } from './presentation/interactions.js';
import { setupLighting } from './scene/lighting.js';
import { buildWorkspaceScene } from './scene/room.js';
import { createCameraController } from './scene/camera.js';
import { createOverlayRenderer } from './ui/overlay.js';
import { createPreviewModal } from './ui/modal.js';
import { bindPresentationControls } from './ui/controls.js';

function detectWebGL() {
  try {
    const testCanvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function showLoading(visible) {
  const loader = document.getElementById('loading-overlay');
  if (!loader) return;
  loader.classList.toggle('is-hidden', !visible);
  loader.setAttribute('aria-hidden', String(!visible));
}

function init() {
  const canvas = document.getElementById('workspace-canvas');
  const overlayEl = document.getElementById('section-overlay');
  const tooltipEl = document.getElementById('hover-tooltip');
  const liveRegionEl = document.getElementById('sr-announcer');
  const dialogEl = document.getElementById('preview-dialog');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileQuery = window.matchMedia('(max-width: 767px)');

  const webglSupported = detectWebGL();
  let is2DMode = !webglSupported;
  let isReadMode = false;

  // === Modal preview (native <dialog closedby="any">) ===
  const previewModal = createPreviewModal(dialogEl);

  const openProjectById = (projectId) => {
    const project = PORTFOLIO_PROJECTS.find((p) => p.id === projectId);
    if (project) previewModal.openProject(project, 0);
  };

  const openCertificateModal = () => {
    const competitionSection = SECTIONS.find((s) => s.type === 'competition');
    if (competitionSection) previewModal.openCertificate(competitionSection.data);
  };

  // === Overlay HTML/CSS ===
  const overlayRenderer = createOverlayRenderer(overlayEl, {
    onOpenProject: openProjectById,
    onOpenCertificate: openCertificateModal,
    liveRegionEl
  });

  // === Three.js Setup (hanya jika WebGL tersedia) ===
  let renderer = null;
  let scene = null;
  let room = null;
  let cameraCtrl = null;
  let interactions = null;
  let rafId = 0;

  const getCameraPreset = (section) => {
    if (mobileQuery.matches && section.mobileCamera) return section.mobileCamera;
    return section.camera;
  };

  const init3D = () => {
    if (!webglSupported) return;

    scene = new THREE.Scene();
    scene.background = new THREE.Color('#eae1d3');
    scene.fog = new THREE.Fog('#eae1d3', 7.5, 13.5);

    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    setupLighting(scene);
    room = buildWorkspaceScene(scene, {
      onAssetError: (failedUrl) => {
        console.warn('Aset gagal dimuat, menampilkan fallback:', failedUrl);
      }
    });

    cameraCtrl = createCameraController(canvas, getCameraPreset(SECTIONS[0]), {
      reducedMotionQuery
    });

    interactions = createInteractionManager({
      canvas,
      camera: cameraCtrl.camera,
      interactables: room.interactables,
      tooltipEl,
      onSelectSection: (idx) => navigator.goToIndex(idx),
      onOpenProject: openProjectById,
      onOpenCertificate: openCertificateModal
    });

    // Tangani kehilangan konteks WebGL secara aman dengan pindah ke Mode 2D
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      is2DMode = true;
      applyViewModes();
      controls.set2DButtonState(true, false);
    });

    window.addEventListener('pointermove', (event) => {
      if (is2DMode || previewModal.isOpen()) return;
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      cameraCtrl.setPointerNormalized(nx, ny);
    });

    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      cameraCtrl.handleResize(w, h);
    });

    const timer = new THREE.Timer();
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (is2DMode) return;

      timer.update();
      const elapsed = timer.getElapsed();
      if (!reducedMotionQuery.matches && room.ambientProps.length > 0) {
        room.ambientProps.forEach((prop, idx) => {
          prop.rotation.z = Math.sin(elapsed * 0.9 + idx) * 0.025;
        });
      }

      cameraCtrl.update();
      renderer.render(scene, cameraCtrl.camera);
    };
    animate();
  };

  // === Mode tampilan (2D fallback & Mode Baca) ===
  const applyViewModes = () => {
    document.body.classList.toggle('is-2d-mode', is2DMode);
    document.body.classList.toggle('is-read-mode', isReadMode);
    if (interactions) interactions.setActive(!is2DMode);
    if (cameraCtrl) cameraCtrl.setParallaxEnabled(!is2DMode && !isReadMode);
  };

  // === Navigator ===
  const navigator = createNavigator(SECTIONS, {
    onChange: (index, section, meta) => {
      overlayRenderer.render(section, { total: meta.total });
      controls.updateState(index, meta.total);

      if (room) room.setActiveSection(index);
      if (cameraCtrl && !is2DMode) {
        cameraCtrl.goTo(getCameraPreset(section), { immediate: Boolean(meta.immediate) });
      }
    }
  });

  // === Controls UI ===
  const controls = bindPresentationControls({
    sections: SECTIONS,
    navigator,
    isModalOpen: () => previewModal.isOpen(),
    onToggleReadMode: () => {
      isReadMode = !isReadMode;
      applyViewModes();
      return isReadMode;
    },
    onToggle2DMode: () => {
      if (!webglSupported) return true;
      is2DMode = !is2DMode;
      applyViewModes();
      if (!is2DMode && cameraCtrl) {
        cameraCtrl.goTo(getCameraPreset(navigator.getSection()), { immediate: true });
      }
      return is2DMode;
    },
    onToggleFullscreen: async () => {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        } else {
          await document.exitFullscreen();
        }
      } catch (err) {
        console.warn('Fullscreen tidak tersedia:', err);
      }
    }
  });

  // Mulai aplikasi
  init3D();
  applyViewModes();
  controls.set2DButtonState(is2DMode, webglSupported);
  navigator.start();

  // Beri waktu frame pertama selesai dirender lalu sembunyikan indikator loading
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      showLoading(false);
    });
  });

  // Bersihkan resource 3D saat halaman ditutup
  window.addEventListener('beforeunload', () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    if (interactions) interactions.dispose();
    if (cameraCtrl) cameraCtrl.dispose();
    if (room) room.dispose();
    if (renderer) renderer.dispose();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
