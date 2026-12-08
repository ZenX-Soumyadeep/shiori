/** Shared saturated-color bucket sampling, extracted from the landing glass engine. */
export function dominantArtworkColor(pixels: ArrayLike<number>) {
  const buckets = new Map<
    number,
    { red: number; green: number; blue: number; weight: number }
  >();
  for (let offset = 0; offset < pixels.length; offset += 4) {
    const red = pixels[offset] ?? 0,
      green = pixels[offset + 1] ?? 0,
      blue = pixels[offset + 2] ?? 0;
    if ((pixels[offset + 3] ?? 0) < 128) continue;
    const maximum = Math.max(red, green, blue),
      minimum = Math.min(red, green, blue);
    if (maximum < 48 || minimum > 238) continue;
    const saturation = (maximum - minimum) / maximum;
    if (saturation < 0.14) continue;
    const key = ((red >> 5) << 6) | ((green >> 5) << 3) | (blue >> 5);
    const weight = 0.2 + saturation * saturation;
    const bucket = buckets.get(key) ?? { red: 0, green: 0, blue: 0, weight: 0 };
    bucket.red += red * weight;
    bucket.green += green * weight;
    bucket.blue += blue * weight;
    bucket.weight += weight;
    buckets.set(key, bucket);
  }
  let dominant:
    { red: number; green: number; blue: number; weight: number } | undefined;
  for (const bucket of buckets.values())
    if (!dominant || bucket.weight > dominant.weight) dominant = bucket;
  return dominant;
}
