/* Rangkai 1 — Pure WebGL2 3D Glossy Iridescent Rainbow Tubes Engine */
(function () {
  'use strict';

  const VS = `#version 300 es
  precision highp float;
  in vec3 aPos;
  in vec3 aNorm;
  in float aU;
  uniform mat4 uProj;
  uniform mat4 uView;
  out vec3 vNorm;
  out vec3 vViewPos;
  out float vU;
  void main() {
    vec4 vp = uView * vec4(aPos, 1.0);
    vViewPos = vp.xyz;
    vNorm = mat3(uView) * aNorm;
    vU = aU;
    gl_Position = uProj * vp;
  }`;

  const FS = `#version 300 es
  precision highp float;
  in vec3 vNorm;
  in vec3 vViewPos;
  in float vU;
  uniform float uPaletteMode;
  uniform float uHueShift;
  uniform float uAlpha;
  out vec4 fragColor;

  vec3 paletteLeft(float t) {
    t = clamp(t, 0.0, 1.0);
    vec3 c0 = vec3(0.08, 0.34, 1.00); // electric cobalt blue
    vec3 c1 = vec3(0.26, 0.22, 0.99); // royal blue-indigo
    vec3 c2 = vec3(0.56, 0.12, 0.98); // vivid violet
    vec3 c3 = vec3(0.98, 0.11, 0.62); // hot magenta
    vec3 c4 = vec3(1.00, 0.36, 0.05); // vivid coral orange
    vec3 c5 = vec3(0.05, 0.84, 0.44); // emerald green
    vec3 c6 = vec3(0.00, 0.78, 0.86); // bright cyan
    float s = t * 6.0;
    int idx = int(floor(s));
    float f = fract(s);
    f = f * f * (3.0 - 2.0 * f);
    if (idx == 0) return mix(c0, c1, f);
    if (idx == 1) return mix(c1, c2, f);
    if (idx == 2) return mix(c2, c3, f);
    if (idx == 3) return mix(c3, c4, f);
    if (idx == 4) return mix(c4, c5, f);
    return mix(c5, c6, f);
  }

  vec3 paletteRight(float t) {
    t = fract(t);
    vec3 c0 = vec3(0.62, 0.94, 0.04); // acid lime
    vec3 c1 = vec3(0.02, 0.82, 0.43); // emerald green
    vec3 c2 = vec3(1.00, 0.14, 0.42); // raspberry pink
    vec3 c3 = vec3(1.00, 0.43, 0.02); // tangerine orange
    vec3 c4 = vec3(1.00, 0.88, 0.05); // bright yellow
    vec3 c5 = vec3(0.03, 0.84, 0.62); // mint turquoise
    float s = t * 5.0;
    int idx = int(floor(s));
    float f = fract(s);
    f = f * f * (3.0 - 2.0 * f);
    if (idx == 0) return mix(c0, c1, f);
    if (idx == 1) return mix(c1, c2, f);
    if (idx == 2) return mix(c2, c3, f);
    if (idx == 3) return mix(c3, c4, f);
    return mix(c4, c5, f);
  }

  void main() {
    vec3 N = normalize(vNorm);
    vec3 V = normalize(-vViewPos);
    if (dot(N, V) < 0.0) N = -N;

    float uCoord = vU + uHueShift;
    vec3 base = uPaletteMode < 0.5 ? paletteLeft(uCoord) : paletteRight(uCoord);

    // Studio 3-point glossy vinyl / inflated balloon shading
    vec3 L1 = normalize(vec3(-0.45, 0.72, 0.85));
    vec3 L2 = normalize(vec3(0.65, 0.35, 0.68));
    vec3 L3 = normalize(vec3(0.0, -0.85, 0.45));

    float ndl1 = max(dot(N, L1), 0.0);
    float ndl2 = max(dot(N, L2), 0.0);
    float ndl3 = max(dot(N, L3), 0.0);

    // Rich wrapped diffuse so dark side keeps saturated color instead of muddy black
    float wrap1 = clamp((dot(N, L1) + 0.45) / 1.45, 0.0, 1.0);
    float wrap2 = clamp((dot(N, L2) + 0.35) / 1.35, 0.0, 1.0);

    // Crisp dual specular clearcoat streaks (matching inflatable vinyl sheen in reference)
    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);
    float specBroad = pow(max(dot(N, H1), 0.0), 22.0) * 0.42;
    float specSharp = pow(max(dot(N, H1), 0.0), 96.0) * 0.65;
    float specFill  = pow(max(dot(N, H2), 0.0), 40.0) * 0.24;

    // Soft studio fresnel rim
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.8);

    // Deepen shadow side with subtle saturation boost
    vec3 darkTint = base * base * 0.52;
    vec3 lit = mix(darkTint, base * 1.08, clamp(wrap1 * 0.78 + wrap2 * 0.30 + ndl3 * 0.16, 0.0, 1.0));
    lit += vec3(1.0, 0.99, 0.97) * (specBroad + specSharp + specFill);
    lit += mix(base, vec3(1.0), 0.55) * fres * 0.28;

    // Subtle tone-map to keep highlights creamy white
    lit = lit / (vec3(1.0) + lit * 0.14);
    fragColor = vec4(lit, uAlpha);
  }`;

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(s));
    }
    return s;
  }

  function makeProgram(gl, vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(p));
    }
    return p;
  }

  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1 / Math.tan(fovRad * 0.5);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, (2 * far * near) * nf, 0
    ]);
  }

  function mat4Translate(x, y, z) {
    return new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      x, y, z, 1
    ]);
  }

  // Vector helpers
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
  const norm = (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const lerp3 = (a, b, t) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t
  ];

  // Catmull-Rom spline evaluator
  function evalSpline(pts, u) {
    const n = pts.length - 1;
    const s = Math.max(0, Math.min(n - 0.0001, u * n));
    const i = Math.floor(s);
    const t = s - i;
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[Math.min(n, i + 1)];
    const p3 = pts[Math.min(n, i + 2)];
    const t2 = t * t, t3 = t2 * t;
    const out = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      out[k] = 0.5 * (
        (2 * p1[k]) +
        (-p0[k] + p2[k]) * t +
        (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
        (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3
      );
    }
    return out;
  }

  // Parallel-transport tube mesh generator with rounded hemispherical caps
  const SEGS = 128;
  const RADIAL = 24;
  const CAP_RINGS = 5;
  const TOTAL_RINGS = SEGS + 1 + CAP_RINGS * 2;
  const VERT_COUNT = TOTAL_RINGS * (RADIAL + 1);

  function buildIndices() {
    const idx = [];
    const stride = RADIAL + 1;
    for (let r = 0; r < TOTAL_RINGS - 1; r++) {
      for (let j = 0; j < RADIAL; j++) {
        const a = r * stride + j;
        const b = (r + 1) * stride + j;
        const c = (r + 1) * stride + j + 1;
        const d = r * stride + j + 1;
        idx.push(a, b, d, b, c, d);
      }
    }
    return new Uint16Array(idx);
  }

  function fillTubeGeometry(pts, radius, posArr, normArr, uArr) {
    const centers = new Array(SEGS + 1);
    const tangents = new Array(SEGS + 1);
    for (let i = 0; i <= SEGS; i++) {
      centers[i] = evalSpline(pts, i / SEGS);
    }
    for (let i = 0; i <= SEGS; i++) {
      const prev = centers[Math.max(0, i - 1)];
      const next = centers[Math.min(SEGS, i + 1)];
      tangents[i] = norm(sub(next, prev));
    }

    // Bishop parallel transport frame (zero twist)
    const normals = new Array(SEGS + 1);
    const binormals = new Array(SEGS + 1);
    let ref = Math.abs(tangents[0][2]) < 0.9 ? [0, 0, 1] : [0, 1, 0];
    normals[0] = norm(cross(tangents[0], ref));
    binormals[0] = norm(cross(tangents[0], normals[0]));

    for (let i = 1; i <= SEGS; i++) {
      const axis = cross(tangents[i - 1], tangents[i]);
      const axisLen = Math.hypot(axis[0], axis[1], axis[2]);
      if (axisLen > 1e-5) {
        const k = mul(axis, 1 / axisLen);
        const cosA = Math.max(-1, Math.min(1, dot(tangents[i - 1], tangents[i])));
        const ang = Math.acos(cosA);
        const s = Math.sin(ang), c = Math.cos(ang);
        const v = normals[i - 1];
        const kxv = cross(k, v);
        const kdv = dot(k, v);
        normals[i] = norm([
          v[0] * c + kxv[0] * s + k[0] * kdv * (1 - c),
          v[1] * c + kxv[1] * s + k[1] * kdv * (1 - c),
          v[2] * c + kxv[2] * s + k[2] * kdv * (1 - c)
        ]);
      } else {
        normals[i] = normals[i - 1];
      }
      binormals[i] = norm(cross(tangents[i], normals[i]));
    }

    let vp = 0, up = 0;
    const writeRing = (center, N, B, T, rScale, tOffset, uVal) => {
      for (let j = 0; j <= RADIAL; j++) {
        const phi = (j / RADIAL) * Math.PI * 2;
        const cp = Math.cos(phi), sp = Math.sin(phi);
        const radialDir = add(mul(N, cp), mul(B, sp));
        const nrm = norm(add(mul(radialDir, rScale), mul(T, tOffset)));
        const px = center[0] + radialDir[0] * radius * rScale + T[0] * radius * tOffset;
        const py = center[1] + radialDir[1] * radius * rScale + T[1] * radius * tOffset;
        const pz = center[2] + radialDir[2] * radius * rScale + T[2] * radius * tOffset;
        posArr[vp] = px; posArr[vp + 1] = py; posArr[vp + 2] = pz;
        normArr[vp] = nrm[0]; normArr[vp + 1] = nrm[1]; normArr[vp + 2] = nrm[2];
        vp += 3;
        uArr[up++] = uVal;
      }
    };

    // Start hemispherical cap
    for (let c = CAP_RINGS; c >= 1; c--) {
      const ang = (c / CAP_RINGS) * (Math.PI * 0.5);
      writeRing(centers[0], normals[0], binormals[0], tangents[0], Math.cos(ang), -Math.sin(ang), 0);
    }
    // Main tube body
    for (let i = 0; i <= SEGS; i++) {
      writeRing(centers[i], normals[i], binormals[i], tangents[i], 1.0, 0.0, i / SEGS);
    }
    // End hemispherical cap
    for (let c = 1; c <= CAP_RINGS; c++) {
      const ang = (c / CAP_RINGS) * (Math.PI * 0.5);
      writeRing(centers[SEGS], normals[SEGS], binormals[SEGS], tangents[SEGS], Math.cos(ang), Math.sin(ang), 1);
    }
  }

  // Control point poses matching reference frames f_001 -> f_003 -> f_008 -> f_009
  // Pose 0: Hero composition (f_003 — crisp blue->violet->magenta S-loop cleanly framing left edge)
  const LEFT_HERO = [
    [-7.1,  0.5, -1.0],
    [-4.9,  1.80, 0.55],
    [-3.55, 1.40, 1.00],
    [-4.10, 0.15, -0.35],
    [-4.95,-0.25, 0.65],
    [-3.70,-1.55, 1.10],
    [-4.45,-3.10, 0.15],
    [-6.2, -4.15,-0.80]
  ];
  const RIGHT_HERO = [
    [ 2.95, 4.10, 0.10],
    [ 3.65, 2.25, 0.55],
    [ 5.25, 1.45,-0.25],
    [ 3.95, 0.90, 1.25],
    [ 4.75,-0.35, 1.05],
    [ 5.95,-1.00,-0.30],
    [ 3.55,-1.70, 0.75],
    [ 2.95,-3.40,-0.15],
    [ 4.75,-4.10, 0.45]
  ];

  // Pose 1: How it reasons mid-scroll (f_008)
  const LEFT_REASONS = [
    [-5.4,  3.50,-0.20],
    [-3.65, 2.15, 0.95],
    [-4.80, 0.75, 0.40],
    [-5.10,-0.40,-0.35],
    [-3.45,-1.35, 0.55],
    [-1.45,-2.05, 0.95],
    [-0.55,-3.25, 0.45],
    [-1.25,-4.70,-0.40]
  ];
  const RIGHT_REASONS = [
    [ 2.40, 3.80, 0.10],
    [ 4.55, 2.60,-0.15],
    [ 4.95, 1.05, 0.50],
    [ 3.45, 0.95, 1.15],
    [ 2.95,-0.45, 0.85],
    [ 1.35,-1.45, 1.05],
    [ 0.15,-2.85, 0.65],
    [-0.45,-4.50,-0.20],
    [ 1.10,-5.30,-0.50]
  ];

  // Pose 2: Portal convergence kiss (f_009)
  const LEFT_PORTAL = [
    [-4.9,  3.60, 0.25],
    [-3.7,  2.25, 0.95],
    [-4.5,  0.45, 0.35],
    [-3.65,-0.55, 0.55],
    [-1.75,-0.95, 0.85],
    [-0.45,-1.75, 0.65],
    [-0.75,-3.45, 0.35],
    [-1.50,-4.95,-0.30]
  ];
  const RIGHT_PORTAL = [
    [ 3.6,  3.90, 0.10],
    [ 4.6,  2.15, 0.45],
    [ 3.35, 1.45, 0.95],
    [ 2.95, 0.30, 0.85],
    [ 1.55,-0.65, 1.05],
    [ 0.10,-1.55, 1.20],
    [-0.15,-3.10, 0.80],
    [ 0.65,-4.75, 0.15],
    [ 2.10,-5.40,-0.40]
  ];

  function createTubesRenderer(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return { resize() {}, render() {} };

    const prog = makeProgram(gl, VS, FS);
    const locPos = gl.getAttribLocation(prog, 'aPos');
    const locNorm = gl.getAttribLocation(prog, 'aNorm');
    const locU = gl.getAttribLocation(prog, 'aU');
    const uProj = gl.getUniformLocation(prog, 'uProj');
    const uView = gl.getUniformLocation(prog, 'uView');
    const uPaletteMode = gl.getUniformLocation(prog, 'uPaletteMode');
    const uHueShift = gl.getUniformLocation(prog, 'uHueShift');
    const uAlpha = gl.getUniformLocation(prog, 'uAlpha');

    const indices = buildIndices();
    const posArr = new Float32Array(VERT_COUNT * 3);
    const normArr = new Float32Array(VERT_COUNT * 3);
    const uArr = new Float32Array(VERT_COUNT);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const bPos = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bPos);
    gl.bufferData(gl.ARRAY_BUFFER, posArr.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, 0, 0);

    const bNorm = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bNorm);
    gl.bufferData(gl.ARRAY_BUFFER, normArr.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(locNorm);
    gl.vertexAttribPointer(locNorm, 3, gl.FLOAT, false, 0, 0);

    const bU = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bU);
    gl.bufferData(gl.ARRAY_BUFFER, uArr.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(locU);
    gl.vertexAttribPointer(locU, 1, gl.FLOAT, false, 0, 0);

    const bIdx = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    let width = 1, height = 1;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
    }

    function morphPts(a, b, t, wobbleTime, side, introSlide, scaleX) {
      return a.map((pa, i) => {
        const pb = b[i];
        const p = lerp3(pa, pb, t);
        const phase = wobbleTime * 1.15 + i * 0.72 + side * 1.9;
        const wx = Math.sin(phase) * 0.085;
        const wy = Math.cos(phase * 0.85) * 0.095;
        const wz = Math.sin(phase * 0.65) * 0.08;
        return [
          (p[0] + wx) * scaleX + introSlide * side,
          p[1] + wy,
          p[2] + wz
        ];
      });
    }

    function drawTube(pts, radius, paletteMode, hueShift, alpha) {
      fillTubeGeometry(pts, radius, posArr, normArr, uArr);
      gl.bindBuffer(gl.ARRAY_BUFFER, bPos);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, posArr);
      gl.bindBuffer(gl.ARRAY_BUFFER, bNorm);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, normArr);
      gl.bindBuffer(gl.ARRAY_BUFFER, bU);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, uArr);

      gl.uniform1f(uPaletteMode, paletteMode);
      gl.uniform1f(uHueShift, hueShift);
      gl.uniform1f(uAlpha, alpha);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    }

    function render(state) {
      const { scrollP, introP, time, alpha } = state;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (alpha <= 0.01) return;

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      const aspect = width / Math.max(height, 1);
      const isNarrow = aspect < 1.05;
      const fov = isNarrow ? 54 * Math.PI / 180 : 40 * Math.PI / 180;
      const camZ = isNarrow ? 10.6 : 8.5;
      const scaleX = isNarrow ? 0.72 : Math.min(1.06, Math.max(0.86, aspect / 1.65));

      const proj = mat4Perspective(fov, aspect, 0.5, 40.0);
      const view = mat4Translate(0, 0, -camZ);

      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniformMatrix4fv(uProj, false, proj);
      gl.uniformMatrix4fv(uView, false, view);

      // Intro swoop (0 -> 1): tubes glide smoothly from edges into Hero frame
      const introEase = 1 - Math.pow(1 - Math.max(0, Math.min(1, introP)), 3);
      const introSlide = (1 - introEase) * 2.2;

      let leftPts, rightPts, radius;
      if (scrollP <= 0.62) {
        const u = Math.max(0, Math.min(1, scrollP / 0.62));
        const su = u * u * (3 - 2 * u);
        leftPts = morphPts(LEFT_HERO, LEFT_REASONS, su, time, -1, introSlide, scaleX);
        rightPts = morphPts(RIGHT_HERO, RIGHT_REASONS, su, time, 1, introSlide, scaleX);
        radius = isNarrow ? 0.62 : (0.88 - su * 0.14);
      } else {
        const u = Math.max(0, Math.min(1, (scrollP - 0.62) / 0.38));
        const su = u * u * (3 - 2 * u);
        leftPts = morphPts(LEFT_REASONS, LEFT_PORTAL, su, time, -1, 0, scaleX);
        rightPts = morphPts(RIGHT_REASONS, RIGHT_PORTAL, su, time, 1, 0, scaleX);
        radius = isNarrow ? 0.56 : (0.74 - su * 0.04);
      }

      // Left tube starts blue->violet->magenta in Hero, shifts smoothly into orange->green->cyan during Reasons/Portal
      const leftHueShift = -0.36 + scrollP * 0.48 + time * 0.01;
      const rightHueShift = scrollP * 0.24 + time * 0.014;
      drawTube(leftPts, radius, 0.0, leftHueShift, alpha);
      drawTube(rightPts, radius, 1.0, rightHueShift, alpha);
    }

    resize();
    return { resize, render };
  }

  window.createRangkaiTubes = createTubesRenderer;
})();
