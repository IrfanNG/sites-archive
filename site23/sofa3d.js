// Pure WebGL2 3D Furniture Studio Engine (Zero External Dependencies)
// Procedural high-resolution sculpted meshes for:
//   0: "Baldu Malam" (Plush Midnight-Indigo Pleated Velvet Cloud Sofa)
//   1: "Melodi"      (Sculptural 3-Module Deep Burgundy Curved Chaise Sectional)
// Automatic signed-volume outward winding, multi-scale baked contact shadows & velvet PBR.

(function () {
  'use strict';

  // ---------------- Math Utilities ----------------
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad * 0.5);
    const nf = 1.0 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function mat4LookAt(eye, target, up) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    let zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl; zy /= zl; zz /= zl;

    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    let xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1
    ]);
  }

  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
      out[c * 4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
      out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
      out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return out;
  }

  // Deterministic 2D smooth value noise & FBM for organic fabric gathers
  function hash1(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function vnoise2(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash1(ix + iy * 57.0);
    const b = hash1(ix + 1 + iy * 57.0);
    const c = hash1(ix + (iy + 1) * 57.0);
    const d = hash1(ix + 1 + (iy + 1) * 57.0);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
  }
  function fbm2(x, y) {
    return (
      0.55 * vnoise2(x, y) +
      0.30 * vnoise2(x * 2.07 + 11.3, y * 2.03 + 4.1) +
      0.15 * vnoise2(x * 4.19 + 2.7, y * 4.11 + 19.2)
    );
  }

  // Sharp-valley, soft-ridge organic cloth pleat generator (signature gathered velvet look)
  function clothPleat(x, t, seed) {
    const w1 = (fbm2(x * 1.45 + seed, t * 1.05) - 0.5) * 0.52;
    const w2 = (fbm2(x * 2.85 + seed + 7.1, t * 1.75) - 0.5) * 0.28;
    const p1 = Math.sin((x + w1) * 14.2 + seed * 3.1);
    const p2 = Math.sin((x + w2) * 26.4 + seed * 5.7);
    const p3 = Math.sin((x - w1 * 0.6) * 43.0 + t * 1.5);
    const crease1 = 1.0 - Math.pow(Math.abs(p1), 0.70);
    const crease2 = 1.0 - Math.pow(Math.abs(p2), 0.76);
    const micro = p3 * 0.14;
    return -(crease1 * 0.66 + crease2 * 0.34) + 0.44 + micro;
  }

  function superCos(a, p) {
    const c = Math.cos(a);
    return Math.sign(c) * Math.pow(Math.abs(c), p);
  }
  function superSin(a, p) {
    const s = Math.sin(a);
    return Math.sign(s) * Math.pow(Math.abs(s), p);
  }

  // ---------------- Mesh Builder with Guaranteed Outward Winding ----------------
  class MeshBuilder {
    constructor() {
      this.pos = [];
      this.ao = [];
      this.mat = []; // 0 = main fabric, 1 = piping/seam accent, 2 = recessed wood foot
      this.idx = [];
    }

    addVertex(x, y, z, ao, matId) {
      const i = this.pos.length / 3;
      this.pos.push(x, y, z);
      this.ao.push(ao);
      this.mat.push(matId);
      return i;
    }

    addGrid(nu, nv, evalFn, closeEnds = true, matId = 0) {
      const base = this.pos.length / 3;
      const triStart = this.idx.length;

      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        for (let j = 0; j < nv; j++) {
          const v = j / nv;
          const pt = evalFn(u, v);
          this.addVertex(pt[0], pt[1], pt[2], pt[3] !== undefined ? pt[3] : 1.0, pt[4] !== undefined ? pt[4] : matId);
        }
      }

      for (let i = 0; i < nu; i++) {
        for (let j = 0; j < nv; j++) {
          const jn = (j + 1) % nv;
          const a = base + i * nv + j;
          const b = base + (i + 1) * nv + j;
          const c = base + (i + 1) * nv + jn;
          const d = base + i * nv + jn;
          this.idx.push(a, b, c);
          this.idx.push(a, c, d);
        }
      }

      if (closeEnds) {
        const capRing = (ringIdx, flip) => {
          let cx = 0, cy = 0, cz = 0, cao = 0;
          for (let j = 0; j < nv; j++) {
            const vi = base + ringIdx * nv + j;
            cx += this.pos[vi * 3];
            cy += this.pos[vi * 3 + 1];
            cz += this.pos[vi * 3 + 2];
            cao += this.ao[vi];
          }
          const cIdx = this.addVertex(cx / nv, cy / nv, cz / nv, cao / nv, matId);
          for (let j = 0; j < nv; j++) {
            const a = base + ringIdx * nv + j;
            const b = base + ringIdx * nv + ((j + 1) % nv);
            if (flip) this.idx.push(cIdx, a, b);
            else this.idx.push(cIdx, b, a);
          }
        };
        capRing(0, true);
        capRing(nu, false);

        // Compute signed volume of this closed sub-mesh relative to its centroid;
        // if negative, flip every triangle so normals & CCW winding are 100% outward!
        let mx = 0, my = 0, mz = 0;
        const vEnd = this.pos.length / 3;
        const vCount = vEnd - base;
        for (let vi = base; vi < vEnd; vi++) {
          mx += this.pos[vi * 3];
          my += this.pos[vi * 3 + 1];
          mz += this.pos[vi * 3 + 2];
        }
        mx /= vCount; my /= vCount; mz /= vCount;

        let vol6 = 0;
        for (let t = triStart; t < this.idx.length; t += 3) {
          const ia = this.idx[t] * 3, ib = this.idx[t + 1] * 3, ic = this.idx[t + 2] * 3;
          const ax = this.pos[ia] - mx, ay = this.pos[ia + 1] - my, az = this.pos[ia + 2] - mz;
          const bx = this.pos[ib] - mx, by = this.pos[ib + 1] - my, bz = this.pos[ib + 2] - mz;
          const cx = this.pos[ic] - mx, cy = this.pos[ic + 1] - my, cz = this.pos[ic + 2] - mz;
          vol6 += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
        }

        if (vol6 < 0) {
          for (let t = triStart; t < this.idx.length; t += 3) {
            const tmp = this.idx[t + 1];
            this.idx[t + 1] = this.idx[t + 2];
            this.idx[t + 2] = tmp;
          }
        }
      }
    }

    finalize() {
      const nVerts = this.pos.length / 3;
      const positions = new Float32Array(this.pos);
      const normals = new Float32Array(nVerts * 3);
      const aos = new Float32Array(this.ao);
      const mats = new Float32Array(this.mat);
      const indices = new Uint32Array(this.idx);

      for (let i = 0; i < indices.length; i += 3) {
        const ia = indices[i] * 3;
        const ib = indices[i + 1] * 3;
        const ic = indices[i + 2] * 3;

        const ax = positions[ia], ay = positions[ia + 1], az = positions[ia + 2];
        const ux = positions[ib] - ax, uy = positions[ib + 1] - ay, uz = positions[ib + 2] - az;
        const vx = positions[ic] - ax, vy = positions[ic + 1] - ay, vz = positions[ic + 2] - az;

        const nx = uy * vz - uz * vy;
        const ny = uz * vx - ux * vz;
        const nz = ux * vy - uy * vx;

        normals[ia] += nx; normals[ia + 1] += ny; normals[ia + 2] += nz;
        normals[ib] += nx; normals[ib + 1] += ny; normals[ib + 2] += nz;
        normals[ic] += nx; normals[ic + 1] += ny; normals[ic + 2] += nz;
      }

      for (let i = 0; i < nVerts; i++) {
        const k = i * 3;
        const len = Math.hypot(normals[k], normals[k + 1], normals[k + 2]) || 1;
        normals[k] /= len;
        normals[k + 1] /= len;
        normals[k + 2] /= len;
      }

      return { positions, normals, aos, mats, indices, vertexCount: nVerts, indexCount: indices.length };
    }
  }

  // =========================================================================
  // SOFA 0: "Baldu Malam" — Plush Midnight-Indigo Pleated Velvet Cloud Sofa
  // =========================================================================
  function buildBalduMalamMesh() {
    const mb = new MeshBuilder();

    // 1. Main Plump Pleated Seat Cushion (wide barrel-nosed cloud cushion)
    mb.addGrid(156, 60, (u, v) => {
      const s = u * 2 - 1;
      const ang = v * Math.PI * 2;
      const absS = Math.abs(s);

      const endPinch = Math.pow(Math.max(0.002, 1 - Math.pow(absS, 10.0)), 0.34);
      const xBase = s * 1.44;

      const c = superCos(ang, 0.70);  // +1 = front nose, -1 = rear tuck
      const sn = superSin(ang, 0.72); // +1 = top, -1 = floor bottom

      let z = 0.14 + c * 0.49 * (0.88 + 0.12 * endPinch);
      let y = 0.245 + sn * 0.232 * endPinch;

      // Ground underside neatly flat on studio floor
      if (sn < -0.25) {
        y = lerp(y, 0.020, smoothstep(-0.25, -0.88, sn) * 0.46);
      }
      // Lush domed seat profile
      const topMask = smoothstep(-0.1, 0.65, sn);
      y += topMask * (0.028 * Math.cos(s * Math.PI * 0.46) + 0.024 * c);

      // Signature vertical gathered velvet pleats across seat top & front bullnose
      const frontTopMask = smoothstep(-0.55, 0.30, sn) * smoothstep(-0.85, 0.05, c) * smoothstep(0.99, 0.78, absS);
      const lowerEdgeMask = smoothstep(-0.92, -0.45, sn) * smoothstep(-0.5, 0.5, c) * smoothstep(0.98, 0.80, absS);
      const gather = clothPleat(xBase * 1.18, c * 0.58 + sn * 0.38, 1.3);
      const disp = gather * 0.032 * frontTopMask + gather * 0.013 * lowerEdgeMask;

      y += disp * Math.max(0, sn);
      z += disp * Math.max(0, c);
      const x = xBase + (fbm2(xBase * 3.0, ang * 1.4) - 0.5) * 0.015 * frontTopMask;

      // Per-vertex occlusion: dark in pleat valleys, rear crease, side arm tuck, & floor
      let ao = 1.0;
      ao *= clamp(0.84 + gather * 0.36 * frontTopMask, 0.46, 1.08);
      ao *= lerp(0.46, 1.0, smoothstep(-0.32, 0.06, z) + smoothstep(0.34, 0.48, y) * 0.22);
      ao *= lerp(0.56, 1.0, smoothstep(1.42, 1.14, Math.abs(x)));
      ao *= lerp(0.46, 1.0, smoothstep(0.014, 0.16, y));

      return [x, Math.max(0.012, y), z, clamp(ao, 0.30, 1.06), 0];
    }, true, 0);

    // 2. Sculpted Winged Pleated Backrest (flared pillow ears at ends, mottled back)
    mb.addGrid(164, 60, (u, v) => {
      const s = u * 2 - 1;
      const ang = v * Math.PI * 2;
      const absS = Math.abs(s);

      // Iconic gentle wing flare at left & right backrest ears (f_001 & f_006!)
      const wingRise = 0.145 * Math.pow(absS, 2.35);
      const crestH = 0.84 + wingRise;
      const endTaper = Math.pow(Math.max(0.002, 1 - Math.pow(absS, 11.0)), 0.30);

      const c = superCos(ang, 0.72);  // +1 = front face, -1 = rear wall
      const sn = superSin(ang, 0.76); // +1 = top crest, -1 = floor base

      const yMid = crestH * 0.50;
      const yRad = crestH * 0.485 * endTaper;
      let y = yMid + sn * yRad;

      const hNorm = clamp(y / crestH, 0, 1);
      const thickness = lerp(0.24, 0.142, Math.pow(hNorm, 1.12)) * (0.85 + 0.15 * endTaper);
      const zCenter = -0.35 - hNorm * 0.135 + 0.085 * Math.pow(absS, 2.2);
      let z = zCenter + c * thickness;

      let x = s * (1.50 + 0.055 * hNorm * absS);

      // Front face rich vertical gathered pleats
      const frontMask = smoothstep(-0.12, 0.45, c) * smoothstep(0.08, 0.30, hNorm) * smoothstep(0.98, 0.84, absS);
      const frontGather = clothPleat(x * 1.32, hNorm * 0.72, 4.7);
      z += frontGather * 0.036 * frontMask;
      y += frontGather * 0.013 * frontMask * smoothstep(0.65, 1.0, hNorm);

      // Rear wall: sleek broad velvet + tailored vertical corner gathers & top/bottom seam pinch (f_006.png!)
      const rearMask = smoothstep(0.15, -0.45, c);
      const cornerGatherMask = rearMask * smoothstep(0.56, 0.84, absS) * smoothstep(0.98, 0.89, absS) * smoothstep(0.08, 0.28, hNorm);
      const cornerPleat = clothPleat(x * 2.15, hNorm * 0.42, 9.2);
      const hemGatherMask = rearMask * smoothstep(0.22, 0.04, hNorm);
      const hemPleat = clothPleat(x * 3.0, 0.25, 13.4);
      const rearFrameSeam = rearMask * (
        Math.exp(-Math.pow((hNorm - 0.89) / 0.032, 2)) * 0.014 +
        Math.exp(-Math.pow((hNorm - 0.08) / 0.028, 2)) * 0.014
      );
      z -= cornerPleat * 0.022 * cornerGatherMask;
      z -= hemPleat * 0.012 * hemGatherMask;
      z += rearFrameSeam;

      y += (fbm2(x * 2.2 + 3.1, 1.2) - 0.5) * 0.020 * smoothstep(0.6, 1.0, sn);

      let ao = 1.0;
      ao *= clamp(0.82 + frontGather * 0.38 * frontMask, 0.44, 1.08);
      ao *= clamp(0.88 + cornerPleat * 0.28 * cornerGatherMask, 0.62, 1.05);
      ao -= rearFrameSeam * 15.0;
      ao *= lerp(0.48, 1.0, smoothstep(0.18, 0.44, hNorm) + (1 - frontMask) * 0.5);
      ao *= lerp(0.46, 1.0, smoothstep(0.015, 0.16, y));

      return [x, Math.max(0.012, y), z, clamp(ao, 0.30, 1.06), 0];
    }, true, 0);

    // 3. Left & Right Sculpted Pillow-Bolster Armrests with Integrated Tailored Outer Piping Seam (f_001 & f_004)
    for (const side of [-1, 1]) {
      mb.addGrid(68, 56, (u, v) => {
        const s = u * 2 - 1; // -1 = back, +1 = front
        const ang = v * Math.PI * 2;
        const absS = Math.abs(s);

        const endCap = Math.pow(Math.max(0.004, 1 - Math.pow(absS, 4.2)), 0.40);
        const z = 0.07 + s * 0.54;

        const cx = superCos(ang, 0.78); // +1 = outer flank, -1 = inner seat-facing
        const sy = superSin(ang, 0.78); // +1 = top crest, -1 = floor base

        const heightProfile = lerp(0.56, 0.63, smoothstep(-1.0, 0.35, s)) * endCap;
        const yCenter = 0.305 + 0.045 * smoothstep(-0.6, 0.5, s);
        let y = yCenter + sy * (heightProfile * 0.48);

        // Outward cradle splay hugging the seat tightly
        const outLean = Math.max(0, y - 0.14) * 0.32;
        const xHalfW = 0.185 * endCap * (0.90 + 0.10 * smoothstep(-0.4, 0.5, sy));
        let x = side * (1.37 + outLean + cx * xHalfW);

        // Integrated raised tailored piping welt right along the outer bolster perimeter (cx ≈ 0.52, zero floating gap!)
        const pipeDist = Math.abs(cx - 0.46);
        const pipeRidge = Math.exp(-Math.pow(pipeDist / 0.075, 2)) * smoothstep(0.96, 0.55, absS);
        const pipeGroove = Math.exp(-Math.pow((pipeDist - 0.11) / 0.045, 2)) * smoothstep(0.96, 0.55, absS);
        x += side * (pipeRidge * 0.016 - pipeGroove * 0.008);

        // Soft organic pillow creases
        const crease = clothPleat(z * 2.1 + side * 2.1, sy * 0.8, 17.3 + side);
        const creaseMask = smoothstep(-0.8, 0.4, sy) * smoothstep(0.94, 0.50, absS);
        x += side * crease * 0.011 * creaseMask;
        y += crease * 0.008 * creaseMask;

        let ao = 1.0;
        ao *= lerp(0.54, 1.0, smoothstep(-0.75, 0.22, cx));
        ao *= lerp(0.46, 1.0, smoothstep(0.02, 0.17, y));
        ao *= clamp(0.91 + crease * 0.15 * creaseMask, 0.70, 1.05);
        ao -= pipeGroove * 0.24;
        const matId = pipeRidge > 0.55 ? 1 : 0;

        return [x, Math.max(0.014, y), z, clamp(ao, 0.34, 1.05), matId];
      }, true, 0);
    }

    return mb.finalize();
  }

  // =========================================================================
  // SOFA 1: "Melodi" — 3-Module Deep Burgundy Curved Chaise Sectional
  // =========================================================================
  function buildMelodiMesh() {
    const mb = new MeshBuilder();

    function addModularSeat(nu, nv, spineFn, opts) {
      const yMin = opts.yMin || 0.042;
      const yMax = opts.yMax || 0.435;
      const dome = opts.dome || 0.048;
      const roundEnds = opts.roundEnds || [0.06, 0.06];

      mb.addGrid(nu, nv, (u, v) => {
        const ang = v * Math.PI * 2;
        const sp = spineFn(u);
        const c = superCos(ang, 0.58);  // +1 front, -1 back
        const sn = superSin(ang, 0.64); // +1 top, -1 bottom

        let endScale = 1.0;
        let seamAo = 1.0;
        if (u < roundEnds[0]) {
          const t = u / Math.max(roundEnds[0], 0.001);
          endScale *= Math.sqrt(Math.max(0.0, 1 - (1 - t) * (1 - t)));
          seamAo *= lerp(0.62, 1.0, smoothstep(0.0, 0.85, t));
        }
        if (u > 1 - roundEnds[1]) {
          const t = (1 - u) / Math.max(roundEnds[1], 0.001);
          endScale *= Math.sqrt(Math.max(0.0, 1 - (1 - t) * (1 - t)));
          seamAo *= lerp(0.62, 1.0, smoothstep(0.0, 0.85, t));
        }

        const d = c * sp.halfD * endScale;
        const x = sp.x + sp.nx * d;
        const z = sp.z + sp.nz * d;

        const yMid = (yMin + yMax) * 0.5;
        const yHalf = (yMax - yMin) * 0.5;
        let y = yMid + sn * yHalf * (0.28 + 0.72 * Math.pow(Math.max(0.0001, endScale), 0.35));

        const topMask = smoothstep(0.0, 0.85, sn);
        const midD = 1.0 - Math.min(1, c * c);
        y += topMask * dome * midD * (0.65 + 0.35 * endScale);

        // Subtle lower upholstery skirt seam line
        const skirtSeam = Math.exp(-Math.pow((sn + 0.22) / 0.07, 2)) * 0.006 * smoothstep(-0.3, 0.6, c);
        const micro = (fbm2(x * 2.3 + 2.1, z * 2.3 + 5.3) - 0.5) * 0.006 * topMask;
        y += micro;

        let ao = seamAo;
        ao *= lerp(0.46, 1.0, smoothstep(yMin, yMin + 0.12, y));
        if (sp.hasBack) {
          ao *= lerp(0.48, 1.0, smoothstep(-0.98, -0.32, c) + (1 - topMask) * 0.32);
        }
        ao -= skirtSeam * 12.0;

        return [x - sp.nx * skirtSeam, Math.max(yMin - 0.004, y), z - sp.nz * skirtSeam, clamp(ao, 0.32, 1.04), 0];
      }, true, 0);
    }

    function addModularBack(nu, nv, spineFn, opts) {
      const yMin = opts.yMin || 0.044;
      const yMax = opts.yMax || 0.725;
      const thick = opts.thick || 0.155;
      const startBevel = opts.startBevel || 0.05;
      const endBevel = opts.endBevel || 0.05;

      mb.addGrid(nu, nv, (u, v) => {
        const ang = v * Math.PI * 2;
        const sp = spineFn(u);
        const c = superCos(ang, 0.68);
        const sn = superSin(ang, 0.72);

        let endScale = 1.0;
        let seamAo = 1.0;
        if (u < startBevel) {
          const t = u / Math.max(startBevel, 0.001);
          endScale *= Math.pow(Math.max(0.05, 1 - Math.pow(1 - t, 2.2)), 0.45);
          seamAo *= lerp(0.54, 1.0, smoothstep(0.0, 0.88, t));
        }
        if (u > 1 - endBevel) {
          const t = (1 - u) / Math.max(endBevel, 0.001);
          endScale *= Math.pow(Math.max(0.05, 1 - Math.pow(1 - t, 2.2)), 0.45);
          seamAo *= lerp(0.54, 1.0, smoothstep(0.0, 0.88, t));
        }

        const yMid = (yMin + yMax) * 0.5;
        const yHalf = (yMax - yMin) * 0.5;
        let y = yMid + sn * yHalf * (0.90 + 0.10 * endScale);

        const hNorm = clamp((y - yMin) / (yMax - yMin), 0, 1);
        const localT = thick * lerp(1.06, 0.92, hNorm) * (0.82 + 0.18 * endScale);
        const d = c * localT;
        const x = sp.x + sp.nx * d;
        const z = sp.z + sp.nz * d;

        let ao = seamAo;
        ao *= lerp(0.48, 1.0, smoothstep(yMin, yMin + 0.14, y));
        const tuck = Math.exp(-Math.pow((y - 0.40) / 0.08, 2)) * smoothstep(0.1, 0.85, c);
        ao *= (1.0 - tuck * 0.34);

        return [x, Math.max(yMin - 0.004, y), z, clamp(ao, 0.32, 1.04), 0];
      }, true, 0);
    }

    function addFoot(fx, fz, r = 0.058, h = 0.052) {
      mb.addGrid(6, 18, (u, v) => {
        const ang = v * Math.PI * 2;
        const y = u * h;
        const rad = r * (0.92 + 0.08 * Math.sin(u * Math.PI));
        return [fx + Math.cos(ang) * rad, y, fz + Math.sin(ang) * rad, lerp(0.45, 0.85, u), 2];
      }, true, 2);
    }

    // Shared curved sectional arc (flush joints with 0.008 overlap so zero daylight peeks between modules!)
    const ARC_CX = 0.05;
    const ARC_CZ = 3.02;
    const ARC_R_SEAT = 3.20;
    const ARC_R_BACK = 3.63;

    function arcPt(theta, R) {
      const x = ARC_CX + Math.sin(theta) * R;
      const z = ARC_CZ - Math.cos(theta) * R;
      const nx = -Math.sin(theta);
      const nz = Math.cos(theta);
      return { x, z, nx, nz };
    }

    // --- MODULE 1: Left Sweeping Organic Chaise Lounge ---
    addModularSeat(76, 48, (u) => {
      const pEnd = arcPt(-0.125, ARC_R_SEAT);
      const P0 = [-1.62, 0.86];
      const P1 = [-1.36, 0.22];
      const P2 = [-0.88, -0.15];
      const P3 = [pEnd.x, pEnd.z];

      const t = u, mt = 1 - t;
      const x = mt*mt*mt*P0[0] + 3*mt*mt*t*P1[0] + 3*mt*t*t*P2[0] + t*t*t*P3[0];
      const z = mt*mt*mt*P0[1] + 3*mt*mt*t*P1[1] + 3*mt*t*t*P2[1] + t*t*t*P3[1];

      const tx = 3*mt*mt*(P1[0]-P0[0]) + 6*mt*t*(P2[0]-P1[0]) + 3*t*t*(P3[0]-P2[0]);
      const tz = 3*mt*mt*(P1[1]-P0[1]) + 6*mt*t*(P2[1]-P1[1]) + 3*t*t*(P3[1]-P2[1]);
      const tl = Math.hypot(tx, tz) || 1;
      const nx = -tz / tl;
      const nz = tx / tl;

      const halfD = lerp(0.51, 0.49, u) + 0.04 * Math.sin(u * Math.PI);
      return { x, z, nx, nz, halfD, hasBack: u > 0.34 };
    }, { yMin: 0.042, yMax: 0.432, dome: 0.048, roundEnds: [0.30, 0.032] });

    addModularBack(52, 38, (u) => {
      const theta = lerp(-0.46, -0.125, u);
      return arcPt(theta, ARC_R_BACK);
    }, { yMin: 0.044, yMax: 0.72, thick: 0.162, startBevel: 0.14, endBevel: 0.032 });

    // --- MODULE 2: Center Curved Modular Seat & Backrest ---
    addModularSeat(52, 44, (u) => {
      const theta = lerp(-0.132, 0.162, u);
      const p = arcPt(theta, ARC_R_SEAT);
      return { x: p.x, z: p.z, nx: p.nx, nz: p.nz, halfD: 0.495, hasBack: true };
    }, { yMin: 0.042, yMax: 0.436, dome: 0.050, roundEnds: [0.035, 0.035] });

    addModularBack(44, 36, (u) => {
      const theta = lerp(-0.132, 0.162, u);
      return arcPt(theta, ARC_R_BACK);
    }, { yMin: 0.044, yMax: 0.725, thick: 0.162, startBevel: 0.032, endBevel: 0.032 });

    // --- MODULE 3: Right Curved Seat + Continuous Backrest + Sculptural Bolster Armrest ---
    addModularSeat(56, 44, (u) => {
      const theta = lerp(0.155, 0.468, u);
      const p = arcPt(theta, ARC_R_SEAT);
      return { x: p.x, z: p.z, nx: p.nx, nz: p.nz, halfD: 0.495, hasBack: true };
    }, { yMin: 0.042, yMax: 0.436, dome: 0.050, roundEnds: [0.035, 0.09] });

    addModularBack(48, 36, (u) => {
      const theta = lerp(0.155, 0.462, u);
      return arcPt(theta, ARC_R_BACK);
    }, { yMin: 0.044, yMax: 0.725, thick: 0.162, startBevel: 0.032, endBevel: 0.12 });

    // Right Sculptural Plump Bolster Armrest (f_012 & f_020!)
    {
      const pBack = arcPt(0.455, ARC_R_BACK - 0.05);
      const pFront = arcPt(0.46, ARC_R_SEAT - 0.30);
      const axDir = pFront.x - pBack.x;
      const azDir = pFront.z - pBack.z;
      const alen = Math.hypot(axDir, azDir) || 1;
      const ux = axDir / alen, uz = azDir / alen;
      const ox = uz, oz = -ux;

      mb.addGrid(48, 42, (u, v) => {
        const s = u * 2 - 1;
        const ang = v * Math.PI * 2;
        const cap = Math.pow(Math.max(0.006, 1 - Math.pow(Math.abs(s), 4.4)), 0.42);

        const cx = superCos(ang, 0.76);
        const sy = superSin(ang, 0.76);

        const along = lerp(-0.10, alen + 0.14, u);
        const halfW = 0.215 * cap * (0.88 + 0.12 * smoothstep(-0.3, 0.6, sy));
        const yMinA = 0.062;
        const yMaxA = lerp(0.725, 0.675, u);
        const yMidA = (yMinA + yMaxA) * 0.5;
        const yHalfA = (yMaxA - yMinA) * 0.5;

        const y = yMidA + sy * yHalfA * (0.74 + 0.26 * cap);
        const outBulge = 0.055 * smoothstep(0.15, 0.75, (y - yMinA) / (yMaxA - yMinA));
        const x = pBack.x + ux * along + ox * (0.02 + outBulge + cx * halfW);
        const z = pBack.z + uz * along + oz * (0.02 + outBulge + cx * halfW);

        // Subtle horizontal tailored side seam pinch (visible in 00:07.000!)
        const pinch = Math.exp(-Math.pow((y - 0.38) / 0.030, 2)) * smoothstep(0.25, 0.85, cx) * smoothstep(0.12, 0.42, u) * smoothstep(0.90, 0.60, u) * 0.015;

        let ao = 1.0;
        ao *= lerp(0.54, 1.0, smoothstep(-0.85, 0.15, cx));
        ao *= lerp(0.48, 1.0, smoothstep(0.05, 0.20, y));
        ao -= pinch * 14.0;

        return [x - ox * pinch, Math.max(0.045, y), z - oz * pinch, clamp(ao, 0.34, 1.04), 0];
      }, true, 0);
    }

    // Subtle Recessed Warm-Taupe Cylindrical Feet tucked neatly beneath outer perimeter
    const fLeft = arcPt(-0.17, ARC_R_SEAT - 0.30);
    const fMidL = arcPt(-0.08, ARC_R_SEAT - 0.30);
    const fMidR = arcPt(0.12, ARC_R_SEAT - 0.30);
    const fRightF = arcPt(0.41, ARC_R_SEAT - 0.28);
    const fRightB = arcPt(0.41, ARC_R_BACK - 0.08);
    const fBackL = arcPt(-0.37, ARC_R_BACK - 0.08);
    const fBackM = arcPt(0.02, ARC_R_BACK - 0.08);
    addFoot(-1.46, 0.74, 0.058, 0.050);
    addFoot(fLeft.x, fLeft.z, 0.056, 0.050);
    addFoot(fMidL.x, fMidL.z, 0.056, 0.050);
    addFoot(fMidR.x, fMidR.z, 0.056, 0.050);
    addFoot(fRightF.x, fRightF.z, 0.060, 0.050);
    addFoot(fRightB.x, fRightB.z, 0.058, 0.050);
    addFoot(fBackL.x, fBackL.z, 0.056, 0.050);
    addFoot(fBackM.x, fBackM.z, 0.056, 0.050);

    return mb.finalize();
  }

  // =========================================================================
  // Multi-Scale Baked Top-Down Studio Ground Contact Shadow Generator
  // =========================================================================
  function bakeShadowCanvas(mesh, worldExtent) {
    const S = 512;
    const raw = document.createElement('canvas');
    raw.width = S; raw.height = S;
    const rctx = raw.getContext('2d');
    rctx.clearRect(0, 0, S, S);

    const pos = mesh.positions;
    const idx = mesh.indices;
    const toPx = v => (v / (worldExtent * 2) + 0.5) * S;

    rctx.fillStyle = 'rgba(0,0,0,1)';
    rctx.beginPath();
    for (let i = 0; i < idx.length; i += 6) {
      const ia = idx[i] * 3, ib = idx[i + 1] * 3, ic = idx[i + 2] * 3;
      const yAvg = (pos[ia + 1] + pos[ib + 1] + pos[ic + 1]) / 3;
      if (yAvg > 0.52) continue;
      rctx.moveTo(toPx(pos[ia]), toPx(pos[ia + 2]));
      rctx.lineTo(toPx(pos[ib]), toPx(pos[ib + 2]));
      rctx.lineTo(toPx(pos[ic]), toPx(pos[ic + 2]));
      rctx.closePath();
    }
    rctx.fill();

    const out = document.createElement('canvas');
    out.width = S; out.height = S;
    const ctx = out.getContext('2d');
    ctx.clearRect(0, 0, S, S);

    // Wide diffused ambient studio floor shadow
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.filter = 'blur(34px)';
    ctx.drawImage(raw, 6, 8);
    ctx.restore();

    // Medium directional softbox drop shadow
    ctx.save();
    ctx.globalAlpha = 0.36;
    ctx.filter = 'blur(15px)';
    ctx.drawImage(raw, 4, 5);
    ctx.restore();

    // Tight dark contact ambient occlusion directly beneath sofa base
    ctx.save();
    ctx.globalAlpha = 0.56;
    ctx.filter = 'blur(5px)';
    ctx.drawImage(raw, 0, 1);
    ctx.restore();

    return out;
  }

  // =========================================================================
  // WebGL2 Shaders (Velvet/Chenille PBR + Ground Contact Shadow)
  // =========================================================================
  const SOFA_VS = `#version 300 es
  precision highp float;

  layout(location = 0) in vec3 aPos;
  layout(location = 1) in vec3 aNorm;
  layout(location = 2) in float aAo;
  layout(location = 3) in float aMat;

  uniform mat4 uMVP;
  uniform mat4 uModel;

  out vec3 vWorldPos;
  out vec3 vLocalPos;
  out vec3 vWorldNorm;
  out float vAo;
  out float vMat;

  void main() {
    vec4 wp = uModel * vec4(aPos, 1.0);
    vWorldPos = wp.xyz;
    vLocalPos = aPos;
    vWorldNorm = normalize(mat3(uModel) * aNorm);
    vAo = aAo;
    vMat = aMat;
    gl_Position = uMVP * vec4(aPos, 1.0);
  }`;

  const SOFA_FS = `#version 300 es
  precision highp float;

  in vec3 vWorldPos;
  in vec3 vLocalPos;
  in vec3 vWorldNorm;
  in float vAo;
  in float vMat;

  uniform vec3 uCamPos;
  uniform vec3 uBaseCol;
  uniform vec3 uSheenCol;
  uniform vec3 uCreaseCol;
  uniform float uSheenPow;
  uniform float uSheenStr;
  uniform float uMottleStr;
  uniform float uWeaveScale;
  uniform float uBumpStr;

  out vec4 fragColor;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.56;
    for (int i = 0; i < 3; i++) {
      v += a * noise3(p);
      p = p * 2.08 + vec3(17.1, 9.3, 5.7);
      a *= 0.48;
    }
    return v;
  }

  vec3 acesFilm(vec3 x) {
    float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  void main() {
    vec3 N = normalize(vWorldNorm);
    vec3 V = normalize(uCamPos - vWorldPos);

    // Shared 3D crushed-velvet brush noise + micro-weave bump (evaluated once per fragment!)
    float mottle = 0.5;
    if (vMat < 1.5) {
      mottle = fbm3(vLocalPos * vec3(2.45, 2.75, 2.45));
      float hFine = noise3(vLocalPos * uWeaveScale) * 0.34;
      float h = mottle * 0.72 + hFine * 0.28;
      vec3 dPosX = dFdx(vWorldPos);
      vec3 dPosY = dFdy(vWorldPos);
      float dHx = dFdx(h);
      float dHy = dFdy(h);
      vec3 surfGrad = cross(N, dPosY) * dHx + cross(dPosX, N) * dHy;
      float det = dot(dPosX, cross(N, dPosY));
      if (abs(det) > 1e-6) {
        N = normalize(N - (surfGrad / det) * uBumpStr);
      }
    }

    float NdotV = clamp(dot(N, V), 0.0, 1.0);

    // Soft studio 3-point softbox lighting rig
    vec3 Lkey  = normalize(vec3(-0.35, 0.88, 0.44));
    vec3 Lfill = normalize(vec3( 0.72, 0.50, -0.30));
    vec3 Lrim  = normalize(vec3( 0.10, 0.58, -0.80));

    float wrapKey  = clamp((dot(N, Lkey)  + 0.34) / 1.34, 0.0, 1.0);
    float wrapFill = clamp((dot(N, Lfill) + 0.42) / 1.42, 0.0, 1.0);
    float wrapRim  = clamp((dot(N, Lrim)  + 0.28) / 1.28, 0.0, 1.0);
    float upHemi   = N.y * 0.5 + 0.5;
    float floorBounce = clamp(-N.y * 0.65 + 0.35, 0.0, 1.0) * smoothstep(0.55, 0.02, vLocalPos.y);

    vec3 col;
    if (vMat > 1.5) {
      // Subtle recessed warm-taupe wood foot
      vec3 woodBase = vec3(0.46, 0.40, 0.36);
      float grain = noise3(vLocalPos * vec3(28.0, 6.0, 28.0));
      woodBase *= mix(0.92, 1.06, grain);
      col = woodBase * (0.24 + 0.66 * wrapKey + 0.24 * wrapFill) * vAo;
    } else {
      // Crushed-velvet directional nap brush mottling (reusing shared mottle evaluation)
      float mottleFactor = mix(1.0 - uMottleStr, 1.0 + uMottleStr * 1.15, smoothstep(0.24, 0.78, mottle));

      float aoMask = clamp(vAo, 0.24, 1.08);
      vec3 albedo = mix(uCreaseCol, uBaseCol, smoothstep(0.32, 0.96, aoMask));
      albedo *= mix(1.0, mottleFactor, 0.82);

      if (vMat > 0.5) {
        // Tailored piping cord slightly tighter weave
        albedo *= 0.86;
      }

      vec3 keyLight  = vec3(1.03, 1.00, 0.97) * wrapKey * 0.94;
      vec3 fillLight = vec3(0.90, 0.93, 0.98) * wrapFill * 0.40;
      vec3 rimLight  = vec3(0.96, 0.95, 0.94) * wrapRim * 0.22;
      vec3 hemiLight = mix(vec3(0.56, 0.53, 0.50), vec3(0.94, 0.92, 0.89), upHemi) * 0.26;

      vec3 diffuse = albedo * (keyLight + fillLight + rimLight + hemiLight) * aoMask;

      // Charlie / Fresnel Velvet Grazing Sheen
      float fresnel = pow(1.0 - NdotV, uSheenPow);
      float topSheen = pow(clamp(N.y * 0.5 + 0.5, 0.0, 1.0), 1.5);
      float napHighlight = smoothstep(0.24, 0.80, mottle);
      float sheenAmt = (fresnel * 0.72 + topSheen * 0.24 * wrapKey) * uSheenStr * mix(0.62, 1.38, napHighlight) * smoothstep(0.32, 0.95, aoMask);

      vec3 H = normalize(Lkey + V);
      float NdotH = clamp(dot(N, H), 0.0, 1.0);
      float softLobe = pow(NdotH, 7.0) * 0.14 * uSheenStr * napHighlight * aoMask;

      col = diffuse + uSheenCol * (sheenAmt + softLobe);
      col += vec3(0.20, 0.18, 0.16) * albedo * floorBounce * 0.48;
    }

    col = acesFilm(col * 1.04);
    col = pow(col, vec3(1.0 / 2.2));
    fragColor = vec4(col, 1.0);
  }`;

  const SHADOW_VS = `#version 300 es
  precision highp float;
  layout(location = 0) in vec2 aQuad;
  uniform mat4 uMVP;
  uniform float uExtent;
  out vec2 vUv;
  void main() {
    vUv = aQuad * 0.5 + 0.5;
    vec3 p = vec3(aQuad.x * uExtent, 0.002, aQuad.y * uExtent);
    gl_Position = uMVP * vec4(p, 1.0);
  }`;

  const SHADOW_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  uniform sampler2D uShadowTex;
  uniform vec3 uShadowCol;
  uniform float uShadowAlpha;
  out vec4 fragColor;
  void main() {
    float a = texture(uShadowTex, vUv).a;
    vec2 edge = abs(vUv * 2.0 - 1.0);
    float fade = 1.0 - smoothstep(0.76, 0.98, max(edge.x, edge.y));
    fragColor = vec4(uShadowCol, clamp(a * uShadowAlpha * fade, 0.0, 0.92));
  }`;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error('WebGL2 shader error: ' + log);
    }
    return sh;
  }

  function linkProgram(gl, vsSrc, fsSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error('WebGL2 link error: ' + gl.getProgramInfoLog(p));
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return p;
  }

  // Calibrated to exact sampled reference velvet/burgundy tones
  const MODEL_MATERIALS = [
    {
      // 0: Baldu Malam (Deep Midnight Slate-Indigo Crushed Velvet)
      name: 'Baldu Malam',
      baseCol: [0.030, 0.068, 0.168],   // rich slate-midnight indigo matching f_001
      sheenCol: [0.135, 0.205, 0.335],  // dusty slate-blue velvet sheen
      creaseCol: [0.008, 0.018, 0.050], // deep pleat valley occlusion
      sheenPow: 2.35,
      sheenStr: 0.50,
      mottleStr: 0.44,
      weaveScale: 62.0,
      bumpStr: 0.012,
      shadowCol: [0.15, 0.14, 0.13],
      shadowAlpha: 0.56,
      extent: 2.65,
      defaultYaw: -0.42,
      defaultPitch: 0.30,
      camDist: 4.55,
      targetY: 0.36
    },
    {
      // 1: Melodi (Rich Dark Burgundy / Oxblood Matte Velvet-Chenille)
      name: 'Melodi',
      baseCol: [0.068, 0.007, 0.012],   // deep dark oxblood matching f_012 & f_020
      sheenCol: [0.148, 0.024, 0.036],  // soft velvety burgundy rim highlight
      creaseCol: [0.016, 0.001, 0.003], // deep modular seam shadow
      sheenPow: 2.85,
      sheenStr: 0.30,
      mottleStr: 0.12,
      weaveScale: 78.0,
      bumpStr: 0.009,
      shadowCol: [0.17, 0.13, 0.12],
      shadowAlpha: 0.54,
      extent: 2.95,
      defaultYaw: 0.14,
      defaultPitch: 0.28,
      camDist: 5.00,
      targetY: 0.30
    }
  ];

  class SofaStudioGL {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: true,
        depth: true,
        stencil: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true
      });
      if (!this.gl) {
        throw new Error('WebGL2 tidak disokong pada pelayar ini.');
      }

      this.activeModel = 0;
      this.yaw = MODEL_MATERIALS[0].defaultYaw;
      this.pitch = MODEL_MATERIALS[0].defaultPitch;
      this.distScale = 1.0;

      this._initPrograms();
      this._initFloorQuad();
      this.models = [
        this._uploadModel(buildBalduMalamMesh(), MODEL_MATERIALS[0]),
        this._uploadModel(buildMelodiMesh(), MODEL_MATERIALS[1])
      ];

      this.resize();
      this.render();
    }

    _initPrograms() {
      const gl = this.gl;
      this.sofaProg = linkProgram(gl, SOFA_VS, SOFA_FS);
      this.su = {
        uMVP: gl.getUniformLocation(this.sofaProg, 'uMVP'),
        uModel: gl.getUniformLocation(this.sofaProg, 'uModel'),
        uCamPos: gl.getUniformLocation(this.sofaProg, 'uCamPos'),
        uBaseCol: gl.getUniformLocation(this.sofaProg, 'uBaseCol'),
        uSheenCol: gl.getUniformLocation(this.sofaProg, 'uSheenCol'),
        uCreaseCol: gl.getUniformLocation(this.sofaProg, 'uCreaseCol'),
        uSheenPow: gl.getUniformLocation(this.sofaProg, 'uSheenPow'),
        uSheenStr: gl.getUniformLocation(this.sofaProg, 'uSheenStr'),
        uMottleStr: gl.getUniformLocation(this.sofaProg, 'uMottleStr'),
        uWeaveScale: gl.getUniformLocation(this.sofaProg, 'uWeaveScale'),
        uBumpStr: gl.getUniformLocation(this.sofaProg, 'uBumpStr')
      };

      this.shadowProg = linkProgram(gl, SHADOW_VS, SHADOW_FS);
      this.shu = {
        uMVP: gl.getUniformLocation(this.shadowProg, 'uMVP'),
        uExtent: gl.getUniformLocation(this.shadowProg, 'uExtent'),
        uShadowTex: gl.getUniformLocation(this.shadowProg, 'uShadowTex'),
        uShadowCol: gl.getUniformLocation(this.shadowProg, 'uShadowCol'),
        uShadowAlpha: gl.getUniformLocation(this.shadowProg, 'uShadowAlpha')
      };
    }

    _initFloorQuad() {
      const gl = this.gl;
      this.floorVao = gl.createVertexArray();
      gl.bindVertexArray(this.floorVao);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -1, -1,  1, -1,  1,  1,
        -1, -1,  1,  1, -1,  1
      ]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
    }

    _uploadModel(mesh, cfg) {
      const gl = this.gl;
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      const attachBuf = (loc, data, size) => {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      };

      attachBuf(0, mesh.positions, 3);
      attachBuf(1, mesh.normals, 3);
      attachBuf(2, mesh.aos, 1);
      attachBuf(3, mesh.mats, 1);

      const ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
      gl.bindVertexArray(null);

      const shadowCanvas = bakeShadowCanvas(mesh, cfg.extent);
      const shadowTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, shadowTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, shadowCanvas);

      return { vao, indexCount: mesh.indexCount, shadowTex, cfg };
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      this.width = w;
      this.height = h;
    }

    render() {
      const gl = this.gl;
      const m = this.models[this.activeModel];
      const cfg = m.cfg;

      gl.viewport(0, 0, this.width, this.height);
      gl.clearColor(244 / 255, 239 / 255, 232 / 255, 1.0); // #F4EFE8
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const aspect = this.width / Math.max(this.height, 1);
      const portraitBoost = aspect < 1.25 ? lerp(2.72, 1.0, clamp((aspect - 0.44) / 0.81, 0, 1)) : 1.0;
      const dist = cfg.camDist * this.distScale * portraitBoost;

      const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
      const camPos = [
        dist * cp * sy,
        cfg.targetY + dist * sp,
        dist * cp * cy
      ];
      const target = [0, cfg.targetY, 0.04];

      const proj = mat4Perspective(34 * Math.PI / 180, aspect, 0.1, 30.0);
      const view = mat4LookAt(camPos, target, [0, 1, 0]);
      const vp = mat4Mul(proj, view);
      const ident = new Float32Array([
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        0, 0, 0, 1
      ]);

      // 1. Seamless baked multi-scale ground contact shadow
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(false);

      gl.useProgram(this.shadowProg);
      gl.bindVertexArray(this.floorVao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, m.shadowTex);
      gl.uniformMatrix4fv(this.shu.uMVP, false, vp);
      gl.uniform1f(this.shu.uExtent, cfg.extent);
      gl.uniform1i(this.shu.uShadowTex, 0);
      gl.uniform3fv(this.shu.uShadowCol, cfg.shadowCol);
      gl.uniform1f(this.shu.uShadowAlpha, cfg.shadowAlpha);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // 2. Sculpted 3D sofa mesh (strictly outward CCW winding)
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);

      gl.useProgram(this.sofaProg);
      gl.bindVertexArray(m.vao);
      gl.uniformMatrix4fv(this.su.uMVP, false, vp);
      gl.uniformMatrix4fv(this.su.uModel, false, ident);
      gl.uniform3fv(this.su.uCamPos, camPos);
      gl.uniform3fv(this.su.uBaseCol, cfg.baseCol);
      gl.uniform3fv(this.su.uSheenCol, cfg.sheenCol);
      gl.uniform3fv(this.su.uCreaseCol, cfg.creaseCol);
      gl.uniform1f(this.su.uSheenPow, cfg.sheenPow);
      gl.uniform1f(this.su.uSheenStr, cfg.sheenStr);
      gl.uniform1f(this.su.uMottleStr, cfg.mottleStr);
      gl.uniform1f(this.su.uWeaveScale, cfg.weaveScale);
      gl.uniform1f(this.su.uBumpStr, cfg.bumpStr);
      gl.drawElements(gl.TRIANGLES, m.indexCount, gl.UNSIGNED_INT, 0);

      gl.bindVertexArray(null);
      gl.disable(gl.CULL_FACE);
    }
  }

  window.SofaStudioGL = SofaStudioGL;
  window.SOFA_MODELS = MODEL_MATERIALS;
})();
