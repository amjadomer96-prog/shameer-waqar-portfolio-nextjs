// The corridor's materials. Every tile carries its rectangle in the atlas
// (aRect: u, v, width, height), its project (aSeg) and that project's colour
// (aTint). Tiles far ahead stand half open, like shutters, and fold flat
// against the wall as you reach them. The same tiles are drawn a second time
// upside down (uMirror) as their reflection in the polished floor.

const DEPTH = 9;
const HALF = 1.6;

export const tileVertex = /* glsl */ `
  attribute vec4 aRect;
  attribute float aSeg;
  attribute float aIdx;
  attribute vec3 aTint;
  uniform float uHover;
  uniform float uLift;
  uniform float uFocus;
  uniform float uMirror;
  uniform float uSpeed;
  varying vec2 vUv;
  varying vec2 vLocal;
  varying vec4 vRect;
  varying vec3 vTint;
  varying float vSeg;
  varying float vDepth;
  varying float vRow;
  varying float vGate;
  varying float vBelow;
  void main() {
    vLocal = uv;
    vRect = aRect;
    vTint = aTint;
    // atlas rows run top-down and the texture is not flipped
    vUv = vec2(aRect.x + uv.x * aRect.z, aRect.y + (1.0 - uv.y) * aRect.w);
    vSeg = aSeg;
    // the hovered tile rises off its wall and grows a little; only in the
    // shader, so what the pointer tests against never moves
    vec3 p = position;
    float lift = (1.0 - step(0.5, abs(aIdx - uHover))) * uLift;
    p.xy *= 1.0 + 0.05 * lift;
    p.z += 0.16 * lift;

    vec4 mid = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float side = sign(mid.x) * step(${(HALF - 0.01).toFixed(2)}, abs(mid.x));
    float ahead = cameraPosition.z - mid.z;
    // shutters: hinged on the edge away from the camera, so a panel turns its
    // face to you while it is still ahead; a fast scroll holds them open longer
    float open = smoothstep(2.6, 8.0, ahead - abs(uSpeed) * 2.5) * abs(side) * uFocus;
    float a = open * 0.62 * side;
    float hinge = 0.8 * side;
    p.x -= hinge;
    p = vec3(cos(a) * p.x + sin(a) * p.z, p.y, -sin(a) * p.x + cos(a) * p.z);
    p.x += hinge;

    vec4 world = modelMatrix * instanceMatrix * vec4(p, 1.0);
    // the floor is a mirror in the tunnel, so its own tiles step aside
    float floorTile = step(mid.y, ${(-HALF + 0.01).toFixed(2)}) * uFocus;
    vBelow = 0.0;
    if (uMirror > 0.5) {
      world.y = ${(-HALF * 2).toFixed(2)} - world.y;
      vBelow = ${(-HALF).toFixed(2)} - world.y;
    }
    vRow = mid.y;
    vGate = max(0.0, -world.z - aSeg * ${DEPTH.toFixed(1)}); // how far past its project's gate
    vec4 mv = viewMatrix * world;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
    if (floorTile > 0.5 || (uMirror > 0.5 && uFocus < 0.5)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
`;

export const tileFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uActive;
  uniform vec3 uFog;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uFocus;
  uniform float uMirror;
  uniform float uSpeed;
  uniform float uVideo;
  uniform float uAlpha;
  varying vec2 vUv;
  varying vec2 vLocal;
  varying vec4 vRect;
  varying vec3 vTint;
  varying float vSeg;
  varying float vDepth;
  varying float vRow;
  varying float vGate;
  varying float vBelow;
  // held back: into shadow on the dark page, into the haze on the light one
  vec3 dim(vec3 c, float k) { return mix(c * k, mix(uFog, c, mix(k, 1.0, 0.35)), step(0.5, uFog.g)); }
  void main() {
    // seen from behind, a tile shows its image the right way round (never
    // mirrored text) and a little darker, so the far side of a ring recedes
    vec2 uv = vUv;
    bool front = uMirror > 0.5 ? !gl_FrontFacing : gl_FrontFacing;
    float back = front ? 0.0 : 1.0;
    if (back > 0.5) uv.x = vRect.x + (1.0 - vLocal.x) * vRect.z;
    // a reflection is softer than the thing itself
    float soft = uMirror * (1.2 + vBelow * 1.1);
    vec3 col = texture2D(uMap, uv, soft).rgb;
    // at speed the colours pull apart along the wall, inside each picture only
    float split = min(abs(uSpeed), 1.0) * 0.012 * uFocus * (1.0 - uMirror) * smoothstep(0.02, 0.1, vLocal.x) * smoothstep(0.98, 0.9, vLocal.x);
    if (split > 0.0008) {
      col.r = texture2D(uMap, uv + vec2(split * vRect.z, 0.0)).r;
      col.b = texture2D(uMap, uv - vec2(split * vRect.z, 0.0)).b;
    }
    if (uVideo > 0.5) col = sRGBTransferEOTF(vec4(col, 1.0)).rgb;
    col = dim(col, mix(1.0, 0.55, back));
    // the current project at full strength, the others held back a little
    float on = 1.0 - smoothstep(0.0, 0.6, abs(vSeg - uActive));
    col = dim(col, mix(1.0, mix(0.55, 1.0, on), uFocus));
    // the middle row is the lit one; the ceiling hangs in shade
    col = dim(col, mix(1.0, 1.0 - 0.3 * smoothstep(0.3, 1.0, abs(vRow)) - 0.35 * step(${(HALF - 0.01).toFixed(2)}, vRow), uFocus));
    // light from the project's own gate, washing down the walls behind it
    col += vTint * exp(-vGate * 1.9) * 0.2 * smoothstep(0.8, 3.5, vDepth) * uFocus;
    // a thin edge in its colour on the current project's tiles
    float edge = min(min(vLocal.x * 1.6, (1.0 - vLocal.x) * 1.6), min(vLocal.y, 1.0 - vLocal.y));
    col = mix(col, vTint, (1.0 - smoothstep(0.0, 0.012, edge)) * on * uFocus * 0.8);
    float fog = smoothstep(uFogNear, uFogFar, vDepth);
    float keep = 1.0;
    // a mirror gives back more the flatter you look along it, less with depth
    if (uMirror > 0.5) keep = mix(0.2, 0.5, smoothstep(1.0, 9.0, vDepth)) * exp(-vBelow * 0.55);
    gl_FragColor = vec4(mix(uFog, mix(col, uFog, fog), keep), uAlpha);
    #include <colorspace_fragment>
  }
`;

// The gates: a frame of light in each project's colour where its stretch of
// corridor begins, drawn as one glowing quad across the corridor.
export const gateVertex = /* glsl */ `
  attribute vec3 aTint;
  uniform float uMirror;
  varying vec2 vAt;
  varying vec3 vTint;
  varying float vDepth;
  void main() {
    vTint = aTint;
    vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vAt = world.xy;
    if (uMirror > 0.5) world.y = ${(-HALF * 2).toFixed(2)} - world.y;
    vec4 mv = viewMatrix * world;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

export const gateFragment = /* glsl */ `
  uniform float uMirror;
  uniform float uFocus;
  uniform float uFogFar;
  uniform vec3 uFog;
  varying vec2 vAt;
  varying vec3 vTint;
  varying float vDepth;
  void main() {
    vec2 q = abs(vAt) - ${(HALF - 0.045).toFixed(3)};
    float d = abs(max(q.x, q.y));
    float line = 1.0 - smoothstep(0.008, 0.008 + 0.004 + fwidth(d), d);
    float glow = exp(-d * 13.0) * 0.42 + exp(-d * 3.6) * 0.09;
    float seen = (1.0 - smoothstep(uFogFar * 0.55, uFogFar * 1.15, vDepth)) * smoothstep(0.1, 1.1, vDepth) * uFocus;
    seen *= mix(1.0, 0.34, uMirror);
    // on the dark page it is light, added; on the light page it is paint
    float day = step(0.5, uFog.g);
    vec3 col = (mix(vTint, vec3(1.0), 0.55 * (1.0 - day)) * line + vTint * glow) * seen;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
    gl_FragColor.a = day * min(1.0, line + glow) * seen;
  }
`;
