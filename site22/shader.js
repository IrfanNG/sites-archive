// Pure WebGL2 Halftone Particle Reveal Shader (zero external dependencies)
// Renders each studio product photo as a crisp 6px monochrome halftone dot-matrix
// silhouette on a spotless #E4DFD8 stage at rest, and dissolves into the razor-sharp
// full-color photograph via a cursor-originated radial wavefront with particle deflection
// and circle -> rounded-square -> photo morphing.

(function () {
  'use strict';

  const VERT_SRC = `#version 300 es
  precision highp float;
  const vec2 POS[3] = vec2[3](
    vec2(-1.0, -1.0),
    vec2( 3.0, -1.0),
    vec2(-1.0,  3.0)
  );
  out vec2 vUv;
  void main() {
    vec2 p = POS[gl_VertexID];
    vUv = p * 0.5 + 0.5;
    gl_Position = vec4(p, 0.0, 1.0);
  }`;

  const FRAG_SRC = `#version 300 es
  precision highp float;

  in vec2 vUv;
  out vec4 fragColor;

  uniform sampler2D uTex;
  uniform vec2 uRes;          // canvas physical pixel dimensions
  uniform float uCellPx;      // dot pitch in physical pixels (6.0 * dpr)
  uniform float uProgress;    // 0.0 (halftone rest) .. 1.0 (full crisp photo)
  uniform vec2 uOrigin;       // cursor entry / wave origin UV (0..1, y=0 top)
  uniform vec2 uCursor;       // live cursor UV (0..1, y=0 top)
  uniform float uCursorAmp;   // subtle local cursor ripple amplitude
  uniform vec3 uBgTop;        // sampled top-border studio backdrop RGB
  uniform vec3 uBgBot;        // sampled bottom-border studio backdrop RGB
  uniform vec3 uRestStage;    // rest halftone stage RGB (#E4DFD8)
  uniform vec2 uThresh;       // (low, high) bg subtraction thresholds
  uniform float uInkGain;     // per-product silhouette dot contrast gain
  uniform float uInkBias;     // per-product minimum dot weight on bright fg
  uniform float uInkGamma;    // per-product darkness curve gamma
  uniform float uMaxDot;      // max rest dot radius (0..0.45)

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  // Compute radial wavefront progress at a given UV point (y=0 top)
  float waveProgressAt(vec2 uvTop, float aspect, float seed) {
    vec2 delta = (uvTop - uOrigin) * vec2(aspect, 1.0);
    float dist = length(delta);
    // Max corner-to-corner distance on 340x412 card is ~1.30
    float band = 0.58;
    float waveR = mix(-0.38, 1.76, uProgress);
    float jitter = (seed - 0.5) * 0.075;
    return smoothstep(0.0, 1.0, (waveR - dist + jitter) / band + 0.5);
  }

  void main() {
    // Convert GL vUv (bottom-left) to top-left UV for image & pointer alignment
    vec2 uvTop = vec2(vUv.x, 1.0 - vUv.y);
    float aspect = uRes.x / max(uRes.y, 1.0);

    // Subtle radial particle displacement along the active wavefront
    vec2 fragPx = uvTop * uRes;
    vec2 rawCell = floor(fragPx / uCellPx);
    vec2 rawCenterUv = (rawCell + 0.5) * uCellPx / uRes;
    float rawSeed = hash12(rawCell);
    float rawLocalP = waveProgressAt(rawCenterUv, aspect, rawSeed);
    float waveBand = sin(rawLocalP * 3.14159265);

    vec2 fromOrigin = (uvTop - uOrigin) * vec2(aspect, 1.0);
    float dOrigin = max(length(fromOrigin), 0.001);
    vec2 dirOrigin = fromOrigin / dOrigin;

    vec2 fromCursor = (uvTop - uCursor) * vec2(aspect, 1.0);
    float dCursor = length(fromCursor);
    float cursorInfluence = exp(-dCursor * dCursor * 14.0) * uCursorAmp * waveBand;
    vec2 dirCursor = fromCursor / max(dCursor, 0.001);

    // Tactile particle wave deflection only during mid-transition (strictly 0 at rest & revealed!)
    vec2 deflectPx = (dirOrigin * waveBand * 3.4 + dirCursor * cursorInfluence * 4.8) * (uCellPx / 6.0);
    vec2 warpedPx = fragPx - deflectPx;

    vec2 cellIdx = floor(warpedPx / uCellPx);
    vec2 cellLocal = fract(warpedPx / uCellPx) - 0.5; // [-0.5 .. +0.5]
    vec2 cellUv = clamp((cellIdx + 0.5) * uCellPx / uRes, 0.001, 0.999);
    float seed = hash12(cellIdx);

    // Local reveal progress for this cell
    float localP = waveProgressAt(cellUv, aspect, seed);

    // Sample texture at cell center (4-tap box filter for stable crisp dots)
    vec2 texel = (uCellPx * 0.26) / uRes;
    vec3 c0 = texture(uTex, cellUv).rgb;
    vec3 c1 = texture(uTex, clamp(cellUv + vec2( texel.x,  texel.y), 0.0, 1.0)).rgb;
    vec3 c2 = texture(uTex, clamp(cellUv + vec2(-texel.x, -texel.y), 0.0, 1.0)).rgb;
    vec3 c3 = texture(uTex, clamp(cellUv + vec2( texel.x, -texel.y), 0.0, 1.0)).rgb;
    vec3 c4 = texture(uTex, clamp(cellUv + vec2(-texel.x,  texel.y), 0.0, 1.0)).rgb;
    vec3 cellCol = (c0 * 2.0 + c1 + c2 + c3 + c4) / 6.0;

    // Sample full-res photo for revealed state
    vec3 fullCol = texture(uTex, clamp(uvTop, 0.0, 1.0)).rgb;

    // Vertical studio gradient backdrop reference (eliminates subtle studio floor gradient dots)
    vec3 localBg = mix(uBgTop, uBgBot, smoothstep(0.55, 0.96, cellUv.y));
    vec3 bgDelta = cellCol - localBg;
    float bgDist = length(bgDelta);
    float fgMask = smoothstep(uThresh.x, uThresh.y, bgDist);

    // Local contrast/edge boost so white knit shoe contours & watch hands stay super legible
    float edgeMag = length(c1 - c2) + length(c3 - c4);
    float lum = dot(cellCol, vec3(0.299, 0.587, 0.114));
    float maxC = max(cellCol.r, max(cellCol.g, cellCol.b));
    float minC = min(cellCol.r, min(cellCol.g, cellCol.b));
    float chroma = maxC - minC;

    // Sculptural halftone dot radius at rest (strictly 0.0 on studio background!)
    float darkness = clamp(1.0 - lum, 0.0, 1.0);
    float toneWeight = mix(
      clamp(bgDist * 1.32 + chroma * 0.72 + edgeMag * 0.95 + uInkBias, 0.0, 1.0),
      pow(darkness, uInkGamma) * 1.15 + edgeMag * 0.42,
      0.66
    );
    float restRadius = clamp(toneWeight * uInkGain * uMaxDot, 0.0, uMaxDot) * fgMask;
    restRadius *= smoothstep(0.065, 0.13, restRadius);

    // Transition stages across localP [0..1]:
    // 1. Color bloom: crisp charcoal -> true RGB product dot
    float colorMix = smoothstep(0.06, 0.44, localP);
    vec3 inkCol = vec3(0.112, 0.108, 0.102); // warm charcoal #1D1B1A
    vec3 dotColor = mix(inkCol, cellCol, colorMix);

    // 2. Background cells materialize as delicate stone dots during transition, then expand to fill
    float bgRevealR = smoothstep(0.06, 0.62, localP) * 0.505;
    float fgRevealR = mix(restRadius, 0.505, smoothstep(0.12, 0.68, localP));
    float dotR = mix(bgRevealR, fgRevealR, fgMask);

    // 3. Shape morph: circle (cornerR = dotR) -> rounded square -> full square mosaic
    float squareness = smoothstep(0.28, 0.72, localP);
    float cornerR = mix(dotR, 0.0, squareness);
    float sdf = sdRoundedBox(cellLocal, vec2(dotR), cornerR);

    // Crisp anti-aliasing — gated by dotR > 0 so zero-radius cells render 0.0 alpha!
    float aa = max(1.10 / uCellPx, 0.02);
    float dotAlpha = (1.0 - smoothstep(-aa, aa, sdf)) * smoothstep(0.015, 0.055, dotR);

    // Stage background shifts from warm halftone stone (#E4DFD8) toward photo backdrop during sweep
    vec3 stageCol = mix(uRestStage, mix(uRestStage, cellCol, 0.68), smoothstep(0.30, 0.80, localP));
    vec3 halftoneCol = mix(stageCol, dotColor, dotAlpha);

    // 4. Seamless final resolve into full-resolution crisp studio photo
    float photoMix = smoothstep(0.70, 0.96, localP);
    vec3 finalCol = mix(halftoneCol, fullCol, photoMix);

    fragColor = vec4(finalCol, 1.0);
  }`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const err = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error('Shader compile error: ' + err);
    }
    return sh;
  }

  function createProgram(gl) {
    const vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error('Program link error: ' + gl.getProgramInfoLog(prog));
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return prog;
  }

  // Sample top & bottom studio backdrop RGB cleanly from image borders
  function sampleStudioBg(img) {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, 32, 32);
    const data = ctx.getImageData(0, 0, 32, 32).data;

    function avgPts(pts) {
      let r = 0, g = 0, b = 0;
      for (const [x, y] of pts) {
        const i = (y * 32 + x) * 4;
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
      }
      const n = pts.length * 255;
      return [r / n, g / n, b / n];
    }

    const top = avgPts([
      [1, 1], [4, 1], [15, 1], [27, 1], [30, 1],
      [1, 6], [30, 6], [1, 14], [30, 14]
    ]);
    const bot = avgPts([
      [1, 30], [4, 30], [27, 30], [30, 30],
      [1, 27], [30, 27]
    ]);
    return { top, bot };
  }

  class ParticleCardRenderer {
    constructor(canvas, img, config) {
      this.canvas = canvas;
      this.img = img;
      this.config = Object.assign({
        cellCssPx: 6.0,
        threshLow: 0.055,
        threshHigh: 0.135,
        inkGain: 1.0,
        inkBias: 0.15,
        inkGamma: 0.90,
        maxDot: 0.435
      }, config || {});

      this.progress = 0;
      this.origin = [0.18, 0.52];
      this.cursor = [0.5, 0.5];
      this.cursorAmp = 0;
      this.studioBg = sampleStudioBg(img);
      this.dpr = 1;
      this.width = 340;
      this.height = 412;

      this.gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true
      });

      if (this.gl) {
        this._initGL();
      } else {
        this._init2DFallback();
      }

      this.resize();
      this.render();
    }

    _initGL() {
      const gl = this.gl;
      this.prog = createProgram(gl);
      this.vao = gl.createVertexArray();
      gl.bindVertexArray(this.vao);

      this.tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.img);

      this.u = {
        uTex: gl.getUniformLocation(this.prog, 'uTex'),
        uRes: gl.getUniformLocation(this.prog, 'uRes'),
        uCellPx: gl.getUniformLocation(this.prog, 'uCellPx'),
        uProgress: gl.getUniformLocation(this.prog, 'uProgress'),
        uOrigin: gl.getUniformLocation(this.prog, 'uOrigin'),
        uCursor: gl.getUniformLocation(this.prog, 'uCursor'),
        uCursorAmp: gl.getUniformLocation(this.prog, 'uCursorAmp'),
        uBgTop: gl.getUniformLocation(this.prog, 'uBgTop'),
        uBgBot: gl.getUniformLocation(this.prog, 'uBgBot'),
        uRestStage: gl.getUniformLocation(this.prog, 'uRestStage'),
        uThresh: gl.getUniformLocation(this.prog, 'uThresh'),
        uInkGain: gl.getUniformLocation(this.prog, 'uInkGain'),
        uInkBias: gl.getUniformLocation(this.prog, 'uInkBias'),
        uInkGamma: gl.getUniformLocation(this.prog, 'uInkGamma'),
        uMaxDot: gl.getUniformLocation(this.prog, 'uMaxDot')
      };
    }

    _init2DFallback() {
      this.ctx2d = this.canvas.getContext('2d');
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      this.dpr = dpr;
      this.width = w;
      this.height = h;
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
    }

    render() {
      if (this.gl) {
        const gl = this.gl;
        gl.viewport(0, 0, this.width, this.height);
        gl.useProgram(this.prog);
        gl.bindVertexArray(this.vao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.tex);

        gl.uniform1i(this.u.uTex, 0);
        gl.uniform2f(this.u.uRes, this.width, this.height);
        const cssW = this.width / this.dpr;
        const pitch = this.config.cellCssPx * (cssW / 340) * this.dpr;
        gl.uniform1f(this.u.uCellPx, Math.max(3.0, pitch));
        gl.uniform1f(this.u.uProgress, this.progress);
        gl.uniform2f(this.u.uOrigin, this.origin[0], this.origin[1]);
        gl.uniform2f(this.u.uCursor, this.cursor[0], this.cursor[1]);
        gl.uniform1f(this.u.uCursorAmp, this.cursorAmp);
        gl.uniform3f(this.u.uBgTop, this.studioBg.top[0], this.studioBg.top[1], this.studioBg.top[2]);
        gl.uniform3f(this.u.uBgBot, this.studioBg.bot[0], this.studioBg.bot[1], this.studioBg.bot[2]);
        gl.uniform3f(this.u.uRestStage, 228 / 255, 223 / 255, 216 / 255); // #E4DFD8
        gl.uniform2f(this.u.uThresh, this.config.threshLow, this.config.threshHigh);
        gl.uniform1f(this.u.uInkGain, this.config.inkGain);
        gl.uniform1f(this.u.uInkBias, this.config.inkBias);
        gl.uniform1f(this.u.uInkGamma, this.config.inkGamma);
        gl.uniform1f(this.u.uMaxDot, this.config.maxDot);

        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else if (this.ctx2d) {
        this.ctx2d.drawImage(this.img, 0, 0, this.width, this.height);
      }
    }
  }

  window.ParticleCardRenderer = ParticleCardRenderer;
})();
