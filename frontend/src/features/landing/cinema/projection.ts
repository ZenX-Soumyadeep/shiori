/** The two optical shaders are copied from the approved standalone entrance. */
const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

const PROJECTION_FRAGMENT = `precision mediump float;uniform vec2 res;uniform float time;uniform vec2 pointer;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 uv=gl_FragCoord.xy/res;vec2 p=uv-.5; p.x*=res.x/res.y;vec2 focus=vec2(.04*sin(time*.35),.015*cos(time*.4))+pointer*.04;float beam=exp(-dot(p-focus,p-focus)*5.5);float falloff=1.-smoothstep(.12,.8,length(p));float grain=(h(gl_FragCoord.xy+floor(time*24.))-.5)*.045;float glow=exp(-abs(p.y-.14*sin(p.x*2.+time*.25))*8.)*.018;vec3 col=vec3(.032,.034,.038)+vec3(.21,.145,.09)*beam*.52+vec3(glow)+grain;col*=.57+.43*falloff;gl_FragColor=vec4(col,1.);}`;

const WORLD_FRAGMENT = `precision mediump float;
uniform vec2 res;uniform float time;uniform vec2 pointer;uniform float scrollPhase;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 uv=gl_FragCoord.xy/res;vec2 p=(uv-.5)*vec2(res.x/res.y,1.);float t=time*.16;vec2 lens=p-vec2(.45*sin(t),.20*cos(t*.7))-pointer*.055;float r=length(lens);float a=atan(lens.y,lens.x);float curve=abs(r-.68-.10*sin(a*3.+t));float rim=exp(-curve*curve*95.)*.28;float sweep=exp(-pow((p.y+.3*p.x-.25*sin(t*.8))*2.8,2.));float focus=exp(-dot(lens,lens)*1.5);float pulse=.78+.22*sin(t+scrollPhase*.002);vec3 col=vec3(.032,.042,.052)+vec3(.23,.14,.07)*(rim*.62+focus*.44*pulse)+vec3(.04,.09,.13)*sweep*.65;float noise=(hash(gl_FragCoord.xy)-.5)*.022;col+=noise;col*=.72+.28*(1.-smoothstep(.2,1.4,length(p)));gl_FragColor=vec4(max(col,0.),1.);}`;

export interface ProjectionRenderer {
  draw(width: number, height: number, time: number, pointerX: number, pointerY: number, scrollPhase?: number): void;
  destroy(): void;
}

function createRenderer(canvas: HTMLCanvasElement, fragment: string): ProjectionRenderer | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  } catch {
    return null;
  }
  if (!gl) return null;
  const context = gl;
  let vertexShader: WebGLShader | null = null;
  let fragmentShader: WebGLShader | null = null;
  let program: WebGLProgram | null = null;
  let buffer: WebGLBuffer | null = null;
  let lost = false;

  const compile = (kind: number, source: string) => {
    const shader = context.createShader(kind);
    if (!shader) throw new Error("WebGL shader allocation failed");
    context.shaderSource(shader, source);
    context.compileShader(shader);
    if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
      const reason = context.getShaderInfoLog(shader) || "WebGL shader compilation failed";
      context.deleteShader(shader);
      throw new Error(reason);
    }
    return shader;
  };

  try {
    vertexShader = compile(context.VERTEX_SHADER, VERTEX);
    fragmentShader = compile(context.FRAGMENT_SHADER, fragment);
    program = context.createProgram();
    if (!program) throw new Error("WebGL program allocation failed");
    context.attachShader(program, vertexShader);
    context.attachShader(program, fragmentShader);
    context.linkProgram(program);
    if (!context.getProgramParameter(program, context.LINK_STATUS)) {
      throw new Error(context.getProgramInfoLog(program) || "WebGL program linking failed");
    }
    context.useProgram(program);
    buffer = context.createBuffer();
    if (!buffer) throw new Error("WebGL buffer allocation failed");
    context.bindBuffer(context.ARRAY_BUFFER, buffer);
    context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), context.STATIC_DRAW);
    const attribute = context.getAttribLocation(program, "a");
    context.enableVertexAttribArray(attribute);
    context.vertexAttribPointer(attribute, 2, context.FLOAT, false, 0, 0);
  } catch {
    if (buffer) context.deleteBuffer(buffer);
    if (program) context.deleteProgram(program);
    if (vertexShader) context.deleteShader(vertexShader);
    if (fragmentShader) context.deleteShader(fragmentShader);
    return null;
  }

  context.deleteShader(vertexShader);
  context.deleteShader(fragmentShader);
  const res = context.getUniformLocation(program, "res");
  const timeLocation = context.getUniformLocation(program, "time");
  const pointer = context.getUniformLocation(program, "pointer");
  const scroll = context.getUniformLocation(program, "scrollPhase");
  const linkedProgram = program;
  const vertexBuffer = buffer;
  const onContextLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    canvas.hidden = true;
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  return {
    draw(width, height, time, pointerX, pointerY, scrollPhase = 0) {
      if (lost) return;
      const w = Math.max(1, Math.round(width));
      const h = Math.max(1, Math.round(height));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        context.viewport(0, 0, w, h);
      }
      context.useProgram(linkedProgram);
      context.bindBuffer(context.ARRAY_BUFFER, vertexBuffer);
      context.uniform2f(res, w, h);
      context.uniform1f(timeLocation, time);
      context.uniform2f(pointer, pointerX, pointerY);
      if (scroll) context.uniform1f(scroll, scrollPhase);
      context.drawArrays(context.TRIANGLES, 0, 3);
    },
    destroy() {
      canvas.removeEventListener("webglcontextlost", onContextLost);
      if (!lost) {
        context.deleteBuffer(vertexBuffer);
        context.deleteProgram(linkedProgram);
      }
    },
  };
}

export const createProjectionRenderer = (canvas: HTMLCanvasElement) => createRenderer(canvas, PROJECTION_FRAGMENT);
export const createWorldRenderer = (canvas: HTMLCanvasElement) => createRenderer(canvas, WORLD_FRAGMENT);
