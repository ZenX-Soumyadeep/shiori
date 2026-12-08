export const glassVertexShader = /* glsl */ `
  uniform vec2 uPanelSize;

  varying vec3 vViewPosition;
  varying vec3 vViewNormal;
  varying vec2 vArtworkUv;
  varying float vRim;
  varying float vFrontFace;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);

    vViewPosition = -viewPosition.xyz;
    vViewNormal = normalize(normalMatrix * normal);
    vArtworkUv = position.xy / uPanelSize + 0.5;

    vFrontFace = step(0.999, normal.z);
    vRim = clamp(1.0 - abs(normal.z), 0.0, 1.0);

    gl_Position = projectionMatrix * viewPosition;
  }
`;

export const glassFragmentShader = /* glsl */ `
  uniform vec3 uTint;
  uniform vec3 uPlatinum;
  uniform vec2 uPanelSize;
  uniform float uCornerRadius;

  uniform sampler2D uArtworkMap;
  uniform vec2 uArtworkUvScale;
  uniform float uArtworkMix;

  varying vec3 vViewPosition;
  varying vec3 vViewNormal;
  varying vec2 vArtworkUv;
  varying float vRim;
  varying float vFrontFace;

  float roundedRectangleDistance(
    vec2 point,
    vec2 halfSize,
    float radius
  ) {
    vec2 q = abs(point) - halfSize + vec2(radius);

    return length(max(q, vec2(0.0))) +
      min(max(q.x, q.y), 0.0) -
      radius;
  }

  void main() {
    vec3 normal = normalize(vViewNormal);
    vec3 viewDirection = normalize(vViewPosition);

    float facing = clamp(
      abs(dot(normal, viewDirection)),
      0.0,
      1.0
    );

    float fresnel = pow(1.0 - facing, 2.4);
    float bevel = pow(clamp(vRim, 0.0, 1.0), 1.8);

    vec2 localPoint = (vArtworkUv - 0.5) * uPanelSize;

    float boundary = roundedRectangleDistance(
      localPoint,
      uPanelSize * 0.5,
      uCornerRadius
    );

    float edgeDistance = abs(boundary);
    float antialias = max(fwidth(boundary), 0.003);

    float outline = 1.0 - smoothstep(
      0.004,
      0.004 + antialias,
      edgeDistance
    );

    float edgeHalo = exp(-edgeDistance * 28.0);
    vec3 reflection = reflect(-viewDirection, normal);

    float broadPosition =
      reflection.x +
      reflection.y * 0.5 +
      vArtworkUv.x * 0.38 +
      0.24;

    float broadDistance = broadPosition * 4.0;
    float broadReflection = exp(
      -(broadDistance * broadDistance)
    );

    float narrowPosition =
      reflection.x -
      reflection.y * 0.25 +
      (vArtworkUv.x - 0.5) * 0.8 +
      0.85;

    float narrowDistance = narrowPosition * 10.0;
    float narrowReflection = exp(
      -(narrowDistance * narrowDistance)
    );

    vec3 keyDirection = normalize(vec3(-0.45, 0.65, 0.8));

    float keyHighlight = pow(
      max(dot(reflection, keyDirection), 0.0),
      42.0
    );

    vec3 bodyColor = mix(
      uTint * 0.32,
      uTint * 0.48 + uPlatinum * 0.24,
      broadReflection * 0.65
    );

    bodyColor +=
      uPlatinum * narrowReflection * 0.16 +
      uTint * edgeHalo * 0.18;

    vec3 coreColor =
      uTint * 0.95 +
      uPlatinum * 0.45;

    float coreStrength = clamp(
      max(outline, bevel * 0.35),
      0.0,
      1.0
    );

    vec3 glassColor = mix(
      bodyColor,
      coreColor,
      coreStrength
    );

    glassColor +=
      uPlatinum * keyHighlight * 0.5 +
      uTint * fresnel * 0.12;

    float glassAlpha = clamp(
      0.075 +
      broadReflection * 0.11 +
      narrowReflection * 0.055 +
      fresnel * 0.06 +
      edgeHalo * 0.08 +
      outline * 0.85 +
      bevel * 0.4,
      0.075,
      0.96
    );

    vec2 artworkUv =
      (vArtworkUv - 0.5) * uArtworkUvScale + 0.5;

    // Preserve the artwork's original colors.
    vec3 artworkColor = texture2D(
      uArtworkMap,
      artworkUv
    ).rgb;

    artworkColor += uPlatinum * (
      narrowReflection * 0.035 +
      keyHighlight * 0.08
    );

    float artworkInset = 1.0 - smoothstep(
      -0.12,
      -0.065,
      boundary
    );

    float artworkAmount =
      vFrontFace * artworkInset * uArtworkMix;

    vec3 color = mix(
      glassColor,
      artworkColor,
      artworkAmount * 0.94
    );

    // Firmer artwork opacity reduces overlapping-image ghosting.
    float alpha = mix(
      glassAlpha,
      0.92,
      artworkAmount
    );

    gl_FragColor = vec4(color, alpha);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
