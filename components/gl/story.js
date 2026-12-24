import * as THREE from "three";
import { startStage } from "./stage";
import { LID, SCREEN, makeLaptop, typedScreen } from "./laptop";
import { isLight, pageColour } from "@/lib/scheme";
import { DESK, makeDesk } from "./desk";
import { studio } from "./studio";
import { flagger } from "./flag";
import { glyphAtlas } from "./glyphs";

const N = 116; // cells across the square photo
// How far each part of the picture stands forward: a head, over shoulders.
function relief(x, y) {
  const head = 1 - (x / 0.52) ** 2 - ((y - 0.24) / 0.68) ** 2;
  const nose = Math.exp(-((x - 0.03) ** 2) / 0.006 - (y - 0.2) ** 2 / 0.02) * 0.12;
  const body = 1 - (x / 1.15) ** 2 - ((y + 1.1) / 0.75) ** 2;
  return Math.max(Math.sqrt(Math.max(0, head)) * 0.5 + nose, Math.sqrt(Math.max(0, body)) * 0.26);
}

const WORK = [
  [["k", "import "], ["t", "{ idea } "], ["k", "from "], ["s", '"./client"'], ["t", ";"]],
  [],
  [["k", "export default "], ["f", "function "], ["t", "Portfolio() {"]],
  [["t", "  "], ["k", "const "], ["t", "projects = "], ["f", "useWork"], ["t", "();"]],
  [["t", "  "], ["k", "return "], ["t", "("]],
  [["f", "    <Tunnel "], ["s", "speed={scroll}"], ["f", ">"]],
  [["t", "      {projects."], ["f", "map"], ["t", "((p) => ("]],
  [["f", "        <Project "], ["s", "{...p}"], ["f", " />"]],
  [["t", "      ))}"]],
  [["f", "    </Tunnel>"]],
  [["t", "  );"]],
  [["t", "}"]],
];

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// The opening story, driven by the scroll through `section`:
//   1. Shameer at a desk, behind a laptop. The photograph turns into code from
//      the edges in; near the pointer the photograph shows through.
//   2. The code streams down into the laptop while the camera swings round to
//      his side of the desk.
//   3. The screen is a hole in this canvas. The corridor behind it shows
//      through, and the camera flies in.
// section gets --p (0 to 1) for the words that go with it.
export default function story(canvas, { section, photo }) {
  return startStage(canvas, ({ scene, camera, renderer }) => {
    const BG = pageColour();
    const day = isLight();
    const src = document.createElement("canvas");
    src.width = src.height = N;
    const ctx = src.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(photo, 0, 0, N, N);
    const px = ctx.getImageData(0, 0, N, N).data;
    const at = [];
    const rnd = [];
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const k = (j * N + i) * 4;
        if (px[k + 3] < 24) continue;
        const x = ((i + 0.5) / N) * 2 - 1;
        const y = 1 - ((j + 0.5) / N) * 2;
        at.push(x, y, relief(x, y), (px[k] * 0.299 + px[k + 1] * 0.587 + px[k + 2] * 0.114) / 255);
        rnd.push(Math.random(), Math.random(), Math.random(), Math.random());
      }
    }
    const plane = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = plane.index;
    geo.setAttribute("position", plane.attributes.position);
    geo.setAttribute("uv", plane.attributes.uv);
    geo.setAttribute("aAt", new THREE.InstancedBufferAttribute(new Float32Array(at), 4));
    geo.setAttribute("aRnd", new THREE.InstancedBufferAttribute(new Float32Array(rnd), 4));
    geo.instanceCount = at.length / 4;
    const photoMap = new THREE.Texture(photo);
    photoMap.colorSpace = THREE.SRGBColorSpace;
    photoMap.needsUpdate = true;
    const glyphs = glyphAtlas();
    const uniforms = {
      uPhoto: { value: photoMap }, uGlyphs: { value: glyphs }, uTime: { value: 0 }, uOut: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0.2) }, uR: { value: 3 }, uFlat: { value: 0 },
      uTo: { value: new THREE.Vector3() }, uSide: { value: new THREE.Vector3() }, uUp: { value: new THREE.Vector3() },
      uMint: { value: new THREE.Color(day ? "#0f5a3c" : "#3f8f6d") }, uWarm: { value: new THREE.Color(day ? "#d9500f" : "#ff8a4c") }, uDay: { value: day ? 1 : 0 },
    };
    const mesh = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: /* glsl */ `
          attribute vec4 aAt, aRnd;
          uniform float uTime, uOut, uR, uFlat; uniform vec2 uMouse; uniform vec3 uTo, uSide, uUp;
          varying vec2 vQ, vCell; varying float vLum, vReal, vFade, vFly; varying vec4 vRnd;
          mat3 spin(vec3 a, float r) { a = normalize(a); float s = sin(r), c = cos(r), o = 1.0 - c;
            return mat3(o*a.x*a.x+c, o*a.x*a.y-a.z*s, o*a.z*a.x+a.y*s, o*a.x*a.y+a.z*s, o*a.y*a.y+c, o*a.y*a.z-a.x*s, o*a.z*a.x-a.y*s, o*a.y*a.z+a.x*s, o*a.z*a.z+c); }
          void main() {
            vQ = uv; vCell = aAt.xy; vLum = aAt.w; vRnd = aRnd;
            // near the pointer the photograph comes back, with a ragged edge
            float d = distance(aAt.xy, uMouse) + (aRnd.x - 0.5) * 0.16 + sin(uTime * 1.4 + aRnd.y * 6.28) * 0.015;
            float real = 1.0 - smoothstep(uR * 0.72, uR, d);
            vec3 p = vec3(aAt.xy, aAt.z * uFlat);
            p.z += (1.0 - real) * uFlat * (0.018 * sin(aAt.x * 7.0 + uTime * 1.3 + aAt.y * 5.0) + (aRnd.z - 0.5) * 0.03);
            // pieces at the edge of the reveal lift as they turn over
            float turn = real * (1.0 - real) * 4.0;
            p.z += turn * 0.1;
            // top of the head goes last; each piece takes its own arc to the screen
            float o = clamp(uOut * 1.7 - (aAt.y + 1.0) * 0.2 - aRnd.x * 0.3, 0.0, 1.0);
            float f = o * o * (3.0 - 2.0 * o);
            vec3 to = uTo + uSide * (aRnd.y - 0.5) * 0.92 + uUp * (aRnd.z - 0.5) * 0.86;
            float arc = sin(f * 3.1416);
            p = mix(p, to, f) + vec3((aRnd.y - 0.5) * 1.5, 0.35 + aRnd.w * 0.75, (aRnd.z - 0.5) * 0.9 - 0.15) * arc;
            float a = arc * (aRnd.x - 0.5) * 1.4; p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
            vec3 q = vec3(position.xy * ${(2 / N).toFixed(6)} * (1.03 + arc * (0.5 + aRnd.z * 1.6)) * mix(1.0, 0.45, smoothstep(0.7, 1.0, f)), 0.0);
            q = spin(aRnd.yzw - 0.5 + vec3(0.01), turn * 3.1416 + arc * (2.0 + aRnd.w * 4.0)) * q;
            vec4 mv = modelViewMatrix * vec4(p + q, 1.0);
            vReal = real; vFly = f;
            vFade = smoothstep(0.12, 0.6, -mv.z) * (1.0 - smoothstep(0.93, 1.0, o)) * smoothstep(-1.0, -0.94, aAt.y);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform sampler2D uPhoto, uGlyphs; uniform float uTime; uniform vec3 uMint, uWarm; uniform float uDay;
          varying vec2 vQ, vCell; varying float vLum, vReal, vFade, vFly; varying vec4 vRnd;
          void main() {
            vec2 c = vCell * 0.5 + 0.5;
            vec4 exact = texture2D(uPhoto, c + (vQ - 0.5) / ${N}.0);
            vec3 flat_ = texture2D(uPhoto, c).rgb;
            // the darker the spot, the lighter the character; some keep changing
            float tick = floor(uTime * (2.0 + vRnd.x * 5.0) + vRnd.y * 40.0);
            float jump = step(0.86, vRnd.z) * (fract(sin(tick * 12.98 + vRnd.w * 78.2) * 43758.5) - 0.5) * 9.0;
            float idx = clamp(floor(3.0 + pow(vLum, 0.75) * 12.0 + jump), 1.0, 15.0);
            float ink = texture2D(uGlyphs, vec2((idx + vQ.x) / 16.0, vQ.y)).a;
            vec3 code = mix(uMint * (0.35 + vRnd.w * 0.9), flat_ * 1.55 + 0.03, smoothstep(0.12, 0.42, vLum));
            // on paper the light parts need ink too
            code = mix(code, mix(uMint * (0.5 + vRnd.w * 0.7), flat_ * 0.62, smoothstep(0.12, 0.42, vLum)), uDay);
            code = mix(code, uWarm, step(0.975, vRnd.y) * 0.9);
            float real = smoothstep(0.35, 0.65, vReal) * (1.0 - smoothstep(0.0, 0.12, vFly));
            vec4 col = mix(vec4(code, ink), exact, real);
            if (col.a * vFade < 0.02) discard;
            gl_FragColor = vec4(col.rgb, col.a * vFade);
            #include <colorspace_fragment>
          }`,
      })
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    // in the chair: behind the far edge of the desk, which hides where he ends
    mesh.position.set(0, -0.04, -0.78);
    scene.add(mesh);

    renderer.setClearColor(BG, 1);
    scene.fog = new THREE.Fog(BG, 4.6, 9);
    const clean = studio(scene, renderer, 0.6, true);
    const code = typedScreen(WORK, "portfolio.jsx");
    const laptop = makeLaptop(code.map, { hole: true });
    laptop.root.position.set(0, DESK, 0.78);
    scene.add(laptop.root);
    makeDesk(scene);

    // where the screen is, for the code to land on and the camera to enter
    scene.updateMatrixWorld(true);
    const at0 = laptop.screen.getWorldPosition(new THREE.Vector3());
    const out0 = new THREE.Vector3(0, Math.sin(LID), -Math.cos(LID));
    const up0 = new THREE.Vector3(0, Math.cos(LID), Math.sin(LID));
    uniforms.uTo.value.copy(at0).sub(mesh.position).addScaledVector(out0, 0.012);
    uniforms.uSide.value.set(SCREEN[0], 0, 0);
    uniforms.uUp.value.copy(up0).multiplyScalar(SCREEN[1]);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const from = (d) => at0.clone().addScaledVector(out0, d);
    const KEYS = [0, 0.27, 0.48, 0.7, 1];
    const eye = new THREE.CatmullRomCurve3([V(0, 0.55, 4.5), V(2.5, 0.85, 3.1), V(2.35, 0.75, -0.9), from(2.05), from(0.1)], false, "catmullrom", 0.5);
    const look = new THREE.CatmullRomCurve3([V(0, -0.12, 0), V(0.05, -0.4, 0.4), at0.clone().add(V(0, -0.05, 0)), at0.clone(), at0.clone().addScaledVector(out0, -1)], false, "catmullrom", 0.4);
    const along = (p) => {
      let k = 0;
      while (k < KEYS.length - 2 && p > KEYS[k + 1]) k++;
      return (k + Math.min(1, Math.max(0, (p - KEYS[k]) / (KEYS[k + 1] - KEYS[k])))) / (KEYS.length - 1);
    };
    camera.fov = 32;
    camera.near = 0.03;
    let view = { w: 1, h: 1 };
    let p = 0;
    let typed = 0;
    const eyeAt = new THREE.Vector3();
    const lookAt = new THREE.Vector3();
    const plane2 = new THREE.Vector3();
    const mouse = { x: 0, y: 0, px: 0, py: 0, at: -1e9 };
    const move = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.px = e.clientX / window.innerWidth - 0.5;
      mouse.py = e.clientY / window.innerHeight - 0.5;
      // onto the plane the face is in
      plane2.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2, 0.5).unproject(camera).sub(camera.position);
      const k = (mesh.position.z + 0.3 - camera.position.z) / plane2.z;
      mouse.x = camera.position.x + plane2.x * k - mesh.position.x;
      mouse.y = camera.position.y + plane2.y * k - mesh.position.y;
      mouse.at = performance.now();
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    let age = 0;
    const flag = flagger("story");
    return {
      resize(w, h) {
        view = { w, h };
      },
      frame(dt, t) {
        const held = canvas.dataset.hold !== undefined; // scripts/intro-stills.mjs
        if (!held) age += dt;
        uniforms.uTime.value = t;
        const s = section.getBoundingClientRect();
        const want = Math.max(0, Math.min(1, -s.top / Math.max(1, s.height - view.h)));
        p += (want - p) * Math.min(1, dt * 7);
        section.style.setProperty("--p", p.toFixed(4));
        // tells the corridor behind whether it can be seen yet
        flag(s.bottom <= view.h * 0.5 ? null : p < 0.55 ? "covers" : "opens");
        uniforms.uOut.value = smooth(0.05, 0.56, p);
        // the relief grows as the photograph turns to code
        uniforms.uFlat.value += (1 - uniforms.uFlat.value) * Math.min(1, dt * (age > 0.7 ? 1.4 : 0));
        const over = performance.now() - mouse.at < 2200 && Math.abs(mouse.x) < 1.1 && Math.abs(mouse.y) < 1.1;
        // left alone, the reveal wanders over the face by itself
        const tx = over ? mouse.x : 0.02 + Math.sin(t * 0.55) * 0.3;
        const ty = over ? mouse.y : 0.24 + Math.sin(t * 0.83) * 0.2;
        const k = Math.min(1, dt * (over ? 7 : 1.6));
        uniforms.uMouse.value.x += (tx - uniforms.uMouse.value.x) * k;
        uniforms.uMouse.value.y += (ty - uniforms.uMouse.value.y) * k;
        if (age > 0.7) uniforms.uR.value += ((over ? 0.5 : 0.42) - uniforms.uR.value) * Math.min(1, dt * 1.5);

        // the faster you scroll, the faster it types; done before the camera goes in
        typed = Math.min(code.total, Math.max(typed + dt * 9, code.total * smooth(0.12, 0.6, p)));
        if (typed >= code.total && p < 0.05) typed = 0;
        code.draw(typed, Math.floor(t * 2) % 2 === 0);
        laptop.type(dt, p < 0.6 ? 1 : 0);
        // once inside the screen there is nothing of this scene left to see
        canvas.style.visibility = p > 0.985 ? "hidden" : "";
        laptop.screen.material.opacity = 1 - smooth(0.6, 0.82, p);
        laptop.shine.visible = p < 0.8;

        const u = along(p);
        eye.getPoint(u, eyeAt);
        look.getPoint(u, lookAt);
        const sway = held ? 0 : 1 - smooth(0.55, 0.75, p);
        camera.position.set(eyeAt.x + (mouse.px * 0.35 + Math.sin(t * 0.35) * 0.05) * sway, eyeAt.y - mouse.py * 0.2 * sway, eyeAt.z);
        camera.lookAt(lookAt);
        // start with room for the words, end dead centre
        const aside = 1 - smooth(0.02, 0.3, p);
        const tall = view.h > view.w;
        camera.fov = tall ? 32 + 18 * (1 - smooth(0.62, 0.85, p)) : 32;
        camera.setViewOffset(view.w, view.h, tall ? 0 : -view.w * 0.17 * aside, tall ? view.h * 0.17 * aside : 0, view.w, view.h);
      },
      away: () => flag(null),
      dispose() {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerdown", move);
        section.style.removeProperty("--p");
        flag(null);
        clean();
        code.map.dispose();
        laptop.dispose();
        plane.dispose();
        photoMap.dispose();
        glyphs.dispose();
      },
    };
  });
}
