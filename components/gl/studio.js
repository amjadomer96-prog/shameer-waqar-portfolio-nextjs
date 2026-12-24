import * as THREE from "three";
import { isLight } from "@/lib/scheme";

// Light like a product photograph: a room with softboxes, for metal, glaze and
// glass to reflect; dark, or pale by day on the light page. With shadows, the lamps that ask for them cast them;
// they are drawn once, since nothing on the desk moves (set
// renderer.shadowMap.needsUpdate after moving something). Returns a cleaner.
export function studio(scene, renderer, strength = 0.7, shadows = false) {
  renderer.toneMapping = THREE.NeutralToneMapping;
  if (shadows) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
  }
  const room = new THREE.Scene();
  const box = new THREE.BoxGeometry(1, 1, 1);
  const wall = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: isLight() ? "#c3cbc6" : "#1b1f1e", side: THREE.BackSide }));
  wall.scale.set(20, 12, 20);
  room.add(wall);
  const lamp = (color, power, w, h, d, x, y, z) => {
    const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) }));
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    room.add(m);
  };
  lamp("#fff4e6", 9, 9, 0.1, 3, 0, 5.6, 2);
  lamp("#fff4e6", 7, 0.1, 6, 2.2, -9, 1.5, -3);
  lamp("#ffd2ad", 6, 0.1, 5, 1.4, 9, 1.5, 3);
  lamp("#dff3ea", 4, 5, 2.4, 0.1, 2, 2.5, -9);
  lamp("#fff4e6", 3, 7, 1.2, 0.1, -2, 3, 9);
  // on the floor in front: what the back of the open lid sees
  lamp("#dfe5e4", 1.5, 5, 0.1, 9, -6, -5.8, 4.5);
  lamp("#dfe5e4", 0.85, 5, 0.1, 9, -1, -5.8, 4.5);
  lamp("#dfe5e4", 0.4, 6, 0.1, 9, 4.5, -5.8, 4.5);
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(room, 0.015).texture;
  pm.dispose();
  box.dispose();
  room.children.forEach((m) => m.material.dispose());
  scene.environment = env;
  scene.environmentIntensity = strength;
  return () => env.dispose();
}

// Glass over a screen: adds only its reflections, and leaves the canvas's own
// transparency alone (the laptop's screen can be a hole).
export const gloss = () => {
  const m = new THREE.MeshStandardMaterial({
    color: "#000",
    roughness: 0.1,
    depthWrite: false,
    transparent: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });
  // the softboxes only: bare lamps would burn white dots into the screen
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular = vec3(0.0);").replace("#include <opaque_fragment>", "outgoingLight *= 0.1;\n#include <opaque_fragment>");
  };
  return m;
};
