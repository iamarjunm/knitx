export type FilmGradeMode =
  | "editorial_photo"
  | "monochrome_noir"
  | "gallery_minimal"
  | "theme_studio";

export interface FilmGradeUniformParams {
  time: number;
  width: number;
  height: number;
  mode: FilmGradeMode;
  accentHex: string;
  shaderIntensity: number; // 0..1.5 (optical grade strength)
  chromaticAmount: number; // 0..1
  grainAmount: number; // 0..1
  beatFlash: number; // 0..1
}

const MODE_TO_INT: Record<FilmGradeMode, number> = {
  editorial_photo: 0,
  monochrome_noir: 1,
  gallery_minimal: 2,
  theme_studio: 3,
};

export const TRAILER_VERTEX_SHADER = `#version 300 es
precision highp float;
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const TRAILER_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_frame;
uniform float u_time;
uniform vec2 u_resolution;
uniform int u_mode;
uniform vec3 u_accent;
uniform float u_intensity;
uniform float u_chromatic;
uniform float u_grain;
uniform float u_beat;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 sampleOptics(vec2 uv) {
  vec2 texUv = vec2(uv.x, 1.0 - uv.y);
  float shift = u_chromatic * 0.0038 * (0.25 + u_beat * 1.4);
  if (shift <= 0.0001) {
    return texture(u_frame, texUv).rgb;
  }
  vec2 dir = normalize(uv - 0.5 + vec2(0.0001));
  float r = texture(u_frame, clamp(texUv + dir * shift, 0.0, 1.0)).r;
  float g = texture(u_frame, texUv).g;
  float b = texture(u_frame, clamp(texUv - dir * shift, 0.0, 1.0)).b;
  return vec3(r, g, b);
}

void main() {
  vec3 col = sampleOptics(v_uv);
  float gradeStrength = clamp(u_intensity * 0.45, 0.0, 0.75);

  float luma = dot(col, vec3(0.299, 0.587, 0.114));

  // Subtle 35mm highlight bloom / halation
  vec2 px = 2.0 / max(vec2(1.0), u_resolution);
  vec2 texUv = vec2(v_uv.x, 1.0 - v_uv.y);
  vec3 blur = (
    texture(u_frame, clamp(texUv + vec2(px.x, 0.0), 0.0, 1.0)).rgb +
    texture(u_frame, clamp(texUv - vec2(px.x, 0.0), 0.0, 1.0)).rgb +
    texture(u_frame, clamp(texUv + vec2(0.0, px.y), 0.0, 1.0)).rgb +
    texture(u_frame, clamp(texUv - vec2(0.0, px.y), 0.0, 1.0)).rgb
  ) * 0.25;
  float highlightMask = smoothstep(0.72, 1.0, dot(blur, vec3(0.333)));
  col += blur * highlightMask * (0.14 * gradeStrength);

  if (u_mode == 1) {
    // Pure silver-gelatin monochrome noir
    vec3 mono = vec3(pow(luma, 1.05));
    mono = smoothstep(0.03, 0.97, mono);
    col = mix(col, mono, min(1.0, gradeStrength * 1.8));
  } else if (u_mode == 2) {
    // Crisp daylight gallery contrast
    vec3 crisp = (col - 0.5) * 1.06 + 0.505;
    col = mix(col, crisp, gradeStrength);
  } else if (u_mode == 3) {
    // Theme studio gentle shadow/highlight tint
    vec3 shadowTinted = mix(col, col * (0.9 + u_accent * 0.18), 0.28);
    col = mix(col, shadowTinted, gradeStrength);
  } else {
    // A24 / Fear of God editorial warm-obsidian film curve
    vec3 shadows = vec3(0.98, 0.99, 1.02);
    vec3 highlights = vec3(1.03, 1.01, 0.97);
    vec3 graded = mix(col * shadows, col * highlights, smoothstep(0.2, 0.85, luma));
    graded = (graded - 0.5) * 1.07 + 0.5;
    col = mix(col, graded, gradeStrength);
  }

  // Subtle directional vignette
  float dist = length(v_uv - 0.5);
  float vig = mix(1.0, smoothstep(0.98, 0.34, dist * 0.92), 0.32 * gradeStrength);
  col *= vig;

  // Authentic 35mm fine grain
  float grain = (hash21(v_uv * u_resolution + fract(u_time * 24.0)) - 0.5) * (0.065 * u_grain);
  col += grain;

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function hexToRgbNorm(
  hex: string,
  fallback: [number, number, number]
): [number, number, number] {
  const cleaned = (hex || "").replace("#", "").trim();
  if (cleaned.length !== 6) return fallback;
  const r = Number.parseInt(cleaned.slice(0, 2), 16);
  const g = Number.parseInt(cleaned.slice(2, 4), 16);
  const b = Number.parseInt(cleaned.slice(4, 6), 16);
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) {
    return fallback;
  }
  return [r / 255, g / 255, b / 255];
}

export class WebGL2TrailerCompositor {
  private canvas: HTMLCanvasElement | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private texture: WebGLTexture | null = null;
  private unavailable = false;

  private compileShader(
    gl: WebGL2RenderingContext,
    type: number,
    source: string
  ): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  private ensureInitialized(): boolean {
    if (this.unavailable) return false;
    if (this.gl && this.program && this.texture) return true;
    if (typeof document === "undefined") {
      this.unavailable = true;
      return false;
    }

    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: true,
      });
      if (!gl) {
        this.unavailable = true;
        return false;
      }

      const vs = this.compileShader(gl, gl.VERTEX_SHADER, TRAILER_VERTEX_SHADER);
      const fs = this.compileShader(
        gl,
        gl.FRAGMENT_SHADER,
        TRAILER_FRAGMENT_SHADER
      );
      if (!vs || !fs) {
        this.unavailable = true;
        return false;
      }

      const program = gl.createProgram();
      if (!program) {
        this.unavailable = true;
        return false;
      }
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        this.unavailable = true;
        return false;
      }

      const vao = gl.createVertexArray();
      const vbo = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW
      );
      const loc = gl.getAttribLocation(program, "a_position");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);

      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.bindTexture(gl.TEXTURE_2D, null);

      this.canvas = canvas;
      this.gl = gl;
      this.program = program;
      this.vao = vao;
      this.texture = texture;
      return true;
    } catch {
      this.unavailable = true;
      return false;
    }
  }

  public isWebGL2Supported(): boolean {
    return this.ensureInitialized();
  }

  public gradeCanvas(
    sourceCanvas: HTMLCanvasElement,
    params: FilmGradeUniformParams
  ): HTMLCanvasElement | null {
    if (
      !this.ensureInitialized() ||
      !this.canvas ||
      !this.gl ||
      !this.program ||
      !this.texture
    ) {
      return null;
    }

    const rw = Math.max(256, Math.round(params.width));
    const rh = Math.max(256, Math.round(params.height));
    if (this.canvas.width !== rw || this.canvas.height !== rh) {
      this.canvas.width = rw;
      this.canvas.height = rh;
    }

    const gl = this.gl;
    gl.viewport(0, 0, rw, rh);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      sourceCanvas
    );

    const set1f = (name: string, val: number) => {
      const loc = gl.getUniformLocation(this.program!, name);
      if (loc) gl.uniform1f(loc, val);
    };
    const set1i = (name: string, val: number) => {
      const loc = gl.getUniformLocation(this.program!, name);
      if (loc) gl.uniform1i(loc, val);
    };
    const set2f = (name: string, x: number, y: number) => {
      const loc = gl.getUniformLocation(this.program!, name);
      if (loc) gl.uniform2f(loc, x, y);
    };
    const set3f = (name: string, rgb: [number, number, number]) => {
      const loc = gl.getUniformLocation(this.program!, name);
      if (loc) gl.uniform3f(loc, rgb[0], rgb[1], rgb[2]);
    };

    set1i("u_frame", 0);
    set1f("u_time", params.time);
    set2f("u_resolution", rw, rh);
    set1i("u_mode", MODE_TO_INT[params.mode] ?? 0);
    set3f("u_accent", hexToRgbNorm(params.accentHex, [0.07, 0.07, 0.08]));
    set1f("u_intensity", params.shaderIntensity);
    set1f("u_chromatic", params.chromaticAmount);
    set1f("u_grain", params.grainAmount);
    set1f("u_beat", params.beatFlash);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindVertexArray(null);
    return this.canvas;
  }

  public dispose(): void {
    if (this.gl && this.texture) {
      this.gl.deleteTexture(this.texture);
    }
    if (this.gl && this.program) {
      this.gl.deleteProgram(this.program);
    }
    if (this.gl && this.vao) {
      this.gl.deleteVertexArray(this.vao);
    }
    this.gl = null;
    this.program = null;
    this.vao = null;
    this.texture = null;
    this.canvas = null;
  }
}

let sharedCompositor: WebGL2TrailerCompositor | null = null;

export function getSharedTrailerWebGLCompositor(): WebGL2TrailerCompositor {
  if (!sharedCompositor) {
    sharedCompositor = new WebGL2TrailerCompositor();
  }
  return sharedCompositor;
}
