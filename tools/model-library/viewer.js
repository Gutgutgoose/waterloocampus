import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const el = (id) => document.getElementById(id);
const data = PACKED_MODELS;
el("total").textContent = String(data.length);
const modal = el("sources");
el("credit").onclick = () => modal.showModal();
el("close").onclick = () => modal.close();
const stage = el("stage");
async function start() {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.enabled = true;
  const canvas = renderer.domElement;
  stage.append(canvas);
  canvas.setAttribute("aria-label", "3D model. Drag to orbit, scroll to zoom.");
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 80);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI * 0.497;
  controls.minZoom = 0.33;
  controls.maxZoom = 6;
  controls.zoomSpeed = 0.8;
  const sun = new T.DirectionalLight(0xfff3df, 2.8);
  sun.position.set(-4, 7, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -3, right: 3, bottom: -3, top: 3, near: 1, far: 25 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.00018;
  sun.shadow.normalBias = 0.002;
  sun.shadow.radius = 4;
  const fill = new T.DirectionalLight(0xe0ecff, 1.25);
  fill.position.set(5, 3, -4);
  scene.add(sun, fill, new T.HemisphereLight(0xf5faff, 0xeee7da, 1.72));
  const shadow = new T.Mesh(new T.PlaneGeometry(25, 25), new T.ShadowMaterial({ color: 0x4d5143, opacity: 0.19 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.001;
  shadow.receiveShadow = true;
  scene.add(shadow);
  const loader = new GLTFLoader();
  let active = -1,
    wire = false;
  const list = el("items");
  const paint = () => {
    if (active >= 0) renderer.render(scene, camera);
  };
  const position = (small = false) => {
    const cur = data[active],
      [w, h, d] = cur.size;
    const tall = h * cur.scale,
      aspect = small ? 1.45 : stage.clientWidth / stage.clientHeight;
    const alpha =
      cur.file === "waterloo-sign" ? -0.23 : cur.file === "bicycle" ? 1.1 : cur.file === "mc-egg" ? 0.46 : 0.62;
    const beta = cur.file === "waterloo-sign" ? 0.165 : 0.39;
    const wide = (Math.abs(Math.cos(alpha)) * w + Math.abs(Math.sin(alpha)) * d) * cur.scale;
    const high =
      tall * Math.cos(beta) +
      (Math.abs(Math.sin(alpha)) * w + Math.abs(Math.cos(alpha)) * d) * Math.sin(beta) * cur.scale;
    const span = Math.max(high / (small ? 0.91 : 0.6), wide / ((small ? 0.925 : 0.79) * aspect));
    Object.assign(camera, {
      left: (-span * aspect) / 2,
      right: (span * aspect) / 2,
      top: span / 2,
      bottom: -span / 2,
      zoom: 1,
    });
    camera.updateProjectionMatrix();
    controls.target.set(0, tall / 2, 0);
    camera.position.setFromSphericalCoords(9, Math.PI / 2 - beta, alpha).add(controls.target);
    controls.update();
    paint();
  };
  const buttons = [];
  function resize() {
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    if (active >= 0) position();
  }
  const show = (i) => {
    if (active >= 0) {
      scene.remove(data[active].obj);
      buttons[active].removeAttribute("aria-current");
    }
    active = (i + data.length) % data.length;
    const current = data[active];
    scene.add(current.obj);
    current.obj.traverse((m) => {
      if (m.isMesh) m.material.wireframe = wire;
    });
    shadow.visible = !wire;
    el("title").textContent = current.title;
    el("location").textContent = current.location;
    el("size").textContent = current.size.map((n) => Number(n.toFixed(2))).join(" × ") + " m";
    el("tris").textContent = current.tris.toLocaleString("en-CA");
    el("bytes").textContent = (current.bytes / 1024).toFixed(1) + " KB";
    const d = el("download");
    d.href = current.url;
    d.download = current.file + ".glb";
    d.hidden = false;
    buttons[active].setAttribute("aria-current", "true");
    buttons[active].scrollIntoView({ block: "nearest", inline: "nearest" });
    position();
  };
  renderer.setPixelRatio(1);
  renderer.setSize(232, 160, false);
  for (const [index, row] of data.entries()) {
    const bytes = Uint8Array.from(atob(row.base64), (c) => c.charCodeAt(0));
    row.url = URL.createObjectURL(new Blob([bytes], { type: "model/gltf-binary" }));
    const g = await loader.parseAsync(bytes.buffer, "");
    const obj = g.scene;
    const bounds = new T.Box3().setFromObject(obj);
    const centre = bounds.getCenter(new T.Vector3());
    row.scale = 3 / Math.max(...row.size);
    obj.scale.setScalar(row.scale);
    obj.position.set(-centre.x * row.scale, -bounds.min.y * row.scale, -centre.z * row.scale);
    obj.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    row.obj = obj;
    scene.add(obj);
    active = index;
    position(true);
    const btn = document.createElement("button");
    const img = new Image();
    img.alt = "";
    img.src = canvas.toDataURL("image/png");
    btn.append(img, document.createTextNode(row.title));
    btn.onclick = () => show(index);
    list.append(btn);
    buttons.push(btn);
    scene.remove(obj);
  }
  active = -1;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  el("loading").textContent = "";
  resize();
  show(0);
  controls.addEventListener("change", paint);
  new ResizeObserver(resize).observe(stage);
  el("prev").onclick = () => show(active - 1);
  el("next").onclick = () => show(active + 1);
  el("reset").onclick = () => position();
  el("wire").onclick = () => {
    wire = !wire;
    el("wire").setAttribute("aria-pressed", String(wire));
    data[active].obj.traverse((m) => {
      if (m.isMesh) m.material.wireframe = wire;
    });
    shadow.visible = !wire;
    paint();
  };
  addEventListener("keydown", (ev) => {
    if (modal.open || ev.ctrlKey || ev.altKey || ev.metaKey) return;
    if (ev.key === "ArrowRight") show(active + 1);
    else if (ev.key === "ArrowLeft") show(active - 1);
    else return;
    ev.preventDefault();
  });
}
start().catch((e) => {
  console.error(e);
  el("loading").textContent =
    "Preview unavailable. Open in a WebGL 2 browser, or use the files in docs/ring-road/models.";
});
