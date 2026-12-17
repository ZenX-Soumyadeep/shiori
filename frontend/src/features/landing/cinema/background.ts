import type { LandingArtwork } from "./artwork";

type Point = [number, number];
type Quad = [Point, Point, Point, Point];

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
// The approved interior light shader, copied from FINAL ENTRANCE.html.
const FRAGMENT = `precision highp float;
uniform vec2 r;uniform float t;uniform float chapter;uniform float progress;uniform vec2 pointer;uniform float energy;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=(uv-.5)*vec2(r.x/r.y,1.);vec2 q=p-vec2(.22+.12*sin(progress*.35),.03+.11*sin(progress*.27));float tm=t*.13;float rr=length(q);float a=atan(q.y,q.x);float z=1./max(.13,rr);float travel=z+progress*.75+tm*.45;float rail=abs(sin(a*2.+rr*4.+tm*.5));float lines=exp(-pow(rail*6.,2.));float ring=exp(-pow((fract(travel*.42)-.5)*16.,2.));float beam=exp(-pow((q.y+.22*sin(q.x*2.+tm)-.13*q.x)*3.1,2.));float arc=exp(-pow((rr-.49-.07*sin(a*3.+tm))*15.,2.));float scatter=.5+.5*sin(a*5.+tm+z*.7);vec3 warm=vec3(.61,.34,.15),cool=vec3(.12,.29,.36);float mood=.5+.5*sin(chapter*.32+tm*.6);vec3 tint=mix(warm,cool,mood*.75);vec2 pointerAt=vec2(pointer.x*r.x/r.y,-pointer.y)*.5;float pointerLight=exp(-dot(p-pointerAt,p-pointerAt)*32.);vec3 col=vec3(.035,.037,.046)+tint*(.23*beam+.27*arc+.14*ring*lines+.07*scatter)*(.9+energy*.3);col+=warm*.11*exp(-rr*rr*1.8)+warm*.08*pointerLight;col+=(hash(gl_FragCoord.xy)-.5)*.022;col*=.68+.32*(1.-smoothstep(.4,1.5,length(p)));gl_FragColor=vec4(col,1.);}`;

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const x = clamp(value);
  return x * x * (3 - 2 * x);
};
const mod = (value: number, size: number) => ((value % size) + size) % size;
const lerp = (a: number, b: number, amount: number) => a + (b - a) * amount;

type RendererOptions = {
  world: HTMLDivElement;
  glCanvas: HTMLCanvasElement;
  filmCanvas: HTMLCanvasElement;
  story: HTMLElement;
  finalists: HTMLDivElement;
  holdButton: HTMLButtonElement;
  onChapter: (index: number) => void;
  onHoldComplete: () => void;
};

export type InteriorBackground = {
  setArtwork: (items: readonly LandingArtwork[]) => void;
  setAligned: (value: boolean) => void;
  setHolding: (value: boolean) => void;
  setSuspended: (value: boolean) => void;
  setPaused: (value: boolean) => void;
  destroy: () => void;
};

export function createInteriorBackground(options: RendererOptions): InteriorBackground {
  const { world, glCanvas, filmCanvas, story, finalists, holdButton } = options;
  const ctx = filmCanvas.getContext("2d", { alpha: true });
  const media = window.matchMedia("(max-width:700px)");
  const reduced = window.matchMedia("(prefers-reduced-motion:reduce)");
  const stage = story.closest(".cinema-landing")?.querySelector<HTMLElement>("#stage") ?? null;
  let gl: WebGLRenderingContext | null = null;
  let program: WebGLProgram | null = null;
  let buffer: WebGLBuffer | null = null;
  let uniforms: Record<string, WebGLUniformLocation | null> = {};
  const shaders: WebGLShader[] = [];
  let images: HTMLImageElement[] = [];
  let artworkVersion = 0;
  let destroyed = false;
  let suspended = false;
  let paused = reduced.matches;
  let aligned = false;
  let alignment = 0;
  let holding = false;
  let hold = 0;
  let chapter = -1;
  let time = 0;
  let phase = 0;
  let px = 0;
  let py = 0;
  let pointerActive = false;
  let mx = 0;
  let my = 0;
  let storyWeight = 0;
  let active = false;
  let frame = 0;
  let lastTime = performance.now();
  let lastDraw = 0;
  let scrollDirty = true;
  let fitDirty = true;

  try {
    gl = glCanvas.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: false });
    if (gl) {
      const context = gl;
      const compile = (kind: number, source: string) => {
        const shader = context.createShader(kind);
        if (!shader) throw new Error("Shader allocation failed");
        context.shaderSource(shader, source);
        context.compileShader(shader);
        if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
          throw new Error(context.getShaderInfoLog(shader) ?? "Shader compilation failed");
        }
        shaders.push(shader);
        return shader;
      };
      program = context.createProgram();
      if (!program) throw new Error("Program allocation failed");
      context.attachShader(program, compile(context.VERTEX_SHADER, VERTEX));
      context.attachShader(program, compile(context.FRAGMENT_SHADER, FRAGMENT));
      context.linkProgram(program);
      if (!context.getProgramParameter(program, context.LINK_STATUS)) {
        throw new Error(context.getProgramInfoLog(program) ?? "Program link failed");
      }
      context.useProgram(program);
      buffer = context.createBuffer();
      if (!buffer) throw new Error("Buffer allocation failed");
      context.bindBuffer(context.ARRAY_BUFFER, buffer);
      context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), context.STATIC_DRAW);
      const position = context.getAttribLocation(program, "p");
      if (position < 0) throw new Error("Shader attribute missing");
      context.enableVertexAttribArray(position);
      context.vertexAttribPointer(position, 2, context.FLOAT, false, 0, 0);
      uniforms = Object.fromEntries(
        ["r", "t", "chapter", "progress", "pointer", "energy"].map((name) => [name, context.getUniformLocation(program!, name)]),
      );
      for (const shader of shaders) context.deleteShader(shader);
      shaders.length = 0;
    }
  } catch {
    if (gl) {
      for (const shader of shaders) gl.deleteShader(shader);
      if (program) gl.deleteProgram(program);
      if (buffer) gl.deleteBuffer(buffer);
    }
    gl = null;
    program = null;
    buffer = null;
  }
  glCanvas.hidden = !gl;

  const onContextLost = (event: Event) => {
    event.preventDefault();
    gl = null;
    glCanvas.hidden = true;
    fitDirty = true;
    schedule();
  };
  glCanvas.addEventListener("webglcontextlost", onContextLost);

  function read() {
    const rect = story.getBoundingClientRect();
    const height = Math.max(1, window.innerHeight);
    const top = rect.top;
    active = top < height + 120;
    world.classList.toggle("live", active);
    if (stage) {
      stage.classList.toggle("post-handoff", top < height);
      stage.style.setProperty("--stage-feather", `${Math.min(260, height * 0.3) * smooth((height - top) / Math.max(1, height * 0.32))}px`);
    }
    phase = -top / height;
    storyWeight = smooth((height - top) / Math.max(1, height * 0.35)) * smooth(rect.bottom / Math.max(1, height * 0.45));
    const progress = reduced.matches ? 1 : clamp(-top / Math.max(1, rect.height - height));
    const next = aligned ? 3 : Math.min(2, Math.floor(progress * 3));
    if (next !== chapter) {
      chapter = next;
      options.onChapter(next);
    }
    scrollDirty = false;
  }

  function resize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const density = Math.min(1.35, window.devicePixelRatio || 1, Math.sqrt(1_400_000 / (width * height)));
    filmCanvas.width = Math.round(width * density);
    filmCanvas.height = Math.round(height * density);
    if (gl) {
      const scale = Math.min(0.8, 850 / width, Math.sqrt(450_000 / (width * height)));
      glCanvas.width = Math.max(1, Math.round(width * scale));
      glCanvas.height = Math.max(1, Math.round(height * scale));
      gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    }
    fitDirty = false;
  }

  function drawShader(pointerLight: boolean) {
    if (!gl) return;
    gl.uniform2f(uniforms.r ?? null, glCanvas.width, glCanvas.height);
    gl.uniform1f(uniforms.t ?? null, time);
    gl.uniform1f(uniforms.chapter ?? null, phase);
    gl.uniform1f(uniforms.progress ?? null, phase);
    gl.uniform2f(uniforms.pointer ?? null, pointerLight && pointerActive ? mx : 3, pointerLight && pointerActive ? my : 3);
    gl.uniform1f(uniforms.energy ?? null, hold);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function path(points: readonly Point[]) {
    if (!ctx) return;
    ctx.beginPath();
    points.forEach((point, index) => index ? ctx.lineTo(point[0], point[1]) : ctx.moveTo(point[0], point[1]));
    ctx.closePath();
  }

  function triangle(image: HTMLImageElement, source: [Point, Point, Point], destination: [Point, Point, Point]) {
    if (!ctx) return;
    const [a, b, c] = source;
    const [u, v, w] = destination;
    const det = a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]);
    if (Math.abs(det) < 0.001) return;
    const coeff = (x: number, y: number, z: number): [number, number, number] => [
      (x * (b[1] - c[1]) + y * (c[1] - a[1]) + z * (a[1] - b[1])) / det,
      (x * (c[0] - b[0]) + y * (a[0] - c[0]) + z * (b[0] - a[0])) / det,
      (x * (b[0] * c[1] - c[0] * b[1]) + y * (c[0] * a[1] - a[0] * c[1]) + z * (a[0] * b[1] - b[0] * a[1])) / det,
    ];
    const X = coeff(u[0], v[0], w[0]);
    const Y = coeff(u[1], v[1], w[1]);
    ctx.save();
    const cx = (destination[0][0] + destination[1][0] + destination[2][0]) / 3;
    const cy = (destination[0][1] + destination[1][1] + destination[2][1]) / 3;
    path(destination.map((point) => [point[0] + (point[0] - cx) * 0.005, point[1] + (point[1] - cy) * 0.005]));
    ctx.clip();
    ctx.transform(X[0], Y[0], X[1], Y[1], X[2], Y[2]);
    ctx.drawImage(image, 0, 0);
    ctx.restore();
  }

  function texture(image: HTMLImageElement, quad: Quad) {
    if (!image.complete || !image.naturalWidth) return;
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    triangle(image, [[0, 0], [width, 0], [width, height]], [quad[0], quad[1], quad[2]]);
    triangle(image, [[0, 0], [width, height], [0, height]], [quad[0], quad[2], quad[3]]);
  }

  function fill(quad: Quad, color: string) {
    if (!ctx) return;
    path(quad);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawFilm(pointerLight: boolean) {
    if (!ctx) return;
    const width = filmCanvas.width;
    const height = filmCanvas.height;
    const small = media.matches;
    ctx.clearRect(0, 0, width, height);
    const sceneAlignment = alignment * storyWeight;
    const centerX = width * (small ? 0.53 : 0.7) + Math.sin(phase * 0.38) * width * 0.045;
    const centerY = height * (small ? 0.72 : 0.5) + Math.sin(phase * 0.29) * height * 0.045;
    const focal = Math.min(width, height) * 0.93;
    if (!gl) {
      const base = ctx.createLinearGradient(0, height, width, 0);
      base.addColorStop(0, "#0b1015");
      base.addColorStop(0.55, "#171517");
      base.addColorStop(1, "#241a13");
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, width, height);
      const gx = centerX + Math.sin(time * 0.22 + phase * 0.38) * width * 0.19;
      const gy = centerY + Math.cos(time * 0.19 + phase * 0.27) * height * 0.16;
      const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(width, height) * 0.65);
      glow.addColorStop(0, "#97633c75");
      glow.addColorStop(0.4, "#54423355");
      glow.addColorStop(1, "#0000");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
      if (pointerLight && pointerActive) {
        const pointerX = ((mx + 1) / 2) * width;
        const pointerY = ((my + 1) / 2) * height;
        const pointerGlow = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, Math.max(width, height) * 0.3);
        pointerGlow.addColorStop(0, "#d8ad7b40");
        pointerGlow.addColorStop(1, "#d8ad7b00");
        ctx.fillStyle = pointerGlow;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const blue = ctx.createRadialGradient(width * 0.2, height * (0.5 + 0.2 * Math.sin(time * 0.16 + phase * 0.28)), 0, width * 0.2, height * 0.5, width * 0.55);
      blue.addColorStop(0, "#2e657b55");
      blue.addColorStop(1, "#0000");
      ctx.fillStyle = blue;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let index = 0; index < 4; index++) {
        const angle = time * 0.25 + index * 1.57 + phase * 0.8;
        const x = width * (0.52 + 0.32 * Math.sin(angle));
        const y = height * (0.48 + 0.29 * Math.cos(angle * 0.83));
        const light = ctx.createRadialGradient(x, y, 0, x, y, Math.max(width, height) * 0.34);
        light.addColorStop(0, index % 2 ? "#685c3d44" : "#476f8260");
        light.addColorStop(1, "#0000");
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.restore();
    }
    const project = (x: number, y: number, z: number): Point => [
      centerX + x * focal / Math.max(0.15, z),
      centerY + y * focal / Math.max(0.15, z),
    ];
    const convergence = smooth((phase - 0.52) / 0.4) * (1 - smooth((phase - 1.05) / 0.8)) * 0.48;
    const cards: Array<{ index: number; z: number; x: number; y: number; rz: number; ry: number; size: number; alpha: number }> = [];
    for (let index = 0; index < (small ? 10 : 15); index++) {
      const z = mod(index * 0.52 - time * 0.065 - phase * 0.78, 7.8) + 0.65;
      const angle = index * 2.399 + time * 0.1 + phase * 0.63;
      const spread = 1 - convergence * 0.6;
      const x = Math.cos(angle) * (0.95 + 0.3 * Math.sin(index)) * spread + Math.sin(phase * 0.35 + index) * 0.18;
      const y = Math.sin(angle) * (0.68 + 0.2 * Math.cos(index)) * spread;
      const rz = Math.sin(angle) * 0.48 * spread;
      const ry = Math.sin(angle * 1.3) * 0.5 * spread;
      const size = 0.68 + 0.16 * Math.sin(index * 0.8 + phase * 0.25);
      const alpha = clamp((z - 0.65) / 0.5) * clamp((8.45 - z) / 1.2) * (0.76 + 0.18 * Math.sin(phase * 0.4 + index * 0.7)) * (1 - sceneAlignment);
      cards.push({ index, z, x, y, rz, ry, size, alpha });
    }
    cards.sort((a, b) => b.z - a.z);
    for (const card of cards) {
      if (card.alpha < 0.003) continue;
      ctx.save();
      ctx.globalAlpha = card.alpha;
      const width = card.size;
      const height = card.size * 0.67;
      const point = (u: number, v: number): Point => {
        const dx = u * Math.cos(card.ry);
        const dz = -u * Math.sin(card.ry);
        return project(
          card.x + dx * Math.cos(card.rz) - v * Math.sin(card.rz),
          card.y + dx * Math.sin(card.rz) + v * Math.cos(card.rz),
          card.z + dz,
        );
      };
      const quad: Quad = [point(-width / 2, -height / 2), point(width / 2, -height / 2), point(width / 2, height / 2), point(-width / 2, height / 2)];
      ctx.shadowBlur = 22 / card.z;
      ctx.shadowColor = "#0009";
      fill(quad, "#171719");
      ctx.shadowBlur = 0;
      if (images.length) texture(images[card.index % images.length]!, quad);
      fill(quad, "#14100b13");
      ctx.restore();
    }
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let index = 0; index < (small ? 24 : 55); index++) {
      const z = mod(index * 0.173 - time * 0.1 - phase * 0.2, 4) + 0.35;
      const angle = index * 2.399;
      const point = project(Math.cos(angle) * (1.25 + Math.sin(index) * 0.2), Math.sin(angle) * 0.85, z);
      ctx.beginPath();
      ctx.arc(point[0], point[1], Math.min(2.1, 0.6 / z), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(237,200,151,${0.09 + 0.15 * (1 - z / 4.35)})`;
      ctx.fill();
    }
    ctx.restore();
  }

  function tick(now: number) {
    frame = 0;
    const delta = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    const changed = scrollDirty;
    if (scrollDirty) read();
    if (destroyed || suspended || document.hidden || !active) return;
    if (fitDirty) resize();
    const frozen = paused || reduced.matches;
    if (!frozen) {
      time += delta;
      mx = lerp(mx, px, 1 - Math.exp(-5 * delta));
      my = lerp(my, py, 1 - Math.exp(-5 * delta));
      hold = clamp(hold + (holding ? delta * 1.4 : -delta * 2.1));
      if (holding && hold >= 1) {
        holding = false;
        options.onHoldComplete();
      }
      holdButton.style.setProperty("--hold", String(aligned ? 1 : hold));
    } else {
      mx = 0;
      my = 0;
    }
    alignment = frozen ? (aligned ? 1 : 0) : lerp(alignment, aligned ? 1 : holding ? hold : 0, 1 - Math.exp(-9 * delta));
    if (!holding && Math.abs(alignment - (aligned ? 1 : 0)) < 0.002) alignment = aligned ? 1 : 0;
    finalists.style.setProperty("--alignment", alignment.toFixed(4));
    finalists.style.visibility = alignment > 0.001 ? "visible" : "hidden";
    if (changed || now - lastDraw > 1000 / (media.matches || !gl ? 30 : 45) || frozen) {
      drawShader(!frozen);
      drawFilm(!frozen);
      lastDraw = now;
    }
    if (!frozen) schedule();
  }

  function schedule() {
    if (!frame && !destroyed && !document.hidden && !suspended) {
      frame = requestAnimationFrame(tick);
    }
  }
  const onScroll = () => { scrollDirty = true; schedule(); };
  const onResize = () => { fitDirty = true; scrollDirty = true; schedule(); };
  const onPointer = (event: PointerEvent) => {
    pointerActive = true;
    px = event.clientX / Math.max(1, window.innerWidth) * 2 - 1;
    py = event.clientY / Math.max(1, window.innerHeight) * 2 - 1;
    schedule();
  };
  const onTouch = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch) return;
    pointerActive = true;
    px = touch.clientX / Math.max(1, window.innerWidth) * 2 - 1;
    py = touch.clientY / Math.max(1, window.innerHeight) * 2 - 1;
    schedule();
  };
  const onVisibility = () => { lastTime = performance.now(); if (!document.hidden) onScroll(); };
  const onMotion = () => { fitDirty = true; scrollDirty = true; schedule(); };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("touchmove", onTouch, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  reduced.addEventListener("change", onMotion);
  schedule();

  return {
    setArtwork(items) {
      const version = ++artworkVersion;
      const urls = items.slice(0, 20).map((item) => item.backdropUrl || item.posterUrl).filter(Boolean);
      if (!urls.length) return;
      const staged = urls.map((url) => {
        const image = new Image();
        image.src = url;
        return image.decode().then(() => image).catch(() => null);
      });
      void Promise.all(staged).then((loaded) => {
        if (destroyed || version !== artworkVersion) return;
        const ready = loaded.filter((image): image is HTMLImageElement => image !== null);
        if (ready.length) {
          images = ready;
          schedule();
        }
      });
    },
    setAligned(value) {
      aligned = value;
      holding = false;
      hold = value ? 1 : 0;
      holdButton.style.setProperty("--hold", String(hold));
      scrollDirty = true;
      schedule();
    },
    setHolding(value) {
      holding = value && !aligned && !paused && !reduced.matches;
      if (holding) hold = 0;
      schedule();
    },
    setSuspended(value) {
      suspended = value;
      lastTime = performance.now();
      if (suspended && frame) { cancelAnimationFrame(frame); frame = 0; }
      if (!suspended) onScroll();
    },
    setPaused(value) {
      paused = value;
      lastTime = performance.now();
      scrollDirty = true;
      schedule();
    },
    destroy() {
      destroyed = true;
      artworkVersion++;
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchmove", onTouch);
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onMotion);
      glCanvas.removeEventListener("webglcontextlost", onContextLost);
      world.classList.remove("live");
      stage?.classList.remove("post-handoff");
      stage?.style.removeProperty("--stage-feather");
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
      images = [];
    },
  };
}
