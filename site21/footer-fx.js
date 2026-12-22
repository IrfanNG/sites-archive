/* Rangkai 1 — Pure WebGL2 Bar-Zoom Halftone Wipe & Fluid Dot-Matrix AI Footer Shader */
(function () {
  'use strict';

  const VS = `#version 300 es
  precision highp float;
  const vec2 POS[4] = vec2[4](
    vec2(-1.0, -1.0), vec2(1.0, -1.0),
    vec2(-1.0,  1.0), vec2(1.0,  1.0)
  );
  out vec2 vUv;
  void main() {
    vec2 p = POS[gl_VertexID];
    vUv = p * 0.5 + 0.5;
    gl_Position = vec4(p, 0.0, 1.0);
  }`;

  const FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  uniform vec2 uRes;
  uniform float uTime;
  uniform float uProg;      // 0..1 scroll progress through footer transition
  uniform sampler2D uTextTex;
  out vec4 fragColor;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  // Vivid organic silk-flame fluid shader (orange, crimson, royal blue, warm gold — matching f_020)
  vec3 fluidSilk(vec2 uv, float t) {
    vec2 p = (uv - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0) * 1.45;
    // Domain-warped organic folds
    vec2 q = vec2(
      fbm(p + vec2(0.0, 0.0) + t * 0.14),
      fbm(p + vec2(4.2, 1.8) - t * 0.11)
    );
    vec2 r = vec2(
      fbm(p + 2.6 * q + vec2(1.7, 9.2) + t * 0.09),
      fbm(p + 2.6 * q + vec2(8.3, 2.8) - t * 0.08)
    );
    float f = fbm(p + 2.1 * r);

    // Rich directional silk palette matching reference f_020
    vec3 cGold   = vec3(0.99, 0.64, 0.05);
    vec3 cOrange = vec3(0.95, 0.30, 0.04);
    vec3 cCrim   = vec3(0.84, 0.10, 0.24);
    vec3 cDark   = vec3(0.24, 0.03, 0.08);
    vec3 cBlue   = vec3(0.23, 0.31, 0.86);
    vec3 cViolet = vec3(0.42, 0.22, 0.78);

    // Spatial bias: warm gold/orange on top-left, crimson folds in middle, royal blue wash top-right
    float diag = clamp((uv.x * 0.95 + uv.y * 0.62) - 0.35 + (f - 0.5) * 0.75, 0.0, 1.0);
    vec3 warm = mix(cGold, cOrange, smoothstep(0.12, 0.58, f + r.x * 0.25));
    warm = mix(warm, cCrim, smoothstep(0.35, 0.82, r.y * 0.95 + (1.0 - uv.y) * 0.35));

    // Deep dark crease bottom-left for depth
    float crease = smoothstep(0.58, 0.08, uv.x + uv.y * 1.15) * smoothstep(0.35, 0.85, q.x);
    warm = mix(warm, cDark, crease * 0.72);

    // Vivid royal blue / indigo wave sweeping top-right (signature detail in f_020)
    float blueMask = smoothstep(0.46, 0.92, diag) * smoothstep(0.18, 0.72, uv.y + (q.y - 0.5) * 0.45);
    vec3 cool = mix(cViolet, cBlue, smoothstep(0.2, 0.8, q.y));
    vec3 col = mix(warm, cool, blueMask * 0.92);

    // Soft silk specular ridge highlight
    float ridge = smoothstep(0.54, 0.78, f) * (1.0 - smoothstep(0.78, 0.96, f));
    col += vec3(0.18, 0.11, 0.04) * ridge;
    return clamp(col, 0.0, 1.0);
  }

  // Glossy 3D pill bar signed distance + shading (used for the dramatic bar-zoom morph in f_016)
  vec4 renderGlossyBar(vec2 uv, vec2 center, vec2 halfSize, int isWarm) {
    vec2 d = abs(uv - center) - halfSize;
    float r = halfSize.y;
    vec2 q = abs(uv - center) - vec2(max(0.0, halfSize.x - r), 0.0);
    float sdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    float aa = 1.5 / max(uRes.y, 1.0);
    float mask = 1.0 - smoothstep(-aa, aa, sdf);
    if (mask <= 0.001) return vec4(0.0);

    float tx = clamp((uv.x - (center.x - halfSize.x)) / max(2.0 * halfSize.x, 0.001), 0.0, 1.0);
    float ty = clamp((uv.y - (center.y - halfSize.y)) / max(2.0 * halfSize.y, 0.001), 0.0, 1.0);
    // Cylindrical normal z & y
    float ny = (ty - 0.5) * 2.0;
    float nz = sqrt(max(0.05, 1.0 - ny * ny));

    vec3 grad;
    if (isWarm == 0) {
      vec3 a = vec3(0.22, 0.28, 1.00);
      vec3 b = vec3(0.05, 0.66, 0.98);
      vec3 c = vec3(0.08, 0.88, 0.78);
      grad = tx < 0.55 ? mix(a, b, tx / 0.55) : mix(b, c, (tx - 0.55) / 0.45);
    } else {
      vec3 a = vec3(1.00, 0.88, 0.08);
      vec3 b = vec3(1.00, 0.46, 0.05);
      vec3 c = vec3(1.00, 0.14, 0.56);
      grad = tx < 0.48 ? mix(a, b, tx / 0.48) : mix(b, c, (tx - 0.48) / 0.52);
    }

    // Glossy cylindrical highlight band along top + deep shadow underneath
    float spec = pow(max(0.0, nz * 0.72 + ny * 0.69), 14.0) * 0.58;
    float rim = smoothstep(0.62, 0.88, ty) * (1.0 - smoothstep(0.88, 0.99, ty)) * 0.42;
    float shade = mix(0.56, 1.10, smoothstep(-0.95, 0.65, ny));
    vec3 col = grad * shade + vec3(1.0) * (spec + rim);
    return vec4(clamp(col, 0.0, 1.0), mask);
  }

  void main() {
    vec2 uv = vUv;
    vec3 darkBg = vec3(0.043, 0.047, 0.051); // #0b0c0d

    // Phase timings matching reference 07.2s -> 09.6s:
    // zoomP: 0..1 over uProg 0.00..0.38
    float zoomP = smoothstep(0.0, 0.38, uProg);
    float zoomEase = zoomP * zoomP * (3.0 - 2.0 * zoomP);

    // Two glossy 3D bars zoom from calculator scale into giant full-screen horizontal bands
    vec2 topCenter = mix(vec2(0.65, 0.64), vec2(0.48, 0.76), zoomEase);
    vec2 topHalf   = mix(vec2(0.18, 0.024), vec2(0.68, 0.24), zoomEase);
    vec2 botCenter = mix(vec2(0.67, 0.44), vec2(0.50, 0.28), zoomEase);
    vec2 botHalf   = mix(vec2(0.20, 0.024), vec2(0.70, 0.24), zoomEase);

    vec4 bTop = renderGlossyBar(uv, topCenter, topHalf, 0);
    vec4 bBot = renderGlossyBar(uv, botCenter, botHalf, 1);

    vec3 barsScene = darkBg;
    barsScene = mix(barsScene, bTop.rgb, bTop.a);
    barsScene = mix(barsScene, bBot.rgb, bBot.a);

    // Fluid silk destination canvas
    vec3 fluid = fluidSilk(uv, uTime);

    // Phase B: Sweeping halftone dot-matrix wipe (f_016) over uProg 0.22..0.62
    float wipeP = smoothstep(0.20, 0.62, uProg);
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 htGrid = vec2(58.0, floor(58.0 / max(aspect, 0.6)));
    vec2 htCell = fract(uv * htGrid) - 0.5;
    float htDist = length(htCell);

    // Wipe wave travels smoothly from right-to-left (revealing fluid inside growing halftone dots)
    float wipeField = clamp(((1.0 - uv.x) * 0.72 + (1.0 - uv.y) * 0.20) + (wipeP * 1.48 - 0.36), 0.0, 1.0);
    float wipeDotR = wipeField * 0.78;
    float wipeMask = 1.0 - smoothstep(wipeDotR - 0.04, wipeDotR + 0.04, htDist);
    // Once wipeP approaches 1, cleanly settle to 100% fluid
    wipeMask = max(wipeMask, smoothstep(0.56, 0.64, uProg));

    vec3 col = mix(barsScene, fluid, wipeMask);

    // Phase C: Iconic Dot-Matrix Typography Grid ("Kecerdasan / Buatan", matching f_020)
    float textReveal = smoothstep(0.46, 0.84, uProg);
    if (textReveal > 0.001) {
      float cols = uRes.x < 640.0 ? 64.0 : 108.0;
      float rows = floor(cols / max(aspect, 0.65));
      vec2 grid = vec2(cols, rows);
      vec2 cellId = floor(uv * grid);
      vec2 cellUv = (cellId + 0.5) / grid;
      vec2 local = fract(uv * grid) - 0.5;
      float d = length(local);

      // Left-to-right staggered dot-matrix reveal wave (matching 08.0s -> 08.6s in video)
      float wave = smoothstep(0.0, 0.28, textReveal * 1.28 - cellUv.x * 0.92 + (hash(cellId) - 0.5) * 0.06);

      // Sample crisp text mask from offscreen canvas texture (flip Y for WebGL texture coords)
      float txtSample = texture(uTextTex, vec2(cellUv.x, 1.0 - cellUv.y)).a;
      float isLetter = smoothstep(0.32, 0.62, txtSample);

      // Background subtle halftone dot matrix across entire card + crisp larger white dots for letters
      float bgDotR = mix(0.11, 0.22, smoothstep(0.0, 1.0, (1.0 - abs(cellUv.y - 0.5) * 2.0)));
      float bgDot = (1.0 - smoothstep(bgDotR - 0.05, bgDotR + 0.05, d)) * 0.44 * wave;

      float letterDotR = 0.43 * wave;
      float letterDot = (1.0 - smoothstep(letterDotR - 0.05, letterDotR + 0.05, d)) * isLetter * wave;

      // Blend white LED/halftone dots over fluid silk
      col = mix(col, vec3(1.0, 0.99, 0.98), clamp(bgDot + letterDot * 0.98, 0.0, 1.0));
    }

    fragColor = vec4(col, 1.0);
  }`;

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function buildTextCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const narrow = w < h * 1.1;
    const fz = narrow ? Math.round(w * 0.155) : Math.round(Math.min(w * 0.148, h * 0.305));
    ctx.font = `700 ${fz}px Inter, -apple-system, BlinkMacSystemFont, sans-serif`;

    // Two bold centered lines matching "Artificial / Intelligence" proportions in f_020
    const lineGap = fz * 1.06;
    ctx.fillText('Kecerdasan', w * 0.5, h * 0.5 - lineGap * 0.50);
    ctx.fillText('Buatan',     w * 0.5, h * 0.5 + lineGap * 0.50);
    return c;
  }

  function createFooterFx(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) return { resize() {}, render() {}, refreshText() {} };

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uProg = gl.getUniformLocation(prog, 'uProg');
    const uTextTex = gl.getUniformLocation(prog, 'uTextTex');

    const vao = gl.createVertexArray();
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    let width = 1, height = 1;

    function refreshText() {
      const tw = Math.max(512, Math.min(1600, width));
      const th = Math.max(320, Math.min(1000, height));
      const tc = buildTextCanvas(tw, th);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc);
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        refreshText();
      }
      gl.viewport(0, 0, width, height);
    }

    function render(progVal, timeVal) {
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(uTextTex, 0);
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, timeVal);
      gl.uniform1f(uProg, progVal);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    resize();
    return { resize, render, refreshText };
  }

  window.createRangkaiFooterFx = createFooterFx;
})();
