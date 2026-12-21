import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';

/**
 * Mengelola kamera perspektif, OrbitControls terbatas (anti-clipping dinding),
 * transisi GSAP halus (1.2–1.6 detik, menghormati prefers-reduced-motion),
 * serta micro-parallax mouse yang sangat halus.
 */
export function createCameraController(canvas, initialPreset, { reducedMotionQuery } = {}) {
  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.1,
    30
  );
  camera.position.set(...initialPreset.position);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.minDistance = 0.85;
  controls.maxDistance = 5.4;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI / 2.08;
  controls.minAzimuthAngle = -1.25;
  controls.maxAzimuthAngle = 1.25;
  controls.target.set(...initialPreset.target);
  controls.update();

  let activeTweenPos = null;
  let activeTweenTarget = null;
  let isTransitioning = false;
  let isUserDragging = false;
  let baseCamPos = new THREE.Vector3(...initialPreset.position);
  let parallaxEnabled = true;

  const pointer = { x: 0, y: 0 };

  controls.addEventListener('start', () => {
    isUserDragging = true;
    if (activeTweenPos) activeTweenPos.kill();
    if (activeTweenTarget) activeTweenTarget.kill();
    isTransitioning = false;
  });

  controls.addEventListener('end', () => {
    isUserDragging = false;
    baseCamPos.copy(camera.position);
  });

  const isReducedMotion = () => (reducedMotionQuery ? reducedMotionQuery.matches : false);

  const goTo = (preset, { immediate = false } = {}) => {
    if (activeTweenPos) activeTweenPos.kill();
    if (activeTweenTarget) activeTweenTarget.kill();

    const [px, py, pz] = preset.position;
    const [tx, ty, tz] = preset.target;
    baseCamPos.set(px, py, pz);

    if (immediate || isReducedMotion()) {
      camera.position.set(px, py, pz);
      controls.target.set(tx, ty, tz);
      controls.update();
      isTransitioning = false;
      return;
    }

    isTransitioning = true;
    activeTweenPos = gsap.to(camera.position, {
      x: px,
      y: py,
      z: pz,
      duration: 1.35,
      ease: 'power2.inOut',
      onComplete: () => {
        isTransitioning = false;
      }
    });

    activeTweenTarget = gsap.to(controls.target, {
      x: tx,
      y: ty,
      z: tz,
      duration: 1.35,
      ease: 'power2.inOut'
    });
  };

  const setPointerNormalized = (nx, ny) => {
    pointer.x = Math.max(-1, Math.min(1, nx));
    pointer.y = Math.max(-1, Math.min(1, ny));
  };

  const setParallaxEnabled = (enabled) => {
    parallaxEnabled = enabled;
  };

  const update = () => {
    if (parallaxEnabled && !isTransitioning && !isUserDragging && !isReducedMotion()) {
      const targetX = baseCamPos.x + pointer.x * 0.065;
      const targetY = baseCamPos.y + pointer.y * 0.035;
      camera.position.x += (targetX - camera.position.x) * 0.04;
      camera.position.y += (targetY - camera.position.y) * 0.04;
    }
    // Jaga agar kamera tidak menembus lantai atau dinding belakang
    camera.position.y = Math.max(0.28, camera.position.y);
    camera.position.z = Math.max(-0.65, camera.position.z);
    controls.update();
  };

  const handleResize = (width, height) => {
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
  };

  const dispose = () => {
    if (activeTweenPos) activeTweenPos.kill();
    if (activeTweenTarget) activeTweenTarget.kill();
    controls.dispose();
  };

  return {
    camera,
    controls,
    goTo,
    update,
    handleResize,
    setPointerNormalized,
    setParallaxEnabled,
    dispose
  };
}
