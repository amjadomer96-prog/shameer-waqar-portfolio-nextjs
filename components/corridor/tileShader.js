// One material for every tile. Each instance carries its rectangle in the
// atlas (aRect: u, v, width, height) and its project (aSeg). The project the
// camera is in stays at full colour with an accent edge; the rest of the
// corridor recedes into fog the colour of the page.

export const tileVertex = /* glsl */ `
  attribute vec4 aRect;
  attribute float aSeg;
  attribute float aIdx;
  uniform float uHover;
  uniform float uLift;
  varying vec2 vUv;
  varying vec2 vLocal;
  varying vec4 vRect;
  varying float vSeg;
  varying float vDepth;
  void main() {
    vLocal = uv;
    vRect = aRect;
    // atlas rows run top-down and the texture is not flipped
    vUv = vec2(aRect.x + uv.x * aRect.z, aRect.y + (1.0 - uv.y) * aRect.w);
    vSeg = aSeg;
    // the hovered tile rises off its wall and grows a little; only in the
    // shader, so what the pointer tests against never moves
    vec3 p = position;
    float lift = (1.0 - step(0.5, abs(aIdx - uHover))) * uLift;
    p.xy *= 1.0 + 0.05 * lift;
    p.z += 0.16 * lift;
    vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

export const tileFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uActive;
  uniform vec3 uAccent;
  uniform vec3 uFog;
  uniform float uFogNear;
  uniform float uFogFar;
  uniform float uFocus;
  varying vec2 vUv;
  varying vec2 vLocal;
  varying vec4 vRect;
  varying float vSeg;
  varying float vDepth;
  void main() {
    // seen from behind, a tile shows its image the right way round (never
    // mirrored text) and a little darker, so the far side of a ring recedes
    vec2 uv = vUv;
    float back = gl_FrontFacing ? 0.0 : 1.0;
    if (back > 0.5) uv.x = vRect.x + (1.0 - vLocal.x) * vRect.z;
    vec3 col = texture2D(uMap, uv).rgb * mix(1.0, 0.55, back);
    // the current project at full strength, the others held back a little
    float on = 1.0 - smoothstep(0.0, 0.6, abs(vSeg - uActive));
    col *= mix(1.0, mix(0.5, 1.0, on), uFocus);
    // a thin accent edge on the current project's tiles, never over the image
    float edge = min(min(vLocal.x, 1.0 - vLocal.x), min(vLocal.y, 1.0 - vLocal.y));
    float rim = (1.0 - smoothstep(0.0, 0.012, edge)) * on * uFocus;
    col = mix(col, uAccent, rim);
    float fog = smoothstep(uFogNear, uFogFar, vDepth);
    gl_FragColor = vec4(mix(col, uFog, fog), 1.0);
    #include <colorspace_fragment>
  }
`;
