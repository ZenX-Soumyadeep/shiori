/** Independently authored rounded-rectangle normal field. No compiled reference code. */
export interface OpticalGeometry {
  width: number;
  height: number;
  radius: number;
  bezel: number;
}
export function normalizeGeometry(g: OpticalGeometry): OpticalGeometry {
  const width = Math.max(8, Math.min(2400, Math.round(g.width / 8) * 8 || 8));
  const height = Math.max(8, Math.min(1600, Math.round(g.height / 8) * 8 || 8));
  return {
    width,
    height,
    radius: Math.max(0, Math.min(g.radius, width / 2, height / 2)),
    bezel: Math.max(1, Math.min(80, g.bezel)),
  };
}
export function displacementPixels(input: OpticalGeometry) {
  const g = normalizeGeometry(input);
  const ratio = Math.min(1, 384 / Math.max(g.width, g.height));
  const width = Math.max(2, Math.round(g.width * ratio)),
    height = Math.max(2, Math.round(g.height * ratio));
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const px = (x + 0.5) / ratio - g.width / 2,
        py = (y + 0.5) / ratio - g.height / 2;
      const qx = Math.abs(px) - (g.width / 2 - g.radius),
        qy = Math.abs(py) - (g.height / 2 - g.radius);
      const ox = Math.max(qx, 0),
        oy = Math.max(qy, 0),
        magnitude = Math.hypot(ox, oy);
      const distance = magnitude + Math.min(Math.max(qx, qy), 0) - g.radius;
      const rim = Math.max(0, Math.min(1, 1 + distance / g.bezel));
      const strength = rim * rim * (3 - 2 * rim);
      const nx = magnitude
        ? (ox / magnitude) * Math.sign(px)
        : qx > qy
          ? Math.sign(px)
          : 0;
      const ny = magnitude
        ? (oy / magnitude) * Math.sign(py)
        : qy >= qx
          ? Math.sign(py)
          : 0;
      const i = (y * width + x) * 4;
      data[i] = 128 - nx * strength * 110;
      data[i + 1] = 128 - ny * strength * 110;
      data[i + 2] = 128;
      data[i + 3] = 255;
    }
  return { width, height, data };
}
const textures = new Map<string, string>();
export function displacementTexture(input: OpticalGeometry): string | null {
  const g = normalizeGeometry(input),
    key = JSON.stringify(g);
  const cached = textures.get(key);
  if (cached) return cached;
  const pixels = displacementPixels(g),
    canvas = document.createElement("canvas");
  canvas.width = pixels.width;
  canvas.height = pixels.height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const image = context.createImageData(pixels.width, pixels.height);
  image.data.set(pixels.data);
  context.putImageData(image, 0, 0);
  const texture = canvas.toDataURL("image/png");
  if (textures.size >= 32) textures.delete(textures.keys().next().value ?? "");
  textures.set(key, texture);
  canvas.width = canvas.height = 1;
  return texture;
}
