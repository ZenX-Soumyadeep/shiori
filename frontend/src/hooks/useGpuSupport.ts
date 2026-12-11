import { useEffect, useState } from "react";

type GpuSupport = "checking" | "supported" | "reduced-motion" | "unavailable";

let cachedWebGL2Support: boolean | undefined;

function supportsWebGL2(): boolean {
  if (cachedWebGL2Support !== undefined) {
    return cachedWebGL2Support;
  }

  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;

  try {
    const context = canvas.getContext("webgl2", {
      powerPreference: "low-power",
      failIfMajorPerformanceCaveat: true,
    });

    cachedWebGL2Support = context !== null;

    context?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cachedWebGL2Support = false;
  }

  return cachedWebGL2Support;
}

export default function useGpuSupport(): GpuSupport {
  const [support, setSupport] = useState<GpuSupport>("checking");

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function updateSupport() {
      if (motion.matches) {
        setSupport("reduced-motion");
        return;
      }

      setSupport(supportsWebGL2() ? "supported" : "unavailable");
    }

    updateSupport();
    motion.addEventListener("change", updateSupport);

    return () => {
      motion.removeEventListener("change", updateSupport);
    };
  }, []);

  return support;
}
