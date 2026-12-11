import { useFrame, useThree } from "@react-three/fiber";
import type { RefObject } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { Group, Mesh, Texture } from "three";
import {
  Color,
  DataTexture,
  ExtrudeGeometry,
  FrontSide,
  MathUtils,
  ShaderMaterial,
  Shape,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
} from "three";

import { CURATED_HERO_ARTWORK, type HeroArtwork } from "./heroArtwork";
import { glassFragmentShader, glassVertexShader } from "./shaders/glass";
import { dominantArtworkColor } from "../../utils/artworkColor";

interface GlassPanelsProps {
  pointer: RefObject<{ x: number; y: number }>;
  artworks?: readonly HeroArtwork[];
}

type PanelSurface = ReturnType<typeof createPanelSurface>;

interface PanelResources {
  geometry: ExtrudeGeometry;
  clearSurface: PanelSurface;
  artworkSurfaces: PanelSurface[];
}

const PANEL_WIDTH = 3.4;
const PANEL_HEIGHT = 2.2;
const PANEL_RADIUS = 0.08;
const PANEL_ASPECT = PANEL_WIDTH / PANEL_HEIGHT;

const PATH_START = -0.85;
const PATH_LENGTH = 2.7;
const MOVEMENT_SPEED = 0.009;
const MAX_ARTWORKS = 6;

function createPanelGeometry(): ExtrudeGeometry {
  const halfWidth = PANEL_WIDTH / 2;
  const halfHeight = PANEL_HEIGHT / 2;
  const radius = PANEL_RADIUS;
  const shape = new Shape();

  shape.moveTo(-halfWidth + radius, -halfHeight);
  shape.lineTo(halfWidth - radius, -halfHeight);
  shape.quadraticCurveTo(
    halfWidth,
    -halfHeight,
    halfWidth,
    -halfHeight + radius,
  );

  shape.lineTo(halfWidth, halfHeight - radius);
  shape.quadraticCurveTo(halfWidth, halfHeight, halfWidth - radius, halfHeight);

  shape.lineTo(-halfWidth + radius, halfHeight);
  shape.quadraticCurveTo(
    -halfWidth,
    halfHeight,
    -halfWidth,
    halfHeight - radius,
  );

  shape.lineTo(-halfWidth, -halfHeight + radius);
  shape.quadraticCurveTo(
    -halfWidth,
    -halfHeight,
    -halfWidth + radius,
    -halfHeight,
  );

  shape.closePath();

  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.12,
    steps: 1,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    curveSegments: 8,
  });

  geometry.center();
  geometry.computeBoundingSphere();

  return geometry;
}
function sampleArtworkTint(image: HTMLImageElement, uvScale: Vector2): Color {
  const fallback = new Color("#ffc247");

  try {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;

    const context = canvas.getContext("2d");
    if (!context) return fallback;

    // Sample the same centered crop displayed by the shader.
    const cropWidth = image.naturalWidth * uvScale.x;
    const cropHeight = image.naturalHeight * uvScale.y;

    context.drawImage(
      image,
      (image.naturalWidth - cropWidth) / 2,
      (image.naturalHeight - cropHeight) / 2,
      cropWidth,
      cropHeight,
      0,
      0,
      canvas.width,
      canvas.height,
    );

    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;

    const dominant = dominantArtworkColor(pixels);

    if (!dominant) {
      return new Color("#cbd2dc");
    }

    const color = new Color().setRGB(
      dominant.red / dominant.weight / 255,
      dominant.green / dominant.weight / 255,
      dominant.blue / dominant.weight / 255,
      SRGBColorSpace,
    );

    const hsl = color.getHSL({ h: 0, s: 0, l: 0 }, SRGBColorSpace);

    // Keep the sampled hue, with enough lightness for glass edges.
    return color.setHSL(
      hsl.h,
      MathUtils.clamp(hsl.s, 0.3, 0.85),
      MathUtils.clamp(hsl.l, 0.5, 0.68),
      SRGBColorSpace,
    );
  } catch {
    // Pixel reads can fail for images without suitable CORS access.
    return fallback;
  }
}

function createPanelSurface(fallbackTexture: Texture) {
  const uniforms = {
    uTint: { value: new Color("#ffc247") },
    uPlatinum: { value: new Color("#f4f5f7") },
    uPanelSize: {
      value: new Vector2(PANEL_WIDTH, PANEL_HEIGHT),
    },
    uCornerRadius: { value: PANEL_RADIUS },
    uArtworkMap: { value: fallbackTexture },
    uArtworkUvScale: { value: new Vector2(1, 1) },
    uArtworkMix: { value: 0 },
  };

  const material = new ShaderMaterial({
    uniforms,
    vertexShader: glassVertexShader,
    fragmentShader: glassFragmentShader,
    transparent: true,
    depthWrite: false,
    side: FrontSide,
    toneMapped: false,
  });

  return {
    material,
    uniforms,
    ready: false,
    tintTarget: new Color("#ffc247"),
  };
}

export default function GlassPanels({
  pointer,
  artworks = CURATED_HERO_ARTWORK,
}: GlassPanelsProps) {
  const renderer = useThree((state) => state.gl);
  const compact = useThree((state) => state.size.width < 768);
  const panelCount = compact ? 28 : 44;

  const ribbonRef = useRef<Group>(null);
  const panelRefs = useRef<Array<Mesh | null>>([]);
  const phaseRef = useRef(0);

  const [resources, setResources] = useState<PanelResources | null>(null);

  useLayoutEffect(() => {
    let disposed = false;

    const geometry = createPanelGeometry();

    const fallbackTexture = new DataTexture(
      new Uint8Array([0, 0, 0, 255]),
      1,
      1,
    );

    fallbackTexture.colorSpace = SRGBColorSpace;
    fallbackTexture.needsUpdate = true;

    const clearSurface = createPanelSurface(fallbackTexture);
    const artworkSurfaces: PanelSurface[] = [];
    const surfacesByUrl = new Map<string, PanelSurface>();
    const textures = new Set<Texture>();

    const loader = new TextureLoader();

    const anisotropy = Math.max(
      1,
      Math.min(4, renderer.capabilities.getMaxAnisotropy()),
    );

    for (const artwork of artworks.slice(0, MAX_ARTWORKS)) {
      const url = artwork.imageUrl?.trim();

      if (!url || surfacesByUrl.has(url)) continue;

      const surface = createPanelSurface(fallbackTexture);

      surfacesByUrl.set(url, surface);
      artworkSurfaces.push(surface);

      const texture = loader.load(
        url,
        (loadedTexture) => {
          if (disposed) {
            loadedTexture.dispose();
            return;
          }

          const image = loadedTexture.image;

          if (image.naturalWidth === 0 || image.naturalHeight === 0) {
            loadedTexture.dispose();
            return;
          }

          loadedTexture.colorSpace = SRGBColorSpace;
          loadedTexture.anisotropy = anisotropy;
          loadedTexture.needsUpdate = true;

          const imageAspect = image.naturalWidth / image.naturalHeight;

          const uvScale = surface.uniforms.uArtworkUvScale.value;

          if (imageAspect > PANEL_ASPECT) {
            uvScale.set(PANEL_ASPECT / imageAspect, 1);
          } else {
            uvScale.set(1, imageAspect / PANEL_ASPECT);
          }

          surface.tintTarget.copy(sampleArtworkTint(image, uvScale));

          surface.uniforms.uArtworkMap.value = loadedTexture;
          surface.ready = true;
        },
        undefined,
        () => {
          if (disposed) return;

          console.warn(
            `SHIORI: artwork for "${artwork.title}" could not load. ` +
              "Keeping the amber glass surface.",
          );
        },
      );

      textures.add(texture);
    }

    setResources({
      geometry,
      clearSurface,
      artworkSurfaces,
    });

    return () => {
      disposed = true;

      geometry.dispose();
      clearSurface.material.dispose();

      for (const surface of artworkSurfaces) {
        surface.material.dispose();
      }

      for (const texture of textures) {
        texture.dispose();
      }

      fallbackTexture.dispose();
    };
  }, [artworks, renderer]);

  useFrame(({ viewport }, delta) => {
    const ribbon = ribbonRef.current;
    if (!ribbon || !resources) return;

    const dt = Math.min(delta, 0.05);

    for (const surface of resources.artworkSurfaces) {
      const artworkMix = surface.uniforms.uArtworkMix;

      artworkMix.value = MathUtils.damp(
        artworkMix.value,
        surface.ready ? 1 : 0,
        4,
        dt,
      );

      surface.uniforms.uTint.value.lerp(
        surface.tintTarget,
        1 - Math.exp(-4 * dt),
      );
    }

    phaseRef.current = (phaseRef.current + dt * MOVEMENT_SPEED) % 1;

    const { width, height } = viewport;
    const target = pointer.current;

    ribbon.rotation.x = MathUtils.damp(
      ribbon.rotation.x,
      target.y * 0.12,
      3.5,
      dt,
    );

    ribbon.rotation.y = MathUtils.damp(
      ribbon.rotation.y,
      target.x * 0.18,
      3.5,
      dt,
    );

    ribbon.rotation.z = MathUtils.damp(
      ribbon.rotation.z,
      -target.x * 0.025,
      3.5,
      dt,
    );

    ribbon.position.x = MathUtils.damp(
      ribbon.position.x,
      target.x * width * 0.04,
      3,
      dt,
    );

    ribbon.position.y = MathUtils.damp(
      ribbon.position.y,
      target.y * height * 0.03,
      3,
      dt,
    );

    const panelScale = compact
      ? Math.min((width * 0.92) / PANEL_WIDTH, (height * 0.4) / PANEL_HEIGHT)
      : Math.min((width * 0.29) / PANEL_WIDTH, (height * 0.62) / PANEL_HEIGHT);

    for (let index = 0; index < panelCount; index += 1) {
      const panel = panelRefs.current[index];
      if (!panel) continue;

      const progress = (index / panelCount + phaseRef.current) % 1;

      const t = PATH_START + progress * PATH_LENGTH;
      const bend = t - 0.5;

      panel.position.set(
        bend * width * 1.02 +
          Math.sin(bend * 2) * height * 0.065 -
          width * 0.015,
        -bend * height * 1.58 + Math.sin(bend * 2) * height * 0.04,
        Math.sin(bend * 2.2) * 0.65,
      );

      // Combined X/Y/Z tilt produces an oblique glass fan.
      panel.rotation.set(
        -0.6 + Math.sin(bend * 1.8) * 0.14,
        -0.6 + Math.sin(bend * 1.6 + 0.4) * 0.16,
        -0.65 + Math.sin(bend * 1.5) * 0.14,
      );

      panel.scale.setScalar(panelScale);
    }
  });

  if (!resources) return null;

  return (
    <group ref={ribbonRef} dispose={null}>
      {Array.from({ length: panelCount }, (_, index) => {
        const artworkCount = resources.artworkSurfaces.length;

        const surface =
          artworkCount > 0
            ? (resources.artworkSurfaces[index % artworkCount] ??
              resources.clearSurface)
            : resources.clearSurface;

        return (
          <mesh
            key={index}
            ref={(mesh) => {
              panelRefs.current[index] = mesh;
            }}
            geometry={resources.geometry}
            material={surface.material}
          />
        );
      })}
    </group>
  );
}
