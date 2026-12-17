// 1. SCENE: the empty 3D world everything lives in
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2b2230);

// 2. CAMERA: your eyes (field of view, aspect ratio, near, far)
const stage = document.getElementById("stage");
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.set(5, 4, 7);

// 3. RENDERER: draws the scene onto a <canvas>
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
stage.appendChild(renderer.domElement);

// 4. LIGHTS: without light, standard materials look black
scene.add(new THREE.AmbientLight(0xffffff, 0.45));
const sun = new THREE.DirectionalLight(0xffffff, 0.6);
sun.position.set(4, 8, 5);
sun.castShadow = true;
scene.add(sun);
const lampLight = new THREE.PointLight(0xffb85c, 1.2, 8);
lampLight.position.set(-1.6, 2.4, 0);
scene.add(lampLight);

// 5. MESHES: geometry (shape) + material (surface) = an object
const clickable = [];
function box(w, h, d, color, x, y, z, info) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color })
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  if (info) { mesh.userData = info; clickable.push(mesh); }
  scene.add(mesh);
  return mesh;
}

// floor and back walls
const floor = box(10, 0.2, 10, 0x8a6a4f, 0, -0.1, 0);
box(10, 5, 0.2, 0x35465a, 0, 2.5, -5);
box(0.2, 5, 10, 0x2e3d50, -5, 2.5, 0);

// desk
box(3.2, 0.15, 1.6, 0xc9a27a, 0, 1.2, 0, {
  title: "Desk (BoxGeometry + MeshStandardMaterial)",
  text: "A mesh is a shape plus a material. Both of these are just a box with a position."
});
[[-1.45,-0.65],[1.45,-0.65],[-1.45,0.65],[1.45,0.65]].forEach(([x,z]) =>
  box(0.12, 1.2, 0.12, 0xa8825d, x, 0.6, z));

// laptop
box(0.9, 0.05, 0.6, 0xd9d9dc, 0.4, 1.3, 0.1, {
  title: "Laptop (raycasting)",
  text: "When you click, Three.js shoots an invisible ray from the camera and tells you which object it hit first."
});
const screen = box(0.9, 0.55, 0.04, 0x9fd3ff, 0.4, 1.6, -0.2);
screen.rotation.x = -0.15;

// lamp
const lamp = box(0.12, 0.9, 0.12, 0x3b3b3b, -1.4, 1.7, 0, {
  title: "Lamp (lights)",
  text: "This glow comes from a PointLight. Lights have a color, an intensity and a position, like any object."
});
const bulb = new THREE.Mesh(
  new THREE.SphereGeometry(0.2, 24, 24),
  new THREE.MeshStandardMaterial({ color: 0xffd08a, emissive: 0xffb85c, emissiveIntensity: 1 })
);
bulb.position.set(-1.4, 2.25, 0);
scene.add(bulb);

// bookshelf
box(1.2, 3.4, 0.5, 0x5b7a6a, -3.6, 1.7, -4.4, {
  title: "Bookshelf (the animation loop)",
  text: "The lamp bulb pulses because a function runs about 60 times a second and nudges its values a little each frame."
});

// 6. INTERACTION: mouse position -> ray -> which object?
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hovered = null, targetX = 0, targetY = 0;

addEventListener("mousemove", e => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / innerHeight) * 2 + 1;
  targetX = mouse.x; targetY = mouse.y;
  raycaster.setFromCamera(mouse, camera);
  const hit = raycaster.intersectObjects(clickable)[0];
  if (hovered && hovered.material.emissive) hovered.material.emissive.setHex(0x000000);
  hovered = hit ? hit.object : null;
  if (hovered) hovered.material.emissive.setHex(0x332211);
  document.body.style.cursor = hovered ? "pointer" : "default";
});

addEventListener("click", e => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const hit = raycaster.intersectObjects(clickable)[0];
  if (hit) {
    document.getElementById("title").textContent = hit.object.userData.title;
    document.getElementById("text").textContent = hit.object.userData.text;
  }
});

// 7. ANIMATION LOOP: redraw every frame
function animate(time) {
  requestAnimationFrame(animate);
  bulb.material.emissiveIntensity = 0.9 + Math.sin(time / 600) * 0.15;
  // ease the camera toward a spot based on the mouse
  camera.position.x += (5 + targetX * 1.2 - camera.position.x) * 0.05;
  camera.position.y += (4 + targetY * 0.6 - camera.position.y) * 0.05;
  camera.lookAt(0, 1.4, 0);
  renderer.render(scene, camera);
}
animate(0);

// keep it sharp when the window resizes
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
