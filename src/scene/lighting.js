import * as THREE from 'three';

/**
 * Sistem pencahayaan sesuai PRD §9:
 * - AmbientLight #fff6eb, intensitas 0.65
 * - HemisphereLight langit #cfe4ff, lantai #8c6f54, intensitas 0.45
 * - DirectionalLight #ffffff, intensitas 1.1, posisi (4, 6, 4) dengan bayangan lembut
 * - Aksen SpotLight lembut ke pegboard/mading
 * - Aksen lampu meja hangat #ffd28a di area Pesan untuk Orang Tua
 */
export function setupLighting(scene) {
  const ambientLight = new THREE.AmbientLight('#fff6eb', 0.65);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight('#cfe4ff', '#8c6f54', 0.45);
  hemiLight.position.set(0, 5, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#ffffff', 1.1);
  keyLight.position.set(4, 6, 4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -4.5;
  keyLight.shadow.camera.right = 4.5;
  keyLight.shadow.camera.top = 4.2;
  keyLight.shadow.camera.bottom = -2.2;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.025;
  scene.add(keyLight);

  // Fill lembut dari kiri-depan agar sisi meja kiri dan bingkai tidak terlalu gelap
  const fillLight = new THREE.DirectionalLight('#fff2df', 0.3);
  fillLight.position.set(-4, 3.2, 3);
  scene.add(fillLight);

  // Lampu sorot lembut ke pegboard / mading portofolio
  const pegboardSpot = new THREE.SpotLight('#fff9f0', 1.6, 7, Math.PI / 3.2, 0.65, 1.2);
  pegboardSpot.position.set(0, 3.3, 1.1);
  pegboardSpot.target.position.set(0, 1.82, -1.14);
  scene.add(pegboardSpot);
  scene.add(pegboardSpot.target);

  // Lampu meja hangat di area Pesan Orang Tua (Bagian 8)
  const deskLampLight = new THREE.PointLight('#ffd28a', 2.4, 3.8, 1.8);
  deskLampLight.position.set(2.38, 1.26, -0.05);
  scene.add(deskLampLight);

  return {
    ambientLight,
    hemiLight,
    keyLight,
    fillLight,
    pegboardSpot,
    deskLampLight
  };
}
