import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  createWoodTexture,
  createCuttingMatTexture,
  createPegboardTexture,
  createRugTexture,
  createNotebookPageTexture,
  createLabelTexture,
  createCertificatePlaceholderTexture,
  createGreetingCardTexture,
  createLaptopScreenTexture,
  createCharacterCardTexture,
  createImageFallbackTexture
} from './textures.js';
import { PORTFOLIO_PROJECTS, PROFILE_PHOTO, CERTIFICATE_ASSET, SECTIONS } from '../presentation/sections.js';

/**
 * Membangun ruang kerja 3D bergaya Playful Tactile Workspace / Scrapbook Desk.
 * Mengikuti tata letak referensi PRD §5 dengan kontak permukaan presisi (tanpa melayang/clipping).
 */
export function buildWorkspaceScene(scene, { onAssetError } = {}) {
  const interactables = [];
  const sectionHighlights = new Map();
  const texturesToDispose = [];
  const geometriesToDispose = [];
  const materialsToDispose = [];
  const ambientProps = []; // Objek dekoratif halus (opsional gerakan kecil P2)

  const trackTex = (tex) => {
    texturesToDispose.push(tex);
    return tex;
  };
  const trackGeo = (geo) => {
    geometriesToDispose.push(geo);
    return geo;
  };
  const trackMat = (mat) => {
    materialsToDispose.push(mat);
    return mat;
  };

  const textureLoader = new THREE.TextureLoader();

  const loadPhotoTexture = (url, fallbackLabel, onLoad) => {
    const tex = textureLoader.load(
      url,
      (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.anisotropy = 4;
        if (onLoad) onLoad(loaded);
      },
      undefined,
      () => {
        if (onAssetError) onAssetError(url);
        const fallback = trackTex(createImageFallbackTexture(fallbackLabel));
        if (onLoad) onLoad(fallback);
      }
    );
    return trackTex(tex);
  };

  const registerInteractive = (meshOrGroup, meta) => {
    meshOrGroup.traverse((child) => {
      if (child.isMesh) {
        child.userData = { ...child.userData, ...meta, interactiveRoot: meshOrGroup };
        interactables.push(child);
      }
    });
  };

  const createHighlightRing = (sectionIndex, width, depth, position, color = '#2563c7', onWall = false) => {
    const geo = trackGeo(new THREE.PlaneGeometry(width, depth));
    const edges = trackGeo(new THREE.EdgesGeometry(geo));
    const mat = trackMat(
      new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.0
      })
    );
    const frame = new THREE.LineSegments(edges, mat);
    frame.position.copy(position);
    if (!onWall) {
      frame.rotation.x = -Math.PI / 2;
    }
    scene.add(frame);
    sectionHighlights.set(sectionIndex, { object: frame, material: mat, baseColor: color });
    return frame;
  };

  // === MATERIAL BERSAMA ===
  const floorWoodTex = trackTex(createWoodTexture({ base: '#be956d', grain: '#946a42', planks: true }));
  const deskWoodTex = trackTex(createWoodTexture({ base: '#cf9f70', grain: '#a87849', planks: false }));
  const wallMat = trackMat(new THREE.MeshStandardMaterial({ color: '#f3ede2', roughness: 0.92, metalness: 0.0 }));
  const baseboardMat = trackMat(new THREE.MeshStandardMaterial({ color: '#e5dccb', roughness: 0.85 }));
  const deskTopMat = trackMat(new THREE.MeshStandardMaterial({ map: deskWoodTex, roughness: 0.58, metalness: 0.04 }));
  const deskLegMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2b3446', roughness: 0.45, metalness: 0.35 }));
  const brassMat = trackMat(new THREE.MeshStandardMaterial({ color: '#d4a64a', roughness: 0.32, metalness: 0.65 }));
  const plasticWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.42 }));
  const yellowAccentMat = trackMat(new THREE.MeshStandardMaterial({ color: '#f5c84c', roughness: 0.42 }));
  const pinkClipMat = trackMat(new THREE.MeshStandardMaterial({ color: '#ef5b8c', roughness: 0.38 }));
  const tealAccentMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2fa39b', roughness: 0.45 }));
  const blueAccentMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2563c7', roughness: 0.48 }));
  const maroonMat = trackMat(new THREE.MeshStandardMaterial({ color: '#b4232e', roughness: 0.48 }));
  const paperMat = trackMat(new THREE.MeshStandardMaterial({ color: '#fffdf7', roughness: 0.88 }));

  // Helper pembuat meja berkaki presisi (permukaan atas selalu di y = 0.75)
  const createDesk = ({ x, z, width, depth, topColor = null }) => {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const topGeo = trackGeo(new RoundedBoxGeometry(width, 0.06, depth, 2, 0.012));
    const topMat = topColor
      ? trackMat(new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.55 }))
      : deskTopMat;
    const top = new THREE.Mesh(topGeo, topMat);
    top.position.y = 0.72; // top = 0.75, bottom = 0.69
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);

    const legGeo = trackGeo(new THREE.CylinderGeometry(0.026, 0.022, 0.69, 12));
    const lx = width / 2 - 0.1;
    const lz = depth / 2 - 0.1;
    [
      [-lx, -lz],
      [lx, -lz],
      [-lx, lz],
      [lx, lz]
    ].forEach(([px, pz]) => {
      const leg = new THREE.Mesh(legGeo, deskLegMat);
      leg.position.set(px, 0.345, pz);
      leg.castShadow = true;
      leg.receiveShadow = true;
      group.add(leg);
    });

    // Crossbar penstabil belakang
    const barGeo = trackGeo(new THREE.BoxGeometry(width - 0.22, 0.03, 0.03));
    const bar = new THREE.Mesh(barGeo, deskLegMat);
    bar.position.set(0, 0.22, -lz);
    bar.castShadow = true;
    group.add(bar);

    scene.add(group);
    return group;
  };

  // === STRUKTUR RUANGAN ===
  const floor = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(11, 9)),
    trackMat(new THREE.MeshStandardMaterial({ map: floorWoodTex, roughness: 0.72, metalness: 0.04 }))
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 1.0);
  floor.receiveShadow = true;
  scene.add(floor);

  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 4.0, 0.12)), wallMat);
  backWall.position.set(0, 2.0, -1.26); // muka depan di z = -1.20
  backWall.receiveShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 4.0, 8.0)), wallMat);
  leftWall.position.set(-4.1, 2.0, 2.2);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 4.0, 8.0)), wallMat);
  rightWall.position.set(4.1, 2.0, 2.2);
  rightWall.receiveShadow = true;
  scene.add(rightWall);

  // List baseboard agar sudut dinding-lantai terlihat rapi
  const backBaseboard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.4, 0.14, 0.03)), baseboardMat);
  backBaseboard.position.set(0, 0.07, -1.185);
  backBaseboard.receiveShadow = true;
  scene.add(backBaseboard);

  // Aksen trim dinding biru tipis di belakang (mengikat tema blueprint cutting mat)
  const wallAccentStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.2, 0.035, 0.01)), blueAccentMat);
  wallAccentStripe.position.set(0, 1.02, -1.195);
  scene.add(wallAccentStripe);

  // Jendela dekoratif lembut di dinding kiri agar ruangan terasa hangat
  const winFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 1.4, 1.7)), plasticWhiteMat);
  winFrame.position.set(-4.02, 2.05, 0.25);
  scene.add(winFrame);
  const winGlass = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.5, 1.2)),
    trackMat(new THREE.MeshBasicMaterial({ color: '#dbeafe' }))
  );
  winGlass.rotation.y = Math.PI / 2;
  winGlass.position.set(-3.98, 2.05, 0.25);
  scene.add(winGlass);

  // === MEJA UTAMA, MEJA KIRI, MEJA KANAN ===
  createDesk({ x: 0, z: 0, width: 2.55, depth: 1.16 });
  createDesk({ x: -2.2, z: 0.04, width: 1.38, depth: 1.12 });
  createDesk({ x: 2.12, z: 0.02, width: 1.16, depth: 0.96 });

  // =========================================================================
  // BAGIAN 1: PEMBUKA / IDENTITAS (Meja Utama Tengah)
  // =========================================================================
  const cuttingMatTex = trackTex(createCuttingMatTexture());
  const cuttingMat = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.42, 0.008, 0.72)),
    trackMat(new THREE.MeshStandardMaterial({ map: cuttingMatTex, roughness: 0.78 }))
  );
  cuttingMat.position.set(-0.32, 0.754, 0.06);
  cuttingMat.receiveShadow = true;
  scene.add(cuttingMat);

  const introGroup = new THREE.Group();
  introGroup.position.set(-0.32, 0.758, 0.02);

  // Mini laptop di cutting mat
  const laptopBase = new THREE.Mesh(
    trackGeo(new RoundedBoxGeometry(0.48, 0.018, 0.34, 2, 0.005)),
    trackMat(new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.36, metalness: 0.45 }))
  );
  laptopBase.position.set(0.08, 0.009, -0.06);
  laptopBase.castShadow = true;
  laptopBase.receiveShadow = true;
  introGroup.add(laptopBase);

  // Area keyboard mini gelap
  const kbWell = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.4, 0.006, 0.16)),
    trackMat(new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.6 }))
  );
  kbWell.position.set(0.08, 0.02, -0.1);
  introGroup.add(kbWell);

  // Tutup layar laptop terbuka
  const screenPivot = new THREE.Group();
  screenPivot.position.set(0.08, 0.016, -0.225);
  screenPivot.rotation.x = -0.3;

  const lid = new THREE.Mesh(
    trackGeo(new RoundedBoxGeometry(0.48, 0.31, 0.014, 2, 0.005)),
    trackMat(new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.34, metalness: 0.5 }))
  );
  lid.position.set(0, 0.155, 0);
  lid.castShadow = true;
  screenPivot.add(lid);

  const screenTex = trackTex(createLaptopScreenTexture());
  const screenMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.44, 0.27)),
    trackMat(new THREE.MeshStandardMaterial({ map: screenTex, emissive: '#1e3a8a', emissiveIntensity: 0.18, roughness: 0.25 }))
  );
  screenMesh.position.set(0, 0.155, 0.0085);
  screenPivot.add(screenMesh);
  introGroup.add(screenPivot);

  // Kartu Identitas / Bingkai Foto Profil Siswa (kuning khas referensi!)
  const idStand = new THREE.Group();
  idStand.position.set(-0.38, 0, 0.06);
  idStand.rotation.y = 0.22;

  const idFrame = new THREE.Mesh(
    trackGeo(new RoundedBoxGeometry(0.3, 0.39, 0.022, 2, 0.008)),
    yellowAccentMat
  );
  idFrame.position.set(0, 0.2, 0);
  idFrame.rotation.x = -0.18;
  idFrame.castShadow = true;
  idStand.add(idFrame);

  // Penyangga belakang bingkai
  const idProp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.18, 0.014)), yellowAccentMat);
  idProp.position.set(0, 0.085, -0.065);
  idProp.rotation.x = 0.32;
  idStand.add(idProp);

  // Klip pink di atas bingkai ID
  const idClip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.036, 0.032)), pinkClipMat);
  idClip.position.set(0, 0.402, -0.034);
  idClip.castShadow = true;
  idStand.add(idClip);

  // Foto profil ASLI Wildan dari ./desain/foto gua.jpeg
  const photoMat = trackMat(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.65 }));
  const photoPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.24, 0.32)), photoMat);
  photoPlane.position.set(0, 0.2, 0.013);
  photoPlane.rotation.x = -0.18;
  idStand.add(photoPlane);

  loadPhotoTexture(PROFILE_PHOTO.src, 'Foto belum tersedia', (tex) => {
    photoMat.map = tex;
    photoMat.needsUpdate = true;
  });

  introGroup.add(idStand);

  // Penggaris kuning dekoratif di cutting mat
  const ruler = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.008, 0.055)), yellowAccentMat);
  ruler.position.set(-0.04, 0.004, 0.22);
  ruler.rotation.y = -0.08;
  ruler.castShadow = true;
  introGroup.add(ruler);

  // Cangkir pensil dekoratif (di luar area interaksi konten)
  const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.042, 0.11, 16)), tealAccentMat);
  cup.position.set(-0.78, 0.055, -0.26);
  cup.castShadow = true;
  introGroup.add(cup);
  const pencil1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.007, 0.007, 0.19, 6)), yellowAccentMat);
  pencil1.position.set(-0.79, 0.12, -0.26);
  pencil1.rotation.z = 0.16;
  introGroup.add(pencil1);
  const pencil2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.007, 0.007, 0.18, 6)), pinkClipMat);
  pencil2.position.set(-0.76, 0.115, -0.25);
  pencil2.rotation.z = -0.2;
  introGroup.add(pencil2);

  scene.add(introGroup);
  registerInteractive(introGroup, { sectionIndex: 0, hoverLabel: '01 · Pembuka & Identitas' });
  createHighlightRing(0, 1.05, 0.62, new THREE.Vector3(-0.36, 0.761, 0.04), SECTIONS[0].accent);

  // =========================================================================
  // BAGIAN 2: REFLEKSI UMUM (Sisi Kanan Meja Utama)
  // =========================================================================
  const reflectionGroup = new THREE.Group();
  reflectionGroup.position.set(0.68, 0.75, 0.1);

  // Buku catatan spiral terbuka
  const bookCover = new THREE.Mesh(
    trackGeo(new RoundedBoxGeometry(0.62, 0.022, 0.44, 2, 0.005)),
    blueAccentMat
  );
  bookCover.position.set(0, 0.011, 0);
  bookCover.castShadow = true;
  bookCover.receiveShadow = true;
  reflectionGroup.add(bookCover);

  const notebookTex = trackTex(createNotebookPageTexture());
  const pageLeft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.014, 0.4)), paperMat);
  pageLeft.position.set(-0.15, 0.028, 0);
  pageLeft.receiveShadow = true;
  reflectionGroup.add(pageLeft);

  const pageRight = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.28, 0.014, 0.4)),
    trackMat(new THREE.MeshStandardMaterial({ map: notebookTex, roughness: 0.86 }))
  );
  pageRight.position.set(0.15, 0.028, 0);
  pageRight.receiveShadow = true;
  reflectionGroup.add(pageRight);

  // Spiral binding rings
  for (let i = 0; i < 9; i++) {
    const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.016, 0.003, 6, 12)), deskLegMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(0, 0.036, -0.16 + i * 0.04);
    reflectionGroup.add(ring);
  }

  // Sticky Note 1: Spreadsheet (kuning)
  const snSpreadsheet = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.2, 0.006, 0.2)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: trackTex(createLabelTexture({ title: 'Spreadsheet', subtitle: 'Nilai terbesar', bg: '#fef08a', accent: '#eab308', width: 256, height: 256 })),
        roughness: 0.85
      })
    )
  );
  snSpreadsheet.position.set(-0.15, 0.039, -0.05);
  snSpreadsheet.rotation.y = 0.09;
  snSpreadsheet.castShadow = true;
  reflectionGroup.add(snSpreadsheet);

  // Sticky Note 2: Matematika (coral/pink)
  const snMath = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.19, 0.006, 0.19)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: trackTex(createLabelTexture({ title: 'Matematika', subtitle: 'Fokus perbaikan', bg: '#fecdd3', accent: '#ef5b8c', width: 256, height: 256 })),
        roughness: 0.85
      })
    )
  );
  snMath.position.set(-0.13, 0.042, 0.11);
  snMath.rotation.y = -0.11;
  snMath.castShadow = true;
  reflectionGroup.add(snMath);

  // Klipboard mini miring di belakang kanan buku
  const clipBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.012, 0.34)), trackMat(new THREE.MeshStandardMaterial({ color: '#b47b4a', roughness: 0.7 })));
  clipBase.position.set(0.35, 0.09, -0.22);
  clipBase.rotation.set(-0.45, -0.32, 0);
  clipBase.castShadow = true;
  reflectionGroup.add(clipBase);

  const clipMetal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.02, 0.035)), brassMat);
  clipMetal.position.set(0.31, 0.22, -0.29);
  clipMetal.rotation.set(-0.45, -0.32, 0);
  reflectionGroup.add(clipMetal);

  scene.add(reflectionGroup);
  registerInteractive(reflectionGroup, { sectionIndex: 1, hoverLabel: '02 · Refleksi Umum' });
  createHighlightRing(1, 0.94, 0.62, new THREE.Vector3(0.76, 0.754, 0.06), SECTIONS[1].accent);

  // =========================================================================
  // BAGIAN 3: ADAPTASI & TOOLS (Meja Samping Kiri)
  // =========================================================================
  const adaptGroup = new THREE.Group();
  adaptGroup.position.set(-2.2, 0.75, 0.24);

  // Tiga kartu binder berdiri (Sosial, Aturan, Keterampilan)
  const binderSpecs = [
    { x: -0.34, title: 'Sosial', sub: 'Tanpa beda-beda', accent: '#2fa39b', rot: 0.1 },
    { x: 0, title: 'Aturan', sub: 'Tidak terlambat', accent: '#2563c7', rot: 0 },
    { x: 0.34, title: 'Skill', sub: 'Web Programming', accent: '#f59e0b', rot: -0.1 }
  ];
  binderSpecs.forEach((spec) => {
    const card = new THREE.Mesh(
      trackGeo(new RoundedBoxGeometry(0.28, 0.3, 0.018, 2, 0.005)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: trackTex(createLabelTexture({ title: spec.title, subtitle: spec.sub, bg: '#fffdf7', accent: spec.accent, width: 320, height: 340 })),
          roughness: 0.78
        })
      )
    );
    card.position.set(spec.x, 0.15, -0.05);
    card.rotation.set(-0.18, spec.rot, 0);
    card.castShadow = true;
    adaptGroup.add(card);

    // Binder ring clip mini di atas kartu
    const clip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.028, 0.026)), pinkClipMat);
    clip.position.set(spec.x, 0.3, -0.078);
    clip.rotation.y = spec.rot;
    adaptGroup.add(clip);
  });

  // 4 Blok / Keycap Label Tools (VS Code, Hermes, Figma, Antigravity)
  const tools = [
    { name: 'VS Code', color: '#3b82f6' },
    { name: 'Hermes', color: '#10b981' },
    { name: 'Figma', color: '#ec4899' },
    { name: 'Antigravity', color: '#6366f1' }
  ];
  tools.forEach((tool, idx) => {
    const bx = -0.375 + idx * 0.25;
    const blockTex = trackTex(
      createLabelTexture({ title: tool.name, bg: '#ffffff', accent: tool.color, width: 256, height: 128 })
    );
    const sideMat = trackMat(new THREE.MeshStandardMaterial({ color: tool.color, roughness: 0.45 }));
    const topMat = trackMat(new THREE.MeshStandardMaterial({ map: blockTex, roughness: 0.4 }));
    const block = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.055, 0.12)), [
      sideMat,
      sideMat,
      topMat,
      sideMat,
      topMat,
      sideMat
    ]);
    block.position.set(bx, 0.0275, 0.2);
    block.castShadow = true;
    block.receiveShadow = true;
    adaptGroup.add(block);
  });

  scene.add(adaptGroup);
  registerInteractive(adaptGroup, { sectionIndex: 2, hoverLabel: '03 · Adaptasi & Tools' });
  createHighlightRing(2, 1.15, 0.56, new THREE.Vector3(-2.2, 0.754, 0.26), SECTIONS[2].accent);

  // =========================================================================
  // BAGIAN 4: IMPLEMENTASI PEMBELAJARAN (Rak/Belakang Meja Samping Kiri)
  // =========================================================================
  const implGroup = new THREE.Group();
  implGroup.position.set(-2.2, 0.75, -0.32);

  // Folder proyek kuning (inspirasi referensi desain!)
  const folderBack = new THREE.Mesh(trackGeo(new RoundedBoxGeometry(0.36, 0.28, 0.024, 2, 0.006)), yellowAccentMat);
  folderBack.position.set(-0.28, 0.14, -0.02);
  folderBack.rotation.y = 0.08;
  folderBack.castShadow = true;
  implGroup.add(folderBack);

  const folderTab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.045, 0.024)), yellowAccentMat);
  folderTab.position.set(-0.37, 0.295, -0.012);
  folderTab.rotation.y = 0.08;
  implGroup.add(folderTab);

  const folderPaper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 0.25, 0.012)), paperMat);
  folderPaper.position.set(-0.275, 0.16, 0.0);
  folderPaper.rotation.y = 0.08;
  implGroup.add(folderPaper);

  // Dua buku modul tebal: Informatika & Dasar Pemrograman
  const modBooks = [
    { x: 0.08, title: 'Informatika', sub: 'Pengolahan Data', color: '#2563c7', bg: '#eff6ff' },
    { x: 0.36, title: 'Dasar', sub: 'Pemrograman', color: '#ea580c', bg: '#fff7ed' }
  ];
  modBooks.forEach((bk) => {
    const spineMat = trackMat(new THREE.MeshStandardMaterial({ color: bk.color, roughness: 0.55 }));
    const coverMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: trackTex(createLabelTexture({ title: bk.title, subtitle: bk.sub, bg: bk.bg, accent: bk.color, width: 256, height: 340 })),
        roughness: 0.65
      })
    );
    const mesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.34, 0.055)), [
      spineMat,
      spineMat,
      paperMat,
      spineMat,
      coverMat,
      spineMat
    ]);
    mesh.position.set(bk.x, 0.17, 0);
    mesh.rotation.y = -0.06;
    mesh.castShadow = true;
    implGroup.add(mesh);
  });

  scene.add(implGroup);
  registerInteractive(implGroup, { sectionIndex: 3, hoverLabel: '04 · Implementasi Pembelajaran' });
  createHighlightRing(3, 1.08, 0.34, new THREE.Vector3(-2.2, 0.754, -0.32), SECTIONS[3].accent);

  // =========================================================================
  // BAGIAN 5: DATA LOMBA (Dinding Kiri — Bingkai Sertifikat)
  // =========================================================================
  const certGroup = new THREE.Group();
  certGroup.position.set(-2.2, 1.82, -1.16);

  // Bingkai kayu hangat
  const certFrame = new THREE.Mesh(
    trackGeo(new RoundedBoxGeometry(1.06, 0.78, 0.045, 2, 0.01)),
    trackMat(new THREE.MeshStandardMaterial({ color: '#7c4d2b', roughness: 0.48 }))
  );
  certFrame.castShadow = true;
  certGroup.add(certFrame);

  // Inner mat emas tipis
  const certMatBorder = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.96, 0.68, 0.048)), brassMat);
  certGroup.add(certMatBorder);

  // Tampilkan sertifikat asli dari folder dokumentasi projek/ (fallback jika gagal dimuat)
  const certMat = trackMat(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.58 }));
  const certFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.9, 0.62)),
    certMat
  );
  certFace.position.z = 0.026;
  certGroup.add(certFace);

  if (CERTIFICATE_ASSET.available && CERTIFICATE_ASSET.src) {
    loadPhotoTexture(CERTIFICATE_ASSET.src, 'Sertifikat belum tersedia', (tex) => {
      certMat.map = tex;
      certMat.needsUpdate = true;
    });
  } else {
    certMat.map = trackTex(createCertificatePlaceholderTexture());
    certMat.needsUpdate = true;
  }

  scene.add(certGroup);
  registerInteractive(certGroup, {
    sectionIndex: 4,
    action: 'open-certificate',
    hoverLabel: '05 · Data Lomba (Klik lihat sertifikat)'
  });
  createHighlightRing(4, 1.18, 0.9, new THREE.Vector3(-2.2, 1.82, -1.185), SECTIONS[4].accent, true);

  // =========================================================================
  // BAGIAN 6: PORTOFOLIO PROYEK (Dinding Utama — Pegboard / Mading)
  // =========================================================================
  const pegGroup = new THREE.Group();
  pegGroup.position.set(0, 1.82, -1.16);

  const pegFrame = new THREE.Mesh(
    trackGeo(new RoundedBoxGeometry(2.68, 1.38, 0.05, 2, 0.012)),
    trackMat(new THREE.MeshStandardMaterial({ color: '#8d623b', roughness: 0.55 }))
  );
  pegFrame.castShadow = true;
  pegFrame.receiveShadow = true;
  pegGroup.add(pegFrame);

  const pegTex = trackTex(createPegboardTexture());
  const pegSurface = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.54, 1.24, 0.054)),
    trackMat(new THREE.MeshStandardMaterial({ map: pegTex, roughness: 0.85 }))
  );
  pegSurface.receiveShadow = true;
  pegGroup.add(pegSurface);

  // Tempatkan semua 6 kartu proyek (dengan thumbnail screenshot asli!)
  const colPositions = [-0.82, 0.0, 0.82];
  const rowPositions = [0.27, -0.29];

  PORTFOLIO_PROJECTS.forEach((project) => {
    const slot = project.boardSlot;
    const cardGroup = new THREE.Group();
    cardGroup.position.set(colPositions[slot.col], rowPositions[slot.row], 0.036);
    cardGroup.rotation.z = slot.tilt;

    // Backing kertas polaroid / scrapbook putih
    const backing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.46, 0.012)), paperMat);
    backing.castShadow = true;
    backing.receiveShadow = true;
    cardGroup.add(backing);

    // Permukaan gambar screenshot proyek
    const imgMat = trackMat(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.65 }));
    const imgPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.64, 0.36)), imgMat);
    imgPlane.position.set(0, 0.028, 0.008);
    cardGroup.add(imgPlane);

    loadPhotoTexture(project.images[0].thumbSrc, project.title, (tex) => {
      imgMat.map = tex;
      imgMat.needsUpdate = true;
    });

    // Label kecil judul kartu di bagian bawah polaroid
    const captionTex = trackTex(
      createLabelTexture({
        title: project.title,
        subtitle: project.images.length > 1 ? `${project.images.length} gambar · Klik` : 'Klik untuk preview',
        bg: '#fffdf7',
        accent: slot.pinColor,
        width: 384,
        height: 84
      })
    );
    const caption = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.64, 0.075)),
      trackMat(new THREE.MeshBasicMaterial({ map: captionTex }))
    );
    caption.position.set(0, -0.18, 0.008);
    cardGroup.add(caption);

    // Pushpin / Klip warna-warni
    const pin = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.022, 12, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: slot.pinColor, roughness: 0.35 }))
    );
    pin.position.set(0, 0.215, 0.022);
    pin.castShadow = true;
    cardGroup.add(pin);

    pegGroup.add(cardGroup);
    registerInteractive(cardGroup, {
      sectionIndex: 5,
      projectId: project.id,
      action: 'open-project',
      hoverLabel: `Lihat Proyek: ${project.title}`
    });
  });

  // Area klik background pegboard agar tetap fokus ke bagian 6
  registerInteractive(pegSurface, { sectionIndex: 5, hoverLabel: '06 · Portofolio Proyek' });
  scene.add(pegGroup);
  createHighlightRing(5, 2.78, 1.48, new THREE.Vector3(0, 1.82, -1.185), SECTIONS[5].accent, true);

  // =========================================================================
  // BAGIAN 7: NILAI UJIAN KARAKTER (Area Lantai / Karpet Sudut Kanan)
  // =========================================================================
  const rugGroup = new THREE.Group();
  rugGroup.position.set(1.58, 0, 1.38);

  const rug = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.56, 0.016, 1.18)),
    trackMat(new THREE.MeshStandardMaterial({ map: trackTex(createRugTexture()), roughness: 0.94 }))
  );
  rug.position.y = 0.008;
  rug.receiveShadow = true;
  rugGroup.add(rug);

  const charItems = SECTIONS[6].data.items;
  charItems.forEach((item, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const cardTex = trackTex(createCharacterCardTexture(item.name, item.color, idx));
    const cardMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.36, 0.012, 0.43)),
      trackMat(new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.8 }))
    );
    cardMesh.position.set(-0.44 + col * 0.44, 0.022, -0.2 + row * 0.48);
    cardMesh.rotation.y = (idx % 2 === 0 ? 1 : -1) * 0.055;
    cardMesh.castShadow = true;
    cardMesh.receiveShadow = true;
    rugGroup.add(cardMesh);
  });

  scene.add(rugGroup);
  registerInteractive(rugGroup, { sectionIndex: 6, hoverLabel: '07 · Nilai Ujian Karakter' });
  createHighlightRing(6, 1.68, 1.3, new THREE.Vector3(1.58, 0.02, 1.38), SECTIONS[6].accent);

  // =========================================================================
  // BAGIAN 8: PESAN UNTUK ORANG TUA (Meja Samping Kanan + Lampu Hangat)
  // =========================================================================
  const parentsGroup = new THREE.Group();
  parentsGroup.position.set(2.12, 0.75, 0.02);

  // Bingkai kartu ucapan
  const greetFrame = new THREE.Mesh(
    trackGeo(new RoundedBoxGeometry(0.46, 0.56, 0.032, 2, 0.008)),
    trackMat(new THREE.MeshStandardMaterial({ color: '#9a6337', roughness: 0.5 }))
  );
  greetFrame.position.set(-0.14, 0.285, -0.02);
  greetFrame.rotation.set(-0.16, -0.24, 0);
  greetFrame.castShadow = true;
  parentsGroup.add(greetFrame);

  const greetTex = trackTex(createGreetingCardTexture());
  const greetFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.39, 0.49)),
    trackMat(new THREE.MeshStandardMaterial({ map: greetTex, roughness: 0.72 }))
  );
  greetFace.position.set(-0.143, 0.285, -0.002);
  greetFace.rotation.set(-0.16, -0.24, 0);
  parentsGroup.add(greetFace);

  // Lampu meja hangat (dekat PointLight #ffd28a di lighting.js)
  const lampBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.11, 0.03, 20)), deskLegMat);
  lampBase.position.set(0.28, 0.015, -0.1);
  lampBase.castShadow = true;
  parentsGroup.add(lampBase);

  const lampStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.016, 0.48, 12)), brassMat);
  lampStem.position.set(0.28, 0.27, -0.1);
  lampStem.castShadow = true;
  parentsGroup.add(lampStem);

  const lampShade = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.16, 0.19, 20, 1, true)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: '#ffdf9e',
        emissive: '#f59e0b',
        emissiveIntensity: 0.45,
        roughness: 0.5,
        side: THREE.DoubleSide
      })
    )
  );
  lampShade.position.set(0.26, 0.52, -0.08);
  lampShade.rotation.z = 0.22;
  lampShade.castShadow = true;
  parentsGroup.add(lampShade);

  const bulb = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.045, 12, 12)),
    trackMat(new THREE.MeshBasicMaterial({ color: '#fff3cd' }))
  );
  bulb.position.set(0.245, 0.47, -0.075);
  parentsGroup.add(bulb);

  // Tanaman pot kecil dekoratif untuk kehangatan ruang
  const pot = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.075, 0.058, 0.12, 14)),
    trackMat(new THREE.MeshStandardMaterial({ color: '#e2a37d', roughness: 0.85 }))
  );
  pot.position.set(0.32, 0.06, 0.25);
  pot.castShadow = true;
  parentsGroup.add(pot);

  const foliageGroup = new THREE.Group();
  foliageGroup.position.set(0.32, 0.14, 0.25);
  const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: '#22a06b', roughness: 0.72 }));
  [
    [0, 0.04, 0, 0.065],
    [-0.04, 0.02, 0.03, 0.048],
    [0.045, 0.025, -0.02, 0.045]
  ].forEach(([lx, ly, lz, r]) => {
    const leaf = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(r, 0)), leafMat);
    leaf.position.set(lx, ly, lz);
    leaf.castShadow = true;
    foliageGroup.add(leaf);
  });
  parentsGroup.add(foliageGroup);
  ambientProps.push(foliageGroup);

  scene.add(parentsGroup);
  registerInteractive(parentsGroup, { sectionIndex: 7, hoverLabel: '08 · Pesan untuk Orang Tua' });
  createHighlightRing(7, 1.04, 0.78, new THREE.Vector3(2.12, 0.754, 0.02), SECTIONS[7].accent);

  // === API Highlight & Cleanup ===
  const setActiveSection = (sectionIndex) => {
    sectionHighlights.forEach((entry, idx) => {
      entry.material.opacity = idx === sectionIndex ? 0.92 : 0.0;
    });
  };

  const dispose = () => {
    geometriesToDispose.forEach((g) => g.dispose());
    materialsToDispose.forEach((m) => m.dispose());
    texturesToDispose.forEach((t) => t.dispose());
  };

  return {
    interactables,
    ambientProps,
    setActiveSection,
    dispose
  };
}
