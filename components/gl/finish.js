import * as THREE from "three";
import { startStage } from "./stage";
import { flagger } from "./flag";
import { LID, makeLaptop } from "./laptop";
import { pageColour } from "@/lib/scheme";
import { DESK, device, makeDesk } from "./desk";
import { studio } from "./studio";

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// The second half of the story. The camera backs out of the laptop's screen,
// so the corridor shrinks into it; the screen becomes a finished site, and the
// view moves on to a phone and a tablet, then takes in all three.
export default function finish(canvas, { section }) {
  return startStage(canvas, ({ scene, camera, renderer }) => {
    const BG = pageColour();
    renderer.setClearColor(BG, 1);
    scene.fog = new THREE.Fog(BG, 5, 10);
    const clean = studio(scene, renderer, 0.75, true);
    const { desk, mug, books } = makeDesk(scene);
    // out of the way of the words
    mug.position.set(-1.12, DESK, 1.3);
    desk.position.z = -0.6; // no front edge in the last, wide view
    books.position.x += 0.35;
    books.position.z += 1.3;
    const maps = [];
    const picture = (src) => {
      const t = new THREE.TextureLoader().load(src);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      maps.push(t);
      return t;
    };
    // the site plays; its poster stands in until it can
    const video = document.createElement("video");
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: "auto" });
    video.src = video.canPlayType("video/webm") ? "/work/krave/walkthrough.webm" : "/work/krave/walkthrough.mp4";
    const laptop = makeLaptop(picture("/work/krave/poster.webp"), { hole: true });
    video.addEventListener(
      "timeupdate", // the first frame is really there
      () => {
        const t = new THREE.VideoTexture(video);
        t.colorSpace = THREE.SRGBColorSpace;
        maps.push(t);
        laptop.screen.material.map = t;
      },
      { once: true }
    );
    laptop.root.position.set(0, DESK, 0.78);
    laptop.type(0, 0);
    scene.add(laptop.root);

    // seen from the chair: phone to the right (-x), tablet to the left (+x)
    const phone = device(0.306, 0.638, picture("/images/desk/app.webp"), { r: 0.05, bezel: 0.009, lean: 0.2, frame: "#6d6878" });
    phone.position.set(-2.5, DESK, 0.3);
    phone.rotation.y = Math.PI - 0.1;
    const tablet = device(1.0, 0.64, picture("/work/hrms/poster.webp"), { r: 0.036, bezel: 0.024, lean: 0.26, frame: "#a9adb1", wide: true });
    tablet.position.set(1.8, DESK, 0.6);
    tablet.rotation.y = Math.PI - 0.42;
    scene.add(phone, tablet);
    const front = new THREE.PointLight("#fff1e0", 2, 7);
    front.position.set(0.4, 1.1, -2);
    scene.add(front);

    scene.updateMatrixWorld(true);
    const at0 = laptop.screen.getWorldPosition(new THREE.Vector3());
    const out0 = new THREE.Vector3(0, Math.sin(LID), -Math.cos(LID));
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const from = (d) => at0.clone().addScaledVector(out0, d);
    // straight in front of a slab, d away
    const before = (o, h, d) => {
      const face = o.localToWorld(V(0, h / 2, 0));
      return [face.clone().add(V(Math.sin(o.rotation.y) * d, 0.16 * d, Math.cos(o.rotation.y) * d)), face];
    };
    const [phoneEye, phoneAt] = before(phone, 0.72, 1.85);
    const [tabEye, tabAt] = before(tablet, 0.72, 2.1);
    // [progress, eye, target]; repeated stops hold the view while it is read
    const STOPS = [
      [0, from(0.1), at0.clone().addScaledVector(out0, -1)],
      [0.28, from(2.35), at0.clone()],
      [0.4, from(2.2), at0.clone()],
      [0.48, phoneEye, phoneAt],
      [0.6, phoneEye.clone().lerp(phoneAt, 0.08), phoneAt],
      [0.68, tabEye, tabAt],
      [0.79, tabEye.clone().lerp(tabAt, 0.08), tabAt],
      [0.9, V(0.14, 0.4, -4), V(0.14, -0.66, 0.6)],
      [1, V(0.14, 0.46, -4.2), V(0.14, -0.66, 0.6)],
    ];
    const flag = flagger("finish");
    const eye = V(0, 0, 0);
    const look = V(0, 0, 0);
    const mouse = { x: 0, y: 0 };
    const move = (e) => {
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", move, { passive: true });
    camera.near = 0.03;
    let view = { w: 1, h: 1 };
    let p = 0;
    // the phone stands alone for its own shot, and joins the others unseen
    const APART = -2.5;
    const TOGETHER = -1.4;
    return {
      resize: (w, h) => (view = { w, h }),
      frame(dt, t) {
        const s = section.getBoundingClientRect();
        const want = Math.max(0, Math.min(1, -s.top / Math.max(1, s.height - view.h)));
        p += (want - p) * Math.min(1, dt * 7);
        section.style.setProperty("--p", p.toFixed(4));
        flag(p > 0.27 ? "covers" : "opens");
        laptop.screen.material.opacity = smooth(0.11, 0.26, p);
        laptop.shine.visible = p > 0.2;
        laptop.cut.visible = p < 0.27;
        if (p > 0.05 && p < 0.99) video.paused && video.play().catch(() => {});
        else if (!video.paused) video.pause();

        let k = 0;
        while (k < STOPS.length - 2 && p > STOPS[k + 1][0]) k++;
        const [a, ea, la] = STOPS[k];
        const [b, eb, lb] = STOPS[k + 1];
        const f = smooth(a, b, p);
        eye.lerpVectors(ea, eb, f);
        look.lerpVectors(la, lb, f);
        // between machines the camera lifts and backs off, as a person would
        const hop = k === 2 || k === 4 || k === 6 ? Math.sin(f * Math.PI) : 0;
        const loose = smooth(0.12, 0.3, p);
        camera.position.set(eye.x + (mouse.x * -0.25 + Math.sin(t * 0.4) * 0.03) * loose, eye.y + hop * 0.22 - mouse.y * 0.14 * loose, eye.z - hop * 0.35);
        const tall = view.h > view.w;
        if (tall) camera.position.sub(look).multiplyScalar(1 + loose * (0.12 + smooth(0.8, 0.9, p) * 0.95)).add(look);
        camera.lookAt(look);
        const aside = smooth(0.08, 0.28, p) * (1 - smooth(0.79, 0.9, p));
        const last = smooth(0.79, 0.9, p);
        const spot = p > 0.7 ? TOGETHER : APART;
        if (phone.position.x !== spot) {
          phone.position.x = spot;
          renderer.shadowMap.needsUpdate = true;
        }
        tablet.visible = p > 0.42; // until then it would stand behind the words
        scene.fog.near = 5 + last * 6;
        scene.fog.far = 10 + last * 8;
        camera.fov = 32 + (tall ? 18 * loose : 0);
        camera.setViewOffset(view.w, view.h, tall ? 0 : -view.w * 0.2 * aside, view.h * (tall ? 0.16 * Math.max(aside, last) : 0.13 * last), view.w, view.h);
      },
      away() {
        flag(null);
        video.pause();
      },
      dispose() {
        flag(null);
        window.removeEventListener("pointermove", move);
        section.style.removeProperty("--p");
        video.pause();
        video.removeAttribute("src");
        video.load();
        maps.forEach((m) => m.dispose());
        laptop.dispose();
        clean();
      },
    };
  });
}
