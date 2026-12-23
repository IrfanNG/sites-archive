// Three.js Photorealistic PBR 3D Furniture Studio Engine (100% Local / Self-Contained)
// Assets:
//   0: "Baldu Malam" — Khronos glTF-Sample-Assets GlamVelvetSofa (CC-BY 4.0)
//   1: "Melodi"      — Poly Haven sofa_02 (CC0) with custom burgundy velvet PBR re-upholstery
//   Lighting:        — Poly Haven studio_small_08_1k.hdr (CC0) + 3-point softbox rig + PCFSoftShadowMap

import * as THREE from './vendor/three/three.module.min.js';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { RGBELoader } from './vendor/three/RGBELoader.js';

export const SOFA_MODELS = [
  {
    id: 'baldu-malam',
    name: 'Baldu Malam',
    defaultYaw: -0.42,
    defaultPitch: 0.28,
    camDist: 4.55,
    targetY: 0.42,
    spanTarget: 2.38
  },
  {
    id: 'melodi',
    name: 'Melodi',
    defaultYaw: 0.16,
    defaultPitch: 0.27,
    camDist: 4.35,
    targetY: 0.40,
    spanTarget: 2.24
  }
];

function createSoftContactTexture(modelGroup, spanX, spanZ) {
  // Rasterize a top-down soft multi-scale contact shadow + foot occlusion directly from actual mesh triangles
  const S = 512;
  const raw = document.createElement('canvas');
  raw.width = S;
  raw.height = S;
  const rctx = raw.getContext('2d');
  rctx.clearRect(0, 0, S, S);

  const half = Math.max(spanX, spanZ) * 0.85;
  const toU = x => (x / (2 * half) + 0.5) * S;
  const toV = z => (z / (2 * half) + 0.5) * S;

  // Separate layers: body silhouette (softer, wide) & near-floor feet (tight, darker contact)
  const feetC = document.createElement('canvas');
  feetC.width = S;
  feetC.height = S;
  const fctx = feetC.getContext('2d');

  modelGroup.updateMatrixWorld(true);
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();

  rctx.fillStyle = 'rgba(26, 20, 15, 0.72)';
  fctx.fillStyle = 'rgba(18, 13, 9, 0.95)';

  modelGroup.traverse(obj => {
    if (!obj.isMesh || !obj.geometry) return;
    const pos = obj.geometry.attributes.position;
    if (!pos) return;
    const idx = obj.geometry.index;
    const m = obj.matrixWorld;

    const triCount = idx ? idx.count / 3 : pos.count / 3;
    // Step down ultra-dense meshes slightly for fast startup while keeping exact footprint
    const step = triCount > 24000 ? Math.floor(triCount / 16000) : 1;

    for (let t = 0; t < triCount; t += step) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;

      vA.fromBufferAttribute(pos, i0).applyMatrix4(m);
      vB.fromBufferAttribute(pos, i1).applyMatrix4(m);
      vC.fromBufferAttribute(pos, i2).applyMatrix4(m);

      const minY = Math.min(vA.y, vB.y, vC.y);
      const ax = toU(vA.x), az = toV(vA.z);
      const bx = toU(vB.x), bz = toV(vB.z);
      const cx = toU(vC.x), cz = toV(vC.z);

      rctx.beginPath();
      rctx.moveTo(ax, az);
      rctx.lineTo(bx, bz);
      rctx.lineTo(cx, cz);
      rctx.closePath();
      rctx.fill();

      if (minY < 0.08) {
        fctx.beginPath();
        fctx.moveTo(ax, az);
        fctx.lineTo(bx, bz);
        fctx.lineTo(cx, cz);
        fctx.closePath();
        fctx.fill();
      }
    }
  });

  const out = document.createElement('canvas');
  out.width = S;
  out.height = S;
  const ctx = out.getContext('2d');
  ctx.clearRect(0, 0, S, S);

  // Layer 1: Wide diffused floor ambient occlusion under sofa body
  ctx.save();
  ctx.globalAlpha = 0.24;
  ctx.filter = 'blur(34px)';
  ctx.drawImage(raw, 0, 0);
  ctx.restore();

  // Layer 2: Mid-range soft under-chassis bounce shadow
  ctx.save();
  ctx.globalAlpha = 0.20;
  ctx.filter = 'blur(16px)';
  ctx.drawImage(raw, 0, 2);
  ctx.restore();

  // Layer 3: Crisp tight foot contact occlusion right where legs touch studio floor
  ctx.save();
  ctx.globalAlpha = 0.44;
  ctx.filter = 'blur(5px)';
  ctx.drawImage(feetC, 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(out);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  return { texture: tex, planeSize: half * 2 };
}

function normalizeAndGround(root, spanTarget) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const horizSpan = Math.max(size.x, size.z) || 1;
  const scale = spanTarget / horizSpan;

  const wrapper = new THREE.Group();
  root.scale.setScalar(scale);
  root.position.set(
    -center.x * scale,
    -box.min.y * scale,
    -center.z * scale
  );
  wrapper.add(root);
  wrapper.updateMatrixWorld(true);

  const finalBox = new THREE.Box3().setFromObject(wrapper);
  const finalSize = new THREE.Vector3();
  finalBox.getSize(finalSize);

  return { wrapper, size: finalSize };
}

function loadTexture(loader, url, { srgb = false, flipY = false } = {}) {
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      tex => {
        tex.flipY = flipY;
        tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        tex.anisotropy = 8;
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      reject
    );
  });
}

class SofaStudioPBR {
  constructor(canvas) {
    this.canvas = canvas;
    this.activeModel = 0;
    this.yaw = SOFA_MODELS[0].defaultYaw;
    this.pitch = SOFA_MODELS[0].defaultPitch;
    this.distScale = 1.0;

    // Renderer with ACES Filmic tone mapping & soft shadow maps
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.VSMShadowMap;

    this.scene = new THREE.Scene();

    // Photographic 32° FOV (comparable to ~60mm studio portrait lens — minimal perspective distortion)
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);

    // Studio 3-point softbox lighting rig (complementing the HDRI IBL)
    const hemi = new THREE.HemisphereLight(0xFFFBF5, 0xE7DDD0, 0.32);
    this.scene.add(hemi);

    // Primary overhead-front-right studio softbox key light with blurred VSM studio penumbra
    const keyLight = new THREE.DirectionalLight(0xFFF8F0, 1.48);
    keyLight.position.set(2.4, 5.8, 3.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 14.0;
    const d = 3.1;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 7.5;
    keyLight.shadow.blurSamples = 20;
    this.scene.add(keyLight);

    // Soft cool-neutral fill light from front-left to open up velvet pleats & creases
    const fillLight = new THREE.DirectionalLight(0xE8EFF8, 0.58);
    fillLight.position.set(-3.6, 2.8, 2.4);
    this.scene.add(fillLight);

    // Back-left studio rim light so rear views & silhouette edges shimmer naturally in 360° orbit
    const rimLight = new THREE.DirectionalLight(0xFFF4E6, 1.02);
    rimLight.position.set(-2.0, 3.4, -4.0);
    this.scene.add(rimLight);

    // Warm rear-right bounce so the rear of dark burgundy & navy velvet retains rich form
    const backFill = new THREE.DirectionalLight(0xFFF5EA, 0.92);
    backFill.position.set(2.4, 2.6, -3.8);
    this.scene.add(backFill);

    // Gentle low studio cyclorama bounce behind the sofa
    const lowBack = new THREE.DirectionalLight(0xF5ECE2, 0.36);
    lowBack.position.set(0.0, 1.3, -4.6);
    this.scene.add(lowBack);

    // Seamless shadow-catching floor plane (transparent outside cast shadow so #F4EFE8 cyclorama stays exact)
    const floorGeo = new THREE.PlaneGeometry(14, 14);
    const floorMat = new THREE.ShadowMaterial({
      color: new THREE.Color(0x2B2118),
      opacity: 0.13,
      depthWrite: false
    });
    this.shadowFloor = new THREE.Mesh(floorGeo, floorMat);
    this.shadowFloor.rotation.x = -Math.PI / 2;
    this.shadowFloor.position.y = 0.0;
    this.shadowFloor.receiveShadow = true;
    this.scene.add(this.shadowFloor);

    this.modelGroups = [null, null];
    this.resize();
  }

  async loadAssets() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();

    const rgbeLoader = new RGBELoader();
    const gltfLoader = new GLTFLoader();
    const texLoader = new THREE.TextureLoader();

    // Load Poly Haven Studio HDRI + both sofa models + burgundy velvet textures in parallel
    const [hdrTex, glamGltf, sofa02Gltf, burgDiff, burgArm, burgSheen] = await Promise.all([
      new Promise((res, rej) => rgbeLoader.load('assets/hdri/studio_small_08_1k.hdr', res, undefined, rej)),
      new Promise((res, rej) => gltfLoader.load('assets/models/glam_velvet_sofa.glb', res, undefined, rej)),
      new Promise((res, rej) => gltfLoader.load('assets/models/sofa_02/sofa_02_2k.gltf', res, undefined, rej)),
      loadTexture(texLoader, 'assets/models/sofa_02/textures/sofa_02_diff_burgundy.jpg', { srgb: true, flipY: false }),
      loadTexture(texLoader, 'assets/models/sofa_02/textures/sofa_02_arm_burgundy.jpg', { srgb: false, flipY: false }),
      loadTexture(texLoader, 'assets/models/sofa_02/textures/sofa_02_sheen_burgundy.jpg', { srgb: true, flipY: false })
    ]);

    // Build PMREM studio environment map
    const envRT = pmrem.fromEquirectangular(hdrTex);
    this.scene.environment = envRT.texture;
    this.scene.environmentIntensity = 0.88;
    hdrTex.dispose();
    pmrem.dispose();

    // ---------------- MODEL 0: Baldu Malam (Khronos GlamVelvetSofa — Navy Crushed Velvet) ----------------
    const m0Root = glamGltf.scene;
    // Remove embedded punctual lights so our calibrated studio rig lights both models evenly
    const embeddedLights = [];
    m0Root.traverse(obj => {
      if (obj.isLight) embeddedLights.push(obj);
    });
    embeddedLights.forEach(l => l.parent && l.parent.remove(l));

    m0Root.traverse(obj => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = false; // Baked AO map handles clean fabric self-occlusion with zero VSM bleed
      const mat = obj.material;
      if (!mat) return;
      if (mat.name && mat.name.includes('fabric')) {
        // GlamVelvetSofa_fabric_navy uses KHR_materials_sheen + KHR_materials_specular.
        // Calibrate to deep moody midnight-indigo velvet (matching Baldu Malam palette)
        mat.color.setRGB(0.007, 0.015, 0.040);
        mat.sheen = 1.0;
        if (mat.sheenColor) mat.sheenColor.multiplyScalar(0.64);
        mat.sheenRoughness = 0.62;
        if (typeof mat.specularIntensity === 'number') mat.specularIntensity = 0.52;
        mat.envMapIntensity = 0.82;
        mat.needsUpdate = true;
      } else if (mat.name && mat.name.includes('feet')) {
        // Warm brushed brass foot tips
        mat.metalness = 0.88;
        mat.roughness = 0.28;
        mat.envMapIntensity = 1.25;
        mat.needsUpdate = true;
      } else if (mat.name && mat.name.includes('legs')) {
        // Matte satin-black tapered legs
        mat.roughness = 0.42;
        mat.metalness = 0.25;
        mat.envMapIntensity = 0.9;
        mat.needsUpdate = true;
      }
    });

    const norm0 = normalizeAndGround(m0Root, SOFA_MODELS[0].spanTarget);
    const contact0 = createSoftContactTexture(norm0.wrapper, norm0.size.x, norm0.size.z);
    const contactMesh0 = new THREE.Mesh(
      new THREE.PlaneGeometry(contact0.planeSize, contact0.planeSize),
      new THREE.MeshBasicMaterial({
        map: contact0.texture,
        transparent: true,
        opacity: 0.86,
        depthWrite: false
      })
    );
    contactMesh0.rotation.x = -Math.PI / 2;
    contactMesh0.position.y = 0.0015;
    norm0.wrapper.add(contactMesh0);
    this.scene.add(norm0.wrapper);
    this.modelGroups[0] = norm0.wrapper;

    // ---------------- MODEL 1: Melodi (Poly Haven sofa_02 — Tufted Deep Burgundy Velvet + Walnut Frame) ----------------
    const m1Root = sofa02Gltf.scene;
    m1Root.traverse(obj => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = false; // Baked 2K AO map handles button-tuft self-occlusion cleanly
      const oldMat = obj.material;
      if (!oldMat) return;

      // Upgrade MeshStandardMaterial -> MeshPhysicalMaterial with velvet sheen masked strictly to upholstery
      const phys = new THREE.MeshPhysicalMaterial({
        name: 'melodi_burgundy_velvet_walnut',
        map: burgDiff,
        normalMap: oldMat.normalMap,
        normalScale: new THREE.Vector2(1.05, 1.05),
        roughnessMap: burgArm,
        aoMap: burgArm,
        aoMapIntensity: 0.92,
        metalnessMap: burgArm,
        roughness: 1.0,
        metalness: 0.08,
        // Grazing velvet sheen (black on wood islands in burgSheen -> zero sheen on walnut frame!)
        sheen: 1.0,
        sheenRoughness: 0.56,
        sheenColor: new THREE.Color(0xFFFFFF),
        sheenColorMap: burgSheen,
        specularIntensity: 0.35,
        envMapIntensity: 0.92
      });
      if (oldMat.normalMap) {
        oldMat.normalMap.anisotropy = 8;
      }
      obj.material = phys;
      oldMat.dispose();
    });

    const norm1 = normalizeAndGround(m1Root, SOFA_MODELS[1].spanTarget);
    const contact1 = createSoftContactTexture(norm1.wrapper, norm1.size.x, norm1.size.z);
    const contactMesh1 = new THREE.Mesh(
      new THREE.PlaneGeometry(contact1.planeSize, contact1.planeSize),
      new THREE.MeshBasicMaterial({
        map: contact1.texture,
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      })
    );
    contactMesh1.rotation.x = -Math.PI / 2;
    contactMesh1.position.y = 0.0015;
    norm1.wrapper.add(contactMesh1);
    norm1.wrapper.visible = false;
    this.scene.add(norm1.wrapper);
    this.modelGroups[1] = norm1.wrapper;

    // Pre-compile shaders for both models so tab switching is completely hitch-free
    this.modelGroups[0].visible = true;
    this.modelGroups[1].visible = true;
    this.renderer.compile(this.scene, this.camera);
    this.modelGroups[1].visible = false;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || window.innerWidth));
    const h = Math.max(1, Math.round(rect.height || window.innerHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  render() {
    const idx = this.activeModel;
    for (let i = 0; i < this.modelGroups.length; i++) {
      if (this.modelGroups[i]) {
        this.modelGroups[i].visible = (i === idx);
      }
    }

    const cfg = SOFA_MODELS[idx];
    const aspect = this.camera.aspect || 1.6;
    // Responsive horizontal-FOV compensation on narrow portrait/mobile viewports so full sofa fits cleanly
    const narrowBoost = aspect < 1.25 ? Math.min(2.45, (1.25 / Math.max(aspect, 0.42)) * 0.96) : 1.0;
    const dist = cfg.camDist * this.distScale * narrowBoost;

    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);
    const ex = Math.sin(this.yaw) * cp * dist;
    const ey = cfg.targetY + sp * dist;
    const ez = Math.cos(this.yaw) * cp * dist;

    this.camera.position.set(ex, ey, ez);
    this.camera.lookAt(0, cfg.targetY, 0);

    this.renderer.render(this.scene, this.camera);
  }
}

export async function createPBRStudio(canvas) {
  const studio = new SofaStudioPBR(canvas);
  await studio.loadAssets();
  return studio;
}
