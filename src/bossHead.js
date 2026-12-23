// BOSS's own head from bossceo.xyz, built in code and lit the same way. It draws over a still of
// his suit rendered with the same camera, so the two line up exactly.
import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export function bossHead(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(23, 1440 / 1600, 0.1, 80);
  camera.position.set(0, 1.62, 7.93);
  camera.lookAt(0, 1.22, 0);
  camera.setViewOffset(1440, 1600, 90, -60, 1260, 880);
  const pm = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pm.fromScene(room, 0.036).texture;
  scene.environmentIntensity = 0.39;
  pm.dispose();
  room.dispose();
  for (const [color, power, ...at] of [
    [0xffb667, 4.4, 5, 3, -5],
    [0xc8dfff, 1.2, -4, 3, 4],
    [0xffdeaa, 1.38, -5, 4, -5],
    [0xffe1c8, 2.18, 6, 5, 1.8],
  ]) {
    const light = new DirectionalLight(color, power);
    light.position.set(...at);
    scene.add(light);
  }
  const mat = (color, metalness, roughness) => new MeshStandardMaterial({ color, metalness, roughness });
  const unlit = (color, extra) => new MeshBasicMaterial({ color, ...extra });
  const add = (parent, object, x = 0, y = 0, z = 0) => {
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  };
  const box = (parent, m, w, h, d, r, ...at) =>
    add(parent, new Mesh(r ? new RoundedBoxGeometry(w, h, d, 6, r) : new BoxGeometry(w, h, d), m), ...at);
  const plane = (parent, m, w, h, ...at) => add(parent, new Mesh(new PlaneGeometry(w, h), m), ...at);
  const cyl = (parent, m, r, h, ...at) => add(parent, new Mesh(new CylinderGeometry(r, r, h, 48), m), ...at);
  function texture(w, h, draw) {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    draw(el.getContext("2d"), w, h);
    const t = new CanvasTexture(el);
    t.colorSpace = SRGBColorSpace;
    return t;
  }
  const dark = mat(0x19181a, 0.55, 0.32);
  const ink = mat(0x0d0f14, 0.38, 0.32);
  const brass = mat(0xc0802c, 0.82, 0.3);

  const head = add(scene, new Group(), 0, 1.97, 0);
  head.rotation.order = "YXZ";
  head.scale.setScalar(0.859);
  box(head, dark, 1.94, 1.44, 1.17, 0.26, 0, 0, -0.046);
  box(head, mat(0x33343a, 0.64, 0.31), 1.989, 1.463, 0.58, 0.249, 0, 0, 0.227);
  box(head, ink, 1.938, 1.415, 0.54, 0.23, 0, 0, 0.281);
  box(head, mat(0x715337, 0.68, 0.26), 1.802, 1.274, 0.27, 0.133, 0, 0.016, 0.427);
  box(head, mat(0x07090e, 0.52, 0.24), 1.77, 1.245, 0.263, 0.13, 0, 0.019, 0.45);
  const sheen = texture(512, 360, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w * 0.61, h);
    g.addColorStop(0, "#d1e9ff32");
    g.addColorStop(0.35, "#cadfff06");
    g.addColorStop(0.36, "#accfff00");
    g.addColorStop(0.91, "#ffffff00");
    g.addColorStop(1, "#ffcc8a0d");
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(0, 0, w, h, 48);
    c.fill();
  });
  plane(head, unlit(0xffffff, { transparent: true, map: sheen, depthWrite: false }), 1.717, 1.19, 0, 0.02, 0.584);
  const eyes = add(head, new Group(), 0, 0.05, 0.589);
  const glow = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#ffb215bd");
    g.addColorStop(0.4, "#ff8c0033");
    g.addColorStop(1, "#ff880000");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  for (const side of [-1, 1]) {
    const eye = add(eyes, new Group(), side * 0.336);
    plane(
      eye,
      unlit(0xffffff, { map: glow, transparent: true, blending: AdditiveBlending, depthWrite: false }),
      0.74,
      1.07,
    );
    box(eye, unlit(0xffbe21), 0.175, 0.447, 0.038, 0.019, 0, 0, 0.008);
    box(eye, unlit(0xffdf69), 0.132, 0.4, 0.035, 0.015, 0, 0, 0.014);
    for (let i = 0; i < 11; i++) box(eye, unlit(0xffb315), 0.162, 0.006, 0.003, 0, 0, (i - 5) * 0.036, 0.034);
    cyl(head, ink, 0.305, 0.13, side * 0.978, -0.014, -0.09).rotation.z = Math.PI / 2;
    cyl(head, brass, 0.238, 0.042, side * 1.055, -0.014, -0.09).rotation.z = Math.PI / 2;
    for (let j = 0; j < 6; j++) box(head, ink, 0.014, 0.36, 0.032, 0.004, side * 0.968, 0.11, -0.457 + 0.055 * j);
  }
  const lamp = add(head, new Mesh(new SphereGeometry(0.015, 16, 12), unlit(0xffc035)), 0.63, -0.635, 0.497);
  for (let i = 0; i < 5; i++) box(head, dark, 0.021, 0.05, 0.026, 0.008, -0.71 + i * 0.045, -0.645, 0.534);

  const target = { x: 0, y: 0 };
  let yaw = 0;
  let pitch = 0;
  let lead = 0;
  let rise = 0;
  let blink = 2.4;
  let time = 0;
  let last = 0;
  let frame = 0;

  function resize() {
    const w = canvas.clientWidth;
    if (!w) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, canvas.clientHeight, false);
    renderer.render(scene, camera);
  }
  function draw(now) {
    frame = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    time += dt;
    // Eyes get there first, then the head turns after them.
    lead = MathUtils.damp(lead, target.x, 15, dt);
    rise = MathUtils.damp(rise, target.y, 15, dt);
    yaw = MathUtils.damp(yaw, target.x, 6, dt);
    pitch = MathUtils.damp(pitch, target.y, 6, dt);
    head.rotation.y = 0.62 * yaw + 0.012 * Math.sin(time * 1.1);
    head.rotation.x = 0.03 + 0.36 * pitch + 0.01 * Math.sin(time * 1.7);
    head.rotation.z = -0.07 * yaw * (1 - 0.6 * pitch);
    head.position.y = 1.97 + 0.009 * Math.sin(time * 1.6);
    eyes.position.x = 0.13 * lead + 0.1 * (lead - yaw);
    eyes.position.y = 0.05 - 0.1 * rise - 0.08 * (rise - pitch);
    blink -= dt;
    if (blink < -0.16) blink = 2 + Math.random() * 3.4;
    eyes.scale.y = blink < 0 ? Math.max(0.06, Math.abs(blink + 0.08) / 0.08) : 1;
    lamp.visible = time % 2 < 1.5;
    renderer.render(scene, camera);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return {
    look(x, y) {
      target.x = x;
      target.y = y;
    },
    blink() {
      blink = 0;
    },
    play(on) {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (on) frame = requestAnimationFrame(draw);
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scene.traverse((o) => o.geometry?.dispose());
      renderer.dispose();
    },
  };
}
