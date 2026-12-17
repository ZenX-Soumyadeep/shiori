declare module "vanta/dist/vanta.fog.min" {
  type FogOptions = {
    el: HTMLElement;
    THREE: typeof import("three");
    mouseControls?: boolean;
    touchControls?: boolean;
    gyroControls?: boolean;
    highlightColor?: number;
    midtoneColor?: number;
    lowlightColor?: number;
    baseColor?: number;
    backgroundColor?: number;
    backgroundAlpha?: number;
    blurFactor?: number;
    speed?: number;
    zoom?: number;
    scale?: number;
    scaleMobile?: number;
  };
  type FogEffect = { destroy: () => void };
  const fog: (options: FogOptions) => FogEffect | null | undefined;
  export default fog;
}
