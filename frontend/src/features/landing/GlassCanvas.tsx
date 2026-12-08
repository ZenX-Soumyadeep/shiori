import { Canvas, useThree } from "@react-three/fiber";
import type { RefObject } from "react";
import { useEffect } from "react";

import GlassPanels from "./GlassPanels";

interface GlassCanvasProps {
  active: boolean;
  pointer: RefObject<{ x: number; y: number }>;
  onFailure: () => void;
}

function RendererLifecycle({ onFailure }: { onFailure: () => void }) {
  const renderer = useThree((state) => state.gl);

  useEffect(() => {
    const canvas = renderer.domElement;
    const previousShaderError = renderer.debug.onShaderError;

    function handleContextLoss(event: Event) {
      event.preventDefault();
      onFailure();
    }

    renderer.debug.onShaderError = (...details) => {
      console.error(
        "SHIORI glass shader failed; using the static fallback.",
        ...details,
      );

      onFailure();
    };

    canvas.addEventListener("webglcontextlost", handleContextLoss);

    return () => {
      canvas.removeEventListener("webglcontextlost", handleContextLoss);

      renderer.debug.onShaderError = previousShaderError;
    };
  }, [renderer, onFailure]);

  return null;
}

export default function GlassCanvas({
  active,
  pointer,
  onFailure,
}: GlassCanvasProps) {
  return (
    <Canvas
      camera={{
        position: [0, 0, 10],
        fov: 38,
        near: 0.1,
        far: 50,
      }}
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      gl={{
        alpha: true,
        antialias: true,
        stencil: false,
        powerPreference: "low-power",
      }}
      resize={{ scroll: false }}
      fallback={null}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
    >
      <RendererLifecycle onFailure={onFailure} />
      <GlassPanels pointer={pointer} />
    </Canvas>
  );
}
