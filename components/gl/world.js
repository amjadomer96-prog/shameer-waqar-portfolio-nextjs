import * as THREE from "three";
import { startStage } from "./stage";
import { isLight, pageColour } from "@/lib/scheme";

const PLACES = { Karachi: [24.9, 67], UK: [54, -2], Europe: [48, 14], USA: [39, -98], Canada: [57, -108], Australia: [-25, 134] };
const on = (lat, lon, r = 1) => {
  const a = (lat * Math.PI) / 180;
  const o = (lon * Math.PI) / 180;
  return new THREE.Vector3(Math.cos(a) * Math.sin(o) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(o) * r);
};
// the view travels: [progress, lat, lon, distance]
const ROUTE = [[0, 22, 64, 2.3], [0.14, 24, 58, 3.1], [0.36, 40, 12, 3.7], [0.62, 40, -82, 3.7], [0.92, -8, -222, 3.7], [1, -8, -226, 3.8]];

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Where the work goes: the Earth from orbit, and a line from Karachi to each
// place, drawn as the globe turns to it. On the dark page it is night, with the
// cities lit; on the light page it is day. Pictures: NASA (public domain);
// clouds: three.js examples (MIT).
export default function world(canvas, { section }) {
  return startStage(canvas, ({ scene, camera, renderer }) => {
    const day = isLight();
    renderer.setClearColor(pageColour(), 1);
    const warm = new THREE.Color(day ? "#e2500f" : "#ff8a4c");
    const uTime = { value: 0 };
    const uSun = { value: new THREE.Vector3(0, 0, 1) };
    const uAir = { value: new THREE.Color(day ? "#5b9fd8" : "#6fb4ff") };
    const small = window.innerWidth < 900;
    const maps = [];
    const picture = (name, colour) => {
      const t = new THREE.TextureLoader().load(`/images/earth/${name}.webp`);
      if (colour) t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping;
      t.anisotropy = 8;
      maps.push(t);
      return t;
    };
    const ball = /* glsl */ `
      varying vec3 vN, vW; varying vec2 vUv;
      void main() {
        vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`;
    const sphere = new THREE.SphereGeometry(1, 128, 96);
    const earth = new THREE.Mesh(
      sphere,
      new THREE.ShaderMaterial({
        uniforms: { uTime, uSun, uAir, uDay: { value: picture("day", true) }, uNight: { value: picture(small ? "night-s" : "night", true) }, uClouds: { value: picture("clouds") }, uLit: { value: day ? 1 : 0 } },
        vertexShader: ball,
        fragmentShader: /* glsl */ `
          uniform sampler2D uDay, uNight, uClouds; uniform vec3 uSun, uAir; uniform float uTime, uLit;
          varying vec3 vN, vW; varying vec2 vUv;
          void main() {
            vec3 n = normalize(vN), e = normalize(cameraPosition - vW);
            vec3 ground = texture2D(uDay, vUv).rgb;
            float sea = smoothstep(0.0, 0.05, ground.b - ground.r * 1.15);
            // the picture's sea is nearly black: give it the blue of open water
            ground = mix(ground * 1.12, ground * 1.5 + vec3(0.004, 0.028, 0.07), sea);
            vec2 drift = vec2(uTime * 0.0012, 0.0);
            float cloud = texture2D(uClouds, vUv + drift).r;
            float shadow = texture2D(uClouds, vUv + drift + vec2(0.0035, -0.002)).r;
            float sun = dot(n, uSun);
            float lit = smoothstep(-0.12, 0.42, sun);
            vec3 half_ = normalize(uSun + e);
            float glint = pow(max(dot(n, half_), 0.0), 46.0) * sea * (1.0 - cloud);
            vec3 noon = ground * (1.0 - shadow * 0.4);
            noon = mix(noon, vec3(0.93, 0.95, 0.97), cloud * 0.82) * (0.1 + 1.12 * max(sun, 0.0)) + vec3(1.0, 0.9, 0.75) * glint * 0.4;
            vec3 city = texture2D(uNight, vUv).rgb;
            // the lamps are the warm part of the picture; the land stays a deep blue-green
            float lamp = smoothstep(0.02, 0.4, city.r - city.b * 0.3);
            vec3 dark = city * vec3(0.55, 0.85, 0.8) * 0.75 + vec3(0.004, 0.009, 0.012) + vec3(1.0, 0.66, 0.32) * lamp * 1.9;
            dark = mix(dark, vec3(0.05, 0.07, 0.08), cloud * 0.35);
            // dusk runs warm along the line between them
            vec3 col = mix(dark, noon, lit) + vec3(0.9, 0.34, 0.1) * exp(-pow((sun - 0.02) * 7.0, 2.0)) * 0.09;
            float rim = pow(1.0 - max(dot(n, e), 0.0), 3.2);
            col = mix(col, uAir * mix(0.25, 1.05, smoothstep(-0.4, 0.5, sun)), rim * mix(0.75, 0.85, uLit));
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }`,
      })
    );
    // three's sphere starts its picture at -180 degrees on -x; turn it to match on()
    earth.geometry.rotateY(-Math.PI / 2);
    // the air: a soft shell of light past the edge, strongest on the sunny side
    const air = new THREE.Mesh(
      sphere,
      new THREE.ShaderMaterial({
        uniforms: { uSun, uAir, uLit: { value: day ? 1 : 0 } },
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        vertexShader: ball,
        fragmentShader: /* glsl */ `
          uniform vec3 uSun, uAir; uniform float uLit; varying vec3 vN, vW;
          void main() {
            vec3 e = normalize(cameraPosition - vW);
            float edge = max(-dot(normalize(vN), e), 0.0); // 0 at the shell's own edge
            float a = pow(smoothstep(0.0, 0.52, edge), 2.4) * mix(0.22 + 0.95 * smoothstep(-0.35, 0.7, dot(normalize(vN), uSun)), 0.6, uLit);
            gl_FragColor = vec4(uAir, min(a, 1.0));
            #include <colorspace_fragment>
          }`,
      })
    );
    air.scale.setScalar(1.16);
    scene.add(earth, air);
    const home = on(...PLACES.Karachi);
    const pins = Object.entries(PLACES).map(([name, [lat, lon]], i) => {
      const spot = on(lat, lon, 1.012);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(i ? 0.011 : 0.013, 16, 12), new THREE.MeshBasicMaterial({ color: i ? (day ? "#12211b" : "#fff6ea") : warm }));
      dot.position.copy(spot);
      scene.add(dot);
      const pin = { name, spot, dot, el: section.querySelector(`[data-place="${name}"]`), when: 0 };
      if (i) {
        const far = home.angleTo(on(lat, lon));
        const end = on(lat, lon);
        const points = Array.from({ length: 41 }, (_, k) => {
          const f = k / 40;
          const v = home.clone().multiplyScalar(Math.sin((1 - f) * far)).addScaledVector(end, Math.sin(f * far)).divideScalar(Math.sin(far));
          return v.multiplyScalar(1.01 + Math.sin(f * Math.PI) * far * 0.17);
        });
        pin.line = new THREE.ShaderMaterial({
          uniforms: { uTime, uGrow: { value: 0 }, uWarm: { value: warm } },
          transparent: true,
          depthWrite: false,
          vertexShader: "varying float vF; void main(){ vF = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
          fragmentShader: "uniform float uTime, uGrow; uniform vec3 uWarm; varying float vF; void main(){ if (vF > uGrow) discard; float run = smoothstep(0.12, 0.0, abs(fract(uTime * 0.28) * 1.3 - 0.15 - vF)); gl_FragColor = vec4(mix(uWarm, vec3(1.0), run * 0.85), 0.8 + run * 0.2);\n#include <colorspace_fragment>\n}",
        });
        scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 80, 0.0046, 8), pin.line));
        pin.when = { UK: 0.17, Europe: 0.13, USA: 0.36, Canada: 0.4, Australia: 0.64 }[name];
      }
      return pin;
    });
    camera.fov = 34;
    let view = { w: 1, h: 1 };
    let p = 0;
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    const move = (e) => {
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", move, { passive: true });
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    return {
      resize: (w, h) => (view = { w, h }),
      frame(dt, t) {
        uTime.value = t;
        const s = section.getBoundingClientRect();
        const want = Math.max(0, Math.min(1, -s.top / Math.max(1, s.height - view.h)));
        p += (want - p) * Math.min(1, dt * 6);
        section.style.setProperty("--p", Math.max(p, s.top < view.h * 0.4 ? 0.09 : 0).toFixed(4));
        let k = 0;
        while (k < ROUTE.length - 2 && p > ROUTE[k + 1][0]) k++;
        const f = smooth(ROUTE[k][0], ROUTE[k + 1][0], p);
        const [lat, lon, far] = [1, 2, 3].map((i) => ROUTE[k][i] + (ROUTE[k + 1][i] - ROUTE[k][i]) * f);
        mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 3);
        mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 3);
        const tall = view.h > view.w;
        camera.position.copy(on(lat + mouse.sy * 16, lon + mouse.sx * 24, far * (tall ? 1.35 : 1)));
        camera.lookAt(0, 0, 0);
        const off = tall ? [0, view.h * 0.15] : [-view.w * 0.2, 0];
        camera.setViewOffset(view.w, view.h, off[0], off[1], view.w, view.h);
        camera.updateMatrixWorld();
        // the sun keeps its place beside the viewer: behind the globe and to the
        // right at night, over the left shoulder by day
        uSun.value.set(...(day ? [-0.45, 0.42, 0.79] : [0.93, 0.3, -0.42])).normalize().transformDirection(camera.matrixWorld);
        for (const pin of pins) {
          const grow = pin.line ? smooth(pin.when, pin.when + 0.16, p) : 1;
          if (pin.line) pin.line.uniforms.uGrow.value = grow;
          const there = smooth(0.92, 1, grow);
          pin.dot.scale.setScalar(Math.max(0.001, there) * (1 + Math.sin(t * 3) * (pin.line ? 0.08 : 0.22)));
          n.copy(pin.spot).normalize();
          v.copy(camera.position).sub(pin.spot).normalize();
          const seen = smooth(0.12, 0.35, n.dot(v)) * there;
          v.copy(pin.spot).project(camera);
          if (!pin.el) continue;
          const x = ((v.x + 1) / 2) * view.w + 14;
          pin.el.style.opacity = x > view.w - 84 ? 0 : seen.toFixed(2);
          pin.el.style.transform = `translate(${x}px, ${((1 - v.y) / 2) * view.h - 16}px)`;
        }
      },
      dispose() {
        window.removeEventListener("pointermove", move);
        section.style.removeProperty("--p");
        maps.forEach((m) => m.dispose());
      },
    };
  });
}
