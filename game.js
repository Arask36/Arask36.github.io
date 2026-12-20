
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { PointerLockControls } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/PointerLockControls.js';

// -------------------------
// GAME SETUP
// -------------------------

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb7c8);
scene.fog = new THREE.Fog(0x9bb7c8, 35, 90);

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 150);
camera.position.set(0, 1.7, 7);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('game').appendChild(renderer.domElement);

const controls = new PointerLockControls(camera, renderer.domElement);
const clock = new THREE.Clock();

scene.add(new THREE.HemisphereLight(0xe5f4ff, 0x536273, 2));

const sunlight = new THREE.DirectionalLight(0xffffff, 2.2);
sunlight.position.set(-12, 25, 10);
sunlight.castShadow = true;
scene.add(sunlight);

const material = (color, roughness = 0.8) =>
  new THREE.MeshStandardMaterial({ color, roughness });

const floorMat = material(0x858e98);
const wallMat = material(0xdce5eb);
const darkMat = material(0x263645);
const glassMat = new THREE.MeshStandardMaterial({
  color: 0x78b8d5, roughness: 0.2, metalness: 0.1,
  transparent: true, opacity: 0.48
});
const greenMat = material(0x2d9c70);
const whiteMat = material(0xffffff);
const goldMat = material(0xe6b84e);

function box(parent, x, y, z, w, h, d, mat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function textSprite(text, color = '#ffffff') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(14,26,38,.9)';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = color;
  ctx.font = 'bold 43px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(text, 256, 80);

  const texture = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture, transparent: true
  }));
  sprite.scale.set(3.2, 0.8, 1);
  return sprite;
}

// -------------------------
// AIRPORT ENVIRONMENT
// -------------------------

box(scene, 0, -0.3, 0, 40, 0.5, 42, floorMat);

// Ceiling
box(scene, 0, 5.2, -2, 40, 0.4, 38, darkMat);

// Back wall
box(scene, 0, 2.5, -20, 40, 5, 0.5, wallMat);

// Side walls
box(scene, -20, 2.5, 0, 0.5, 5, 40, wallMat);
box(scene, 20, 2.5, 0, 0.5, 5, 40, wallMat);

// Windows
for (let x = -17; x <= 17; x += 5) {
  box(scene, x, 3, -19.68, 4, 2.8, 0.08, glassMat);
  box(scene, x, 1.55, -19.65, 4, 0.12, 0.15, darkMat);
}

// Floor details
for (let x = -18; x <= 18; x += 6) {
  box(scene, x, -0.02, 0, 0.035, 0.02, 37, whiteMat);
}

// Ceiling lights
for (let x = -15; x <= 15; x += 10) {
  const light = new THREE.PointLight(0xffffff, 65, 13);
  light.position.set(x, 4.7, 0);
  scene.add(light);
  box(scene, x, 4.92, 0, 2, 0.08, 3, whiteMat);
}

// Decorative pillars
for (let x = -16; x <= 16; x += 8) {
  box(scene, x, 2.4, -5, 0.65, 4.8, 0.65, whiteMat);
}

// Main signs
const checkSign = textSprite('CHECK-IN');
checkSign.position.set(0, 3.6, -3);
scene.add(checkSign);

const gateSign = textSprite('BOARDING GATES  →', '#62e8b3');
gateSign.position.set(12, 3.6, -9);
scene.add(gateSign);

// -------------------------
// CHECK-IN COUNTER
// -------------------------

const counter = new THREE.Group();
counter.position.set(0, 0, -1.7);
scene.add(counter);

box(counter, 0, 0.65, 0, 7, 1.3, 1.1, darkMat);
box(counter, 0, 1.32, 0, 7.1, 0.12, 1.2, whiteMat);

// Check-in monitors
for (const x of [-2.2, 0, 2.2]) {
  box(counter, x, 1.85, -0.15, 0.85, 0.9, 0.12, darkMat);
  box(counter, x, 1.85, -0.075, 0.7, 0.7, 0.025, greenMat);
}

const checkLabel = textSprite('STAFF CHECK-IN', '#65e6b2');
checkLabel.scale.set(3, 0.6, 1);
checkLabel.position.set(0, 2.8, -1.7);
scene.add(checkLabel);

// Waiting queue markers
for (let i = 0; i < 5; i++) {
  const marker = new THREE.Mesh(
    new THREE.CircleGeometry(0.35, 20),
    new THREE.MeshBasicMaterial({ color: 0x55d9a5, transparent: true, opacity: 0.3 })
  );
  marker.rotation.x = -Math.PI / 2;
  marker.position.set((i - 2) * 1.4, 0.015, 1.5);
  scene.add(marker);
}

// Boarding gate
const gate = new THREE.Group();
gate.position.set(11, 0, -10);
scene.add(gate);

box(gate, 0, 0.6, 0, 5, 1.2, 2, darkMat);
box(gate, 0, 1.5, -0.8, 4, 1.1, 0.15, glassMat);
box(gate, 0, 2.15, -0.8, 4.2, 0.12, 0.3, goldMat);

const gateLabel = textSprite('GATE 01');
gateLabel.position.set(0, 3, -0.8);
scene.add(gateLabel);

// Airport doors
for (let x = -4; x <= 4; x += 2) {
  box(scene, x, 1.8, 19.65, 1.7, 3.6, 0.1, glassMat);
}

// Outside apron and airplane
box(scene, 0, -0.28, -29, 65, 0.3, 20, material(0x505c67));
const plane = new THREE.Group();
plane.position.set(-10, 0, -31);
scene.add(plane);

box(plane, 0, 1.5, 0, 2, 1.6, 12, whiteMat);
box(plane, 0, 1.5, -1, 16, 0.25, 3, material(0xc5d5e0));
box(plane, 0, 2.1, 5, 4, 0.15, 2, greenMat);
box(plane, 0, 2.2, -5, 0.25, 1.2, 2, whiteMat);

// -------------------------
// GAME DATA
// -------------------------

let cash = 500;
let served = 0;
let boarded = 0;
let fastLevel = 0;
let vipLevel = 0;
let gateLevel = 0;
let terminalLevel = 0;

const passengers = [];
const keys = {};
let spawnTimer = 0;
let messageTimer = null;

const prices = {
  fast: 1200,
  vip: 1800,
  gate: 3000,
  terminal: 5000
};

const saved = (() => {
  try {
    return JSON.parse(localStorage.getItem('airportTycoonV2') || 'null');
  } catch {
    return null;
  }
})();

if (saved) {
  cash = Math.max(0, Number(saved.cash) || 500);
  served = Math.max(0, Number(saved.served) || 0);
  boarded = Math.max(0, Number(saved.boarded) || 0);
  fastLevel = Math.max(0, Number(saved.fastLevel) || 0);
  vipLevel = Math.max(0, Number(saved.vipLevel) || 0);
  gateLevel = Math.max(0, Number(saved.gateLevel) || 0);
  terminalLevel = Math.max(0, Number(saved.terminalLevel) || 0);
}

// -------------------------
// HUD AND SAVING
// -------------------------

const $ = id => document.getElementById(id);

function save() {
  localStorage.setItem('airportTycoonV2', JSON.stringify({
    cash, served, boarded,
    fastLevel, vipLevel, gateLevel, terminalLevel
  }));
}

function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function updateHUD() {
  $('cash').textContent = '$' + cash.toLocaleString();
  $('served').textContent = served;
  $('boarded').textContent = boarded;

  const waiting = passengers.filter(p => p.state === 'waiting').length;
  $('waiting').textContent = waiting;

  $('buyFast').textContent = fastLevel ? 'OWNED' : '$1,200';
  $('buyVIP').textContent = vipLevel ? 'OWNED' : '$1,800';
  $('buyGate').textContent = gateLevel ? 'OWNED' : '$3,000';
  $('buyTerminal').textContent = terminalLevel ? 'OWNED' : '$5,000';

  $('buyFast').disabled = !!fastLevel;
  $('buyVIP').disabled = !!vipLevel;
  $('buyGate').disabled = !!gateLevel;
  $('buyTerminal').disabled = !!terminalLevel;

  const target = 10;
  $('progressFill').style.width = Math.min(100, served / target * 100) + '%';

  if (served < target) {
    $('objective').textContent = `Check in ${target - served} more passengers.`;
  } else if (boarded < 5) {
    $('objective').textContent = `Get ${5 - boarded} more passengers onto flights.`;
  } else {
    $('objective').textContent = 'Your airport is growing. Keep serving passengers!';
  }
}

function buyUpgrade(type) {
  if (type === 'fast' && fastLevel) return;
  if (type === 'vip' && vipLevel) return;
  if (type === 'gate' && gateLevel) return;
  if (type === 'terminal' && terminalLevel) return;

  if (cash < prices[type]) {
    toast('Not enough cash!');
    return;
  }

  cash -= prices[type];

  if (type === 'fast') {
    fastLevel = 1;
    toast('FAST CHECK-IN UNLOCKED!');
  }

  if (type === 'vip') {
    vipLevel = 1;
    toast('VIP SERVICE UNLOCKED! +$100 per check-in');
  }

  if (type === 'gate') {
    gateLevel = 1;
    addSecondGate();
    toast('SECOND GATE OPENED!');
  }

  if (type === 'terminal') {
    terminalLevel = 1;
    addTerminalExpansion();
    toast('TERMINAL EXPANDED!');
  }

  updateHUD();
  save();
}

$('buyFast').onclick = () => buyUpgrade('fast');
$('buyVIP').onclick = () => buyUpgrade('vip');
$('buyGate').onclick = () => buyUpgrade('gate');
$('buyTerminal').onclick = () => buyUpgrade('terminal');

// -------------------------
// UPGRADES IN THE WORLD
// -------------------------

function addSecondGate() {
  const second = new THREE.Group();
  second.position.set(16, 0, -10);
  scene.add(second);

  box(second, 0, 0.6, 0, 4, 1.2, 2, darkMat);
  box(second, 0, 1.5, -0.8, 3.5, 1.1, 0.15, glassMat);
  box(second, 0, 2.15, -0.8, 3.7, 0.12, 0.3, goldMat);

  const sign = textSprite('GATE 02', '#65e6b2');
  sign.position.set(16, 3, -10.8);
  scene.add(sign);
}

function addTerminalExpansion() {
  box(scene, -12, 1.6, -8, 7, 3.2, 7, wallMat);
  box(scene, -12, 3.3, -8, 7.2, 0.2, 7.2, darkMat);

  for (let x = -14; x <= -10; x += 2) {
    box(scene, x, 1.7, -4.45, 1.1, 2.3, 0.08, glassMat);
  }
}

// Recreate bought upgrades visually after loading
if (gateLevel) addSecondGate();
if (terminalLevel) addTerminalExpansion();

// -------------------------
// PASSENGER CREATION
// -------------------------

const colors = [
  0x4c79a5, 0xb76c54, 0x596c86,
  0x9670a5, 0x3f8874, 0xc18a3d
];

function createPassenger() {
  const group = new THREE.Group();

  const color = colors[Math.floor(Math.random() * colors.length)];
  const clothing = material(color);

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.27, 0.7, 4, 8),
    clothing
  );
  body.position.y = 0.85;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 10),
    material(0xd8a57e)
  );
  head.position.y = 1.48;
  group.add(head);

  const legs = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.4, 0.35),
    darkMat
  );
  legs.position.y = 0.25;
  group.add(legs);

  // Small suitcase
  const suitcase = box(group, 0.42, 0.3, 0.05, 0.3, 0.55, 0.25, goldMat);

  group.position.set(
    (Math.random() - 0.5) * 10,
    0,
    16
  );

  scene.add(group);

  const queueIndex = passengers.filter(p => p.state === 'waiting').length;
  const queueX = (queueIndex % 5 - 2) * 1.4;
  const queueZ = 1.5 + Math.floor(queueIndex / 5) * 1.4;

  passengers.push({
    group,
    state: 'arriving',
    target: new THREE.Vector3(queueX, 0, queueZ),
    speed: 1.5 + Math.random() * 0.35,
    bob: Math.random() * 5,
    gate: gateLevel && Math.random() > 0.5 ? 2 : 1
  });
}

function updatePassengerMovement(delta) {
  for (let i = passengers.length - 1; i >= 0; i--) {
    const p = passengers[i];

    if (p.state === 'waiting') continue;

    const pos = p.group.position;
    const dx = p.target.x - pos.x;
    const dz = p.target.z - pos.z;
    const distance = Math.sqrt(dx * dx + dz * dz);

    if (distance > 0.12) {
      const step = Math.min(distance, p.speed * delta);
      pos.x += dx / distance * step;
      pos.z += dz / distance * step;
      p.group.rotation.y = Math.atan2(dx, dz);
      p.group.position.y = Math.sin(clock.elapsedTime * 6 + p.bob) * 0.04;
    } else {
      pos.y = 0;

      if (p.state === 'arriving') {
        p.state = 'waiting';
        updateQueue();
        updateHUD();
      } else if (p.state === 'boarding') {
        boarded++;
        cash += 150;
        toast('PASSENGER BOARDED! +$150');
        scene.remove(p.group);
        passengers.splice(i, 1);
        updateQueue();
        updateHUD();
        save();
      }
    }
  }
}

function updateQueue() {
  let index = 0;
  for (const p of passengers) {
    if (p.state !== 'waiting') continue;
    p.target.set(
      (index % 5 - 2) * 1.4,
      0,
      1.5 + Math.floor(index / 5) * 1.4
    );
    index++;
  }
}

// -------------------------
// PLAYER INTERACTION
// -------------------------

const raycaster = new THREE.Raycaster();
const center = new THREE.Vector2(0, 0);

function nearestWaitingPassenger() {
  let nearest = null;
  let best = Infinity;

  for (const p of passengers) {
    if (p.state !== 'waiting') continue;

    const d = camera.position.distanceTo(p.group.position);
    if (d < best) {
      best = d;
      nearest = p;
    }
  }

  return best < 4.2 ? nearest : null;
}

function interact() {
  if (!controls.isLocked) return;

  const p = nearestWaitingPassenger();

  if (!p) {
    toast('No passenger nearby. Stand at the check-in counter!');
    return;
  }

  // Check-in reward
  p.state = 'boarding';
  p.target.set(
    p.gate === 2 ? 16 : 11,
    0,
    -10
  );

  served++;
  const reward = vipLevel ? 200 : 100;
  cash += reward;

  toast(`CHECK-IN COMPLETE! +$${reward}`);
  updateQueue();
  updateHUD();
  save();
}

function findInteractable() {
  const p = nearestWaitingPassenger();
  const ui = $('interaction');

  if (controls.isLocked && p) {
    ui.classList.add('visible');
    $('interactionText').textContent = 'Check in passenger';
  } else {
    ui.classList.remove('visible');
  }
}

// -------------------------
// PLAYER CONTROLS
// -------------------------

const startScreen = $('startScreen');

$('startButton').onclick = () => controls.lock();

controls.addEventListener('lock', () => {
  startScreen.style.display = 'none';
});

controls.addEventListener('unlock', () => {
  startScreen.style.display = 'grid';
});

addEventListener('keydown', e => {
  keys[e.code] = true;

  if (e.code === 'KeyE' && !e.repeat) interact();
});

addEventListener('keyup', e => {
  keys[e.code] = false;
});

function movePlayer(delta) {
  if (!controls.isLocked) return;

  const sprint = keys.ShiftLeft || keys.ShiftRight;
  const speed = sprint ? 9 : 5.5;

  let forward = 0;
  let side = 0;

  if (keys.KeyW || keys.ArrowUp) forward += 1;
  if (keys.KeyS || keys.ArrowDown) forward -= 1;
  if (keys.KeyD || keys.ArrowRight) side += 1;
  if (keys.KeyA || keys.ArrowLeft) side -= 1;

  if (forward && side) {
    forward *= 0.707;
    side *= 0.707;
  }

  controls.moveForward(forward * speed * delta);
  controls.moveRight(side * speed * delta);

  // Keep the player inside the terminal
  camera.position.x = THREE.MathUtils.clamp(camera.position.x, -18.5, 18.5);
  camera.position.z = THREE.MathUtils.clamp(camera.position.z, -18.5, 18.5);
  camera.position.y = 1.7;
}

// -------------------------
// GAME LOOP
// -------------------------

let lastHUD = 0;

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  movePlayer(delta);

  spawnTimer += delta;
  const spawnInterval = fastLevel ? 5 : 10;

  if (spawnTimer >= spawnInterval && passengers.length < (terminalLevel ? 16 : 10)) {
    spawnTimer = 0;
    createPassenger();
  }

  updatePassengerMovement(delta);
  findInteractable();

  // Aircraft idle animation
  plane.position.y = Math.sin(clock.elapsedTime * 0.5) * 0.04;

  if (clock.elapsedTime - lastHUD > 1) {
    updateHUD();
    lastHUD = clock.elapsedTime;
  }

  renderer.render(scene, camera);
}

updateHUD();
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
