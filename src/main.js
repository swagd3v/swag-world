import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";
import "./style.css";

const TOTAL_CARDS = 10966;
const CARD_RATIO = 10 / 7;
const CARD_ASSET_BASE = "https://cards.art/assets/cardnft2";
const TENSOR_GRAPHQL_URL = "https://graphql.tensor.trade/graphql";
const DRIFELLA_API_URL = "https://api.drifellascape.art/tokens/search";
const DRIFELLA_CANONICAL_SLUG = "0cba50f5-a0b9-4199-a86c-82bafaec5105";
const DRIFELLA_COLLECTION_IMAGE =
  "https://prod-image-cdn.tensor.trade/images/400x400/freeze=false/https%3A%2F%2Fprod-tensor-creators-s3.s3.us-east-1.amazonaws.com%2Fimage%2Fdbf746c5-8aa3-4b84-a8b6-99b1df8269d0";
const PIKA_SWAG_MODEL_URL = "/pikaswag.glb";
const DRIFELLA_WALL_IMAGES = [
  ["Drifella III #21", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeiaicoqhhbiizxps66tibniyhqvlu2jkteftqaelagbd7asoemithy"],
  ["Drifella III #5", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeiajboctgxwyycmlshqjqhydeemvqxq6aeeroifb5izjb4ts7nvxuy"],
  ["Drifella III #8", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeig5y3jo3ovytr7yaw5gle44ciygd2p6td3flbgsdgz3zpahhgqcxu"],
  ["Drifella III #35", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeiavdkqn6rzyp5lox5wwcttke2uzi4fbphwhnc5eaycgfbmobsaavy"],
  ["Drifella III #55", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeiahfmeobetbpnwbutsohxh3k6yy2dqgyw54hkucnlp4w3gfqvwk4i"],
  ["Drifella III #80", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeig444ogjcjp6ztf3o6narklvoelkctkx2kkg6y4sbi7mn45trog4m"],
  ["Drifella III #30", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeiconktbq2wzje4kcvc33skaryhg57mzi75lf466b46libejn4jrve"],
  ["Drifella III #3", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeicrl23pkyliu3lkbay23pxouqjmzenlrb3ecrphudnhijt4ajxei4"],
  ["Drifella III #72", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeiet6hzh7iz3rwwah6e6c3ptrih6r6twgu3ystjrcmax32dyls7kqy"],
  ["Drifella III #79", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeidewo4x4wnilw32k6aiipc4l427l3hlcorkqvkv3rmfbmdj5mtgba"],
  ["Drifella III #77", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeidxo7fj5ca5ow2yj6bkaqtsvvuwkl4hctrdsowumwyft7qlip2dkm"],
  ["Drifella III #36", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeifthr3ikes6lsinic4zrc7s52jgsvjv6m4js6uyzdtu4jhitsnbxe"],
  ["Drifella III #17", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeihehqr43nh6pqwt325nsqbjvnnel3vkqe4ahlm4rvg72td3mim22e"],
  ["Drifella III #46", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeihhjd7xp4eardpqxxwy7yzenq3le7rzvvkbfqshap64ykyrfbi2j4"],
  ["Drifella III #0", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeidboq3b2jncexbgoyld4uv4qa7notrkcya7hjx7yju6efmgzjbzqe"],
  ["Drifella III #67", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeibklohohhl2f23eovbohh7r3lvnoybfopsae6xvpdzxdgedhjnpxm"],
  ["Drifella III #89", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeib6nieqvtmah4hogyd5xtywr5hevuaxjtn3pza2grjfnud5lq3cq4"],
  ["Drifella III #87", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeicw35sldkk3oi32wr5qipgnzgh2jygwe37n54dybohnzvc4dvuqhq"],
  ["Drifella III #14", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeicpwc33jbnjddkuoid3b3fmo4ccpyfvxrb3zzen2fc7cgdxpociw4"],
  ["Drifella III #24", "https://lime-given-booby-462.mypinata.cloud/ipfs/bafybeiedkzat5narwopu7cwn7ldeb2vd4dk7pu65c3kh5lebqj4uj3elzi"],
];
const DRIFELLA_QUERY = `
  query CollectionMintsV2($slug: String!, $sortBy: CollectionMintsSortBy!, $limit: Int) {
    collectionMintsV2(slug: $slug, sortBy: $sortBy, limit: $limit) {
      mints {
        mint {
          onchainId
          name
          imageUri
          animationUri
          attributes {
            trait_type
            value
          }
        }
      }
    }
  }
`;
const METADATA_URL_CANDIDATES = [
  (index) => `${CARD_ASSET_BASE}/metadata/${cardAssetFolder(index)}/card-${index}.json`,
  (index) => `${CARD_ASSET_BASE}/metadata/${index}.json`,
  (index) => `https://cards.art/api/cardnft2/cards/${index}`,
];

let currentIndex = 1;
let cardFaceTexture = null;
let loadRequestId = 0;
let isCurrentHolographic = false;
let currentHolographicScore = null;
let currentMetadata = null;
let isInspecting = false;
let yaw = 0;
let pitch = -0.04;
let isPointerDown = false;
let previousPointer = { x: 0, y: 0 };
let moveTouchId = null;
let lookTouchId = null;
let mobileMove = { x: 0, y: 0 };
let lastLookTouch = { x: 0, y: 0 };

const keys = new Set();
const wallTextureCache = new Map();
const modelMixers = [];
const enemies = [];
const cardProjectiles = [];
let playerKills = 0;
let cardsThrown = 0;
let lastThrowAt = 0;
let pikaSwagEnemyTemplate = null;
let multiplayerSocket = null;
let localPlayerId = null;
let localHealth = 100;
let lastNetworkStateAt = 0;
const remotePlayers = new Map();
const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();
const right = new THREE.Vector3();
const cameraWorldDirection = new THREE.Vector3();
const tempVector = new THREE.Vector3();

document.querySelector("#app").innerHTML = `
  <main class="scene-shell" aria-label="Outdoor card walkaround">
    <canvas id="cardScene"></canvas>
    <img id="liveCardImage" class="live-card held-card" alt="Selected Card NFT 2 art" />
    <section id="inspectPanel" class="inspect-panel" aria-label="Card metadata" aria-hidden="true">
      <div class="inspect-content">
        <button id="closeInspectButton" class="close-inspect" type="button" aria-label="Close card details">Close</button>
        <img id="inspectImage" class="inspect-image" alt="" />
        <div class="inspect-details">
          <p class="eyebrow">Card Traits</p>
          <h2 id="inspectTitle">Card #001</h2>
          <dl id="metadataList" class="metadata-list"></dl>
        </div>
      </div>
    </section>
    <section class="csgo-chat" aria-label="CSGO style chat">
      <div id="csgoChatLog" class="csgo-chat-log" aria-live="polite"></div>
      <form id="csgoChatForm" class="csgo-chat-form" autocomplete="off">
        <span class="csgo-chat-prompt">say:</span>
        <input id="csgoChatInput" class="csgo-chat-input" type="text" maxlength="120" aria-label="Type CS:GO style chat message" />
      </form>
    </section>
    <section id="killFeed" class="kill-feed" aria-label="Kill feed" aria-live="polite"></section>
    <div class="fps-crosshair" aria-hidden="true"></div>
    <section class="fps-hud" aria-label="FPS stats">
      <div><span class="hud-label">KILLS</span><span id="killCount">0</span></div>
      <div><span class="hud-label">CARDS</span><span id="cardCount">0</span></div>
      <div><span class="hud-label">HP</span><span id="healthCount">100</span></div>
      <div><span class="hud-label">ONLINE</span><span id="onlineCount">1</span></div>
      <div class="hud-tip">Click to throw card • 2 hits to kill</div>
    </section>
    <section class="mobile-controls" aria-label="Mobile controls">
      <div id="moveStick" class="mobile-stick"><span></span></div>
      <div id="lookPad" class="mobile-look-pad"></div>
      <button id="mobileShoot" class="mobile-button shoot" type="button">THROW</button>
      <button id="mobileChat" class="mobile-button chat" type="button">CHAT</button>
    </section>
  </main>
`;

const canvas = document.querySelector("#cardScene");
const sceneShell = document.querySelector(".scene-shell");
const liveCardImage = document.querySelector("#liveCardImage");
const inspectPanel = document.querySelector("#inspectPanel");
const closeInspectButton = document.querySelector("#closeInspectButton");
const inspectImage = document.querySelector("#inspectImage");
const inspectTitle = document.querySelector("#inspectTitle");
const metadataList = document.querySelector("#metadataList");
const csgoChatLog = document.querySelector("#csgoChatLog");
const csgoChatForm = document.querySelector("#csgoChatForm");
const csgoChatInput = document.querySelector("#csgoChatInput");
const killFeed = document.querySelector("#killFeed");
const killCount = document.querySelector("#killCount");
const cardCount = document.querySelector("#cardCount");
const healthCount = document.querySelector("#healthCount");
const onlineCount = document.querySelector("#onlineCount");
const moveStick = document.querySelector("#moveStick");
const moveStickKnob = moveStick.querySelector("span");
const lookPad = document.querySelector("#lookPad");
const mobileShoot = document.querySelector("#mobileShoot");
const mobileChat = document.querySelector("#mobileChat");

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xa8b2bd);
scene.fog = new THREE.Fog(0xa8b2bd, 24, 96);

const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 160);
camera.position.set(0, 1.65, 5.5);
scene.add(camera);

const clock = new THREE.Clock();
const textureLoader = new THREE.TextureLoader();
textureLoader.setCrossOrigin("anonymous");
const gltfLoader = new GLTFLoader();

setupLighting();
createOutdoorEnvironment();
populateDrifellaCollection();
spawnEnemies();

const cardBackTexture = makeCardBackTexture();
cardFaceTexture = makeFallbackCardTexture("001", "LOADING");

const cardFaceMaterial = new THREE.MeshStandardMaterial({
  map: cardFaceTexture,
  roughness: 0.38,
  metalness: 0.02,
});
const cardBackMaterial = new THREE.MeshStandardMaterial({
  map: cardBackTexture,
  roughness: 0.48,
  metalness: 0.02,
});
const cardEdgeMaterial = new THREE.MeshStandardMaterial({ color: 0xf7f0df, roughness: 0.58 });

const heldRig = createHeldCardRig();
camera.add(heldRig);

const holoMaterial = createHolographicMaterial();
const heldHoloOverlay = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82 * CARD_RATIO, 20, 28), holoMaterial);
heldHoloOverlay.position.set(0, 0.012, 0);
heldHoloOverlay.rotation.x = -Math.PI / 2;
heldHoloOverlay.visible = false;
heldRig.userData.card.add(heldHoloOverlay);

function setupLighting() {
  scene.add(new THREE.HemisphereLight(0xdcefff, 0x4f534b, 1.25));

  const sun = new THREE.DirectionalLight(0xfff1c0, 3.2);
  sun.position.set(-16, 24, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 60;
  sun.shadow.camera.left = -28;
  sun.shadow.camera.right = 28;
  sun.shadow.camera.top = 28;
  sun.shadow.camera.bottom = -28;
  scene.add(sun);

  const warmBounce = new THREE.PointLight(0xffc781, 18, 24, 2);
  warmBounce.position.set(0, 5.5, 0);
  scene.add(warmBounce);
}

function createOutdoorEnvironment() {
  const concrete = new THREE.MeshStandardMaterial({ color: 0x8e8b82, roughness: 0.86 });
  const darkConcrete = new THREE.MeshStandardMaterial({ color: 0x555953, roughness: 0.9 });
  const plaster = new THREE.MeshStandardMaterial({ color: 0xb4a88f, roughness: 0.82 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x403a32, roughness: 0.78 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x55616a, roughness: 0.48, metalness: 0.25 });
  const crate = new THREE.MeshStandardMaterial({ color: 0x8a653f, roughness: 0.7 });

  addBox("main floor", [72, 0.4, 86], [0, -0.22, 0], concrete);
  addBox("a site floor", [24, 0.42, 22], [-20, -0.02, -26], darkConcrete);
  addBox("b site floor", [25, 0.42, 22], [21, -0.02, 25], darkConcrete);
  addBox("mid lane", [9, 0.03, 86], [0, 0.012, 0], new THREE.MeshStandardMaterial({ color: 0x77746c, roughness: 0.88 }));

  [
    [[72, 5.6, 1.2], [0, 2.6, -43]],
    [[72, 5.6, 1.2], [0, 2.6, 43]],
    [[1.2, 5.6, 86], [-36, 2.6, 0]],
    [[1.2, 5.6, 86], [36, 2.6, 0]],
    [[1.1, 4.4, 32], [-11, 2.1, -20]],
    [[1.1, 4.4, 32], [12, 2.1, 18]],
    [[21, 4.2, 1.1], [-21, 2.05, -12]],
    [[20, 4.2, 1.1], [22, 2.05, 12]],
    [[16, 4.7, 1.1], [0, 2.25, -4]],
    [[16, 4.7, 1.1], [0, 2.25, 5]],
    [[1.1, 4.4, 20], [-26, 2.1, 22]],
    [[1.1, 4.4, 20], [27, 2.1, -22]],
  ].forEach(([size, position]) => addBox("wall", size, position, plaster));

  [
    [[12, 0.55, 22], [-26, 2.4, 0]],
    [[12, 0.55, 22], [26, 2.4, 0]],
    [[14, 0.5, 6], [0, 2.8, 32]],
  ].forEach(([size, position]) => addBox("catwalk", size, position, metal));

  [
    [[9, 0.45, 14], [-18, 1.0, -4], [0.18, 0, 0]],
    [[9, 0.45, 14], [18, 1.0, 4], [-0.18, 0, 0]],
    [[10, 0.45, 11], [0, 1.15, 24], [-0.22, 0, 0]],
  ].forEach(([size, position, rotation]) => addBox("ramp", size, position, metal, rotation));

  [
    [[4, 2.2, 4], [-18, 1.05, -30]],
    [[4, 2.2, 4], [-24, 1.05, -23]],
    [[6, 1.8, 3], [-13, 0.85, -20]],
    [[5, 2.6, 5], [20, 1.25, 24]],
    [[4, 2.2, 4], [28, 1.05, 30]],
    [[5, 1.8, 3], [14, 0.85, 18]],
    [[3, 2.2, 3], [0, 1.05, -17]],
    [[7, 1.4, 3], [0, 0.65, 15]],
    [[3, 3.4, 8], [-8, 1.65, 0]],
    [[3, 3.4, 8], [8, 1.65, 0]],
  ].forEach(([size, position]) => addCrateStack(size, position, crate, trim));

  addBox("truck", [8, 2.7, 4.2], [-27, 1.25, 14], metal);
  addBox("truck cab", [3.4, 2.5, 4.2], [-21.4, 1.15, 14], metal);
  addBox("container", [14, 3.3, 4.5], [24, 1.55, -31], new THREE.MeshStandardMaterial({ color: 0x93654b, roughness: 0.64, metalness: 0.12 }));
  addBox("container side", [4.5, 3.3, 12], [-28, 1.55, 32], new THREE.MeshStandardMaterial({ color: 0x4f6b74, roughness: 0.66, metalness: 0.12 }));

  for (let i = 0; i < 18; i += 1) {
    const light = new THREE.PointLight(0xffdfaa, 6, 10, 2);
    light.position.set(-30 + (i % 6) * 12, 4.6, -30 + Math.floor(i / 6) * 30);
    scene.add(light);
    addBox("fixture", [0.8, 0.08, 0.8], [light.position.x, 4.48, light.position.z], trim);
  }

  for (let i = 0; i < 24; i += 1) {
    const barrier = addBox("barrier", [2.6, 0.9, 0.42], [randomSpread(58), 0.35, randomSpread(70)], trim);
    barrier.rotation.y = randomSpread(Math.PI);
  }
}

function addBox(name, size, position, material, rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material);
  mesh.name = name;
  mesh.position.set(position[0], position[1], position[2]);
  mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function addCrateStack(size, position, crateMaterial, trimMaterial) {
  const group = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), crateMaterial);
  box.castShadow = true;
  box.receiveShadow = true;
  group.add(box);

  const strapX = new THREE.Mesh(new THREE.BoxGeometry(size[0] + 0.08, 0.08, size[2] + 0.1), trimMaterial);
  strapX.position.y = size[1] * 0.18;
  strapX.castShadow = true;
  group.add(strapX);

  const strapY = new THREE.Mesh(new THREE.BoxGeometry(0.1, size[1] + 0.08, size[2] + 0.1), trimMaterial);
  strapY.position.x = size[0] * 0.22;
  strapY.castShadow = true;
  group.add(strapY);

  group.position.set(position[0], position[1], position[2]);
  group.rotation.y = randomSpread(0.4);
  scene.add(group);
  return group;
}

function spawnEnemies() {
  const spawnPoints = [
    [-18, 0, -28],
    [19, 0, 24],
    [-27, 0, 16],
    [28, 0, -30],
    [0, 0, 28],
    [-6, 0, -10],
  ];

  spawnPoints.forEach((position, index) => {
    const enemy = createEnemy(`bot_${index + 1}`, new THREE.Vector3(position[0], position[1], position[2]));
    enemies.push(enemy);
    scene.add(enemy.group);
  });
}

function createEnemy(name, position) {
  const group = new THREE.Group();
  group.name = name;
  group.position.copy(position);

  const teamColor = indexColor(name);
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: teamColor, roughness: 0.55, metalness: 0.05 });
  const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x20242c, roughness: 0.68 });
  const skinMaterial = new THREE.MeshStandardMaterial({ color: 0xc98f67, roughness: 0.72 });
  const fallbackRoot = new THREE.Group();
  group.add(fallbackRoot);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.72, 8, 18), bodyMaterial);
  body.position.y = 1.02;
  body.castShadow = true;
  body.receiveShadow = true;
  fallbackRoot.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), skinMaterial);
  head.position.y = 1.72;
  head.castShadow = true;
  fallbackRoot.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.06), darkMaterial);
  visor.position.set(0, 1.76, -0.21);
  fallbackRoot.add(visor);

  const healthBarBack = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.08), new THREE.MeshBasicMaterial({ color: 0x2a0c0c, side: THREE.DoubleSide }));
  healthBarBack.position.set(0, 2.14, 0);
  group.add(healthBarBack);

  const healthBar = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.052), new THREE.MeshBasicMaterial({ color: 0x63ff63, side: THREE.DoubleSide }));
  healthBar.position.set(0, 2.145, -0.002);
  group.add(healthBar);

  return {
    name,
    group,
    fallbackRoot,
    modelRoot: null,
    healthBar,
    health: 100,
    alive: true,
    respawnAt: 0,
    spawn: position.clone(),
    speed: 1.2 + Math.random() * 0.35,
  };
}

function applyPikaSwagToEnemies() {
  if (!pikaSwagEnemyTemplate) return;
  enemies.forEach((enemy) => attachPikaSwagEnemyModel(enemy));
  remotePlayers.forEach((remote) => attachRemotePikaModel(remote));
}

function attachPikaSwagEnemyModel(enemy) {
  if (!pikaSwagEnemyTemplate || enemy.modelRoot) return;

  const model = SkeletonUtils.clone(pikaSwagEnemyTemplate);
  model.name = `${enemy.name}_pikaswag`;
  normalizeModelForEnemy(model, 1.85);
  enemy.fallbackRoot.visible = false;
  enemy.modelRoot = model;
  enemy.group.add(model);
}

function normalizeModelForEnemy(model, targetHeight) {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const scale = size.y > 0 ? targetHeight / size.y : 1;
  model.scale.setScalar(scale);

  model.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(model);
  const center = scaledBox.getCenter(new THREE.Vector3());
  model.position.set(-center.x, -scaledBox.min.y, -center.z);
  model.rotation.y = 0;
}

function indexColor(value) {
  const index = Number.parseInt(String(value).replace(/\D/g, ""), 10) || 1;
  return [0x4f7cff, 0xd85d4b, 0x51a36d, 0xb98f35, 0x7250c8, 0x46a8a8][index % 6];
}

function throwHeldCard() {
  const now = performance.now();
  if (now - lastThrowAt < 220 || isInspecting || sceneShell.classList.contains("chatting")) return;
  lastThrowAt = now;
  cardsThrown += 1;
  updateCombatHud();

  camera.getWorldDirection(cameraWorldDirection).normalize();
  const spawn = camera.position.clone().addScaledVector(cameraWorldDirection, 0.72);
  spawn.y -= 0.1;

  const material = new THREE.MeshBasicMaterial({
    map: cardFaceMaterial.map || makeFallbackCardTexture("CARD", "THROWN"),
    side: THREE.DoubleSide,
    transparent: true,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34 * CARD_RATIO), material);
  mesh.position.copy(spawn);
  mesh.quaternion.copy(camera.quaternion);
  mesh.castShadow = true;
  scene.add(mesh);

  cardProjectiles.push({
    mesh,
    velocity: cameraWorldDirection.clone().multiplyScalar(24),
    bornAt: now,
    damage: 50,
  });
  sendMultiplayerShot(
    { x: spawn.x, y: spawn.y, z: spawn.z },
    { x: cameraWorldDirection.x, y: cameraWorldDirection.y, z: cameraWorldDirection.z },
  );

  heldRig.rotation.z -= 0.18;
  window.setTimeout(() => {
    heldRig.rotation.z += 0.18;
  }, 90);
}

function updateProjectiles(delta) {
  const now = performance.now();
  for (let index = cardProjectiles.length - 1; index >= 0; index -= 1) {
    const projectile = cardProjectiles[index];
    projectile.mesh.position.addScaledVector(projectile.velocity, delta);
    projectile.mesh.rotation.z += delta * 18;

    const hitEnemy = projectile.remote
      ? null
      : enemies.find((enemy) => {
          if (!enemy.alive) return false;
          tempVector.copy(enemy.group.position).y += 1.05;
          return projectile.mesh.position.distanceTo(tempVector) < 0.72;
        });

    if (hitEnemy) {
      damageEnemy(hitEnemy, projectile.damage);
      removeProjectile(index);
      continue;
    }

    const expired = now - projectile.bornAt > 2400;
    const outOfBounds = Math.abs(projectile.mesh.position.x) > 40 || Math.abs(projectile.mesh.position.z) > 46;
    if (expired || outOfBounds) removeProjectile(index);
  }
}

function removeProjectile(index) {
  const projectile = cardProjectiles[index];
  scene.remove(projectile.mesh);
  projectile.mesh.geometry.dispose();
  projectile.mesh.material.dispose();
  cardProjectiles.splice(index, 1);
}

function damageEnemy(enemy, amount) {
  enemy.health = Math.max(0, enemy.health - amount);
  const healthRatio = enemy.health / 100;
  enemy.healthBar.scale.x = Math.max(0.001, healthRatio);
  enemy.healthBar.position.x = (healthRatio - 1) * 0.43;

  if (enemy.health <= 0) killEnemy(enemy);
}

function killEnemy(enemy) {
  if (!enemy.alive) return;
  enemy.alive = false;
  enemy.respawnAt = performance.now() + 1800;
  enemy.group.visible = false;
  playerKills += 1;
  updateCombatHud();
  addCsgoChatMessage({
    type: "system",
    text: `you eliminated ${enemy.name} with a thrown card`,
  });
  addKillFeedEntry("you", enemy.name, true);
}

function updateEnemies(delta) {
  const now = performance.now();
  enemies.forEach((enemy) => {
    if (!enemy.alive) {
      if (now >= enemy.respawnAt) respawnEnemy(enemy);
      return;
    }

    const toPlayer = camera.position.clone().sub(enemy.group.position);
    toPlayer.y = 0;
    const distance = toPlayer.length();
    if (distance > 2.4) {
      toPlayer.normalize();
      enemy.group.position.addScaledVector(toPlayer, enemy.speed * delta);
      enemy.group.lookAt(camera.position.x, enemy.group.position.y, camera.position.z);
    }

    enemy.healthBar.parent.lookAt(camera.position);
  });
}

function respawnEnemy(enemy) {
  enemy.health = 100;
  enemy.alive = true;
  enemy.group.visible = true;
  enemy.group.position.copy(enemy.spawn).add(new THREE.Vector3(randomSpread(4), 0, randomSpread(4)));
  enemy.healthBar.scale.x = 1;
  enemy.healthBar.position.x = 0;
}

function updateCombatHud() {
  killCount.textContent = String(playerKills);
  cardCount.textContent = String(cardsThrown);
  healthCount.textContent = String(localHealth);
  onlineCount.textContent = String(1 + remotePlayers.size);
}

function connectMultiplayer() {
  const wsUrl = getMultiplayerUrl();
  multiplayerSocket = new WebSocket(wsUrl);

  multiplayerSocket.addEventListener("open", () => {
    addCsgoChatMessage({ type: "system", text: `multiplayer connected (${wsUrl})` });
    sendMultiplayerChat("system", "joined the server");
  });

  multiplayerSocket.addEventListener("message", (event) => {
    let data;
    try {
      data = JSON.parse(event.data);
    } catch {
      return;
    }
    handleMultiplayerMessage(data);
  });

  multiplayerSocket.addEventListener("close", () => {
    addCsgoChatMessage({ type: "system", text: "multiplayer disconnected, retrying..." });
    window.setTimeout(connectMultiplayer, 1800);
  });
}

function getMultiplayerUrl() {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const host = window.location.port === "5173"
    ? `${window.location.hostname}:3001`
    : window.location.host;
  return `${protocol}//${host}`;
}

function handleMultiplayerMessage(data) {
  if (data.type === "welcome") {
    localPlayerId = data.id;
    if (data.spawn) camera.position.set(data.spawn.x, data.spawn.y, data.spawn.z);
    syncRemotePlayers(data.players || [], true);
  } else if (data.type === "snapshot") {
    syncRemotePlayers(data.players || [], true);
  } else if (data.type === "state") {
    syncRemotePlayers([data.player], false);
  } else if (data.type === "chat") {
    renderNetworkChat(data);
  } else if (data.type === "shot" && data.shooterId !== localPlayerId) {
    spawnNetworkProjectile(data.origin, data.direction, data.card);
  } else if (data.type === "damage" && data.victimId === localPlayerId) {
    localHealth = data.health;
    updateCombatHud();
  } else if (data.type === "kill") {
    if (data.attackerId === localPlayerId) playerKills += 1;
    addKillFeedEntry(data.attackerName || "player", data.victimName || "player", true);
    addCsgoChatMessage({
      type: "system",
      text: `${data.attackerName || "player"} eliminated ${data.victimName || "player"} with a thrown card`,
    });
    updateCombatHud();
  } else if (data.type === "respawn") {
    localHealth = 100;
    camera.position.set(data.x, data.y, data.z);
    updateCombatHud();
  }
}

function addKillFeedEntry(attacker, victim, headshot = true) {
  const entry = document.createElement("div");
  entry.className = "kill-feed-entry";
  entry.innerHTML = `
    <span class="kill-feed-name attacker"></span>
    <span class="kill-feed-card" aria-label="card kill">▰</span>
    ${headshot ? '<span class="kill-feed-headshot" aria-label="headshot">☠</span>' : ""}
    <span class="kill-feed-name victim"></span>
  `;
  entry.querySelector(".attacker").textContent = attacker;
  entry.querySelector(".victim").textContent = victim;
  killFeed.prepend(entry);

  while (killFeed.children.length > 5) {
    killFeed.lastElementChild.remove();
  }

  window.setTimeout(() => {
    entry.classList.add("leaving");
    window.setTimeout(() => entry.remove(), 350);
  }, 4200);
}

function syncRemotePlayers(players, isFullSnapshot = false) {
  const seen = new Set();
  players.forEach((player) => {
    if (!player?.id) return;
    if (player.id === localPlayerId) {
      localHealth = player.health ?? localHealth;
      playerKills = player.kills ?? playerKills;
      updateCombatHud();
      return;
    }
    seen.add(player.id);
    let remote = remotePlayers.get(player.id);
    if (!remote) {
      remote = createRemotePlayer(player);
      remotePlayers.set(player.id, remote);
      scene.add(remote.group);
      if (pikaSwagEnemyTemplate) attachRemotePikaModel(remote);
    }
    remote.targetPosition.set(player.x || 0, 0, player.z || 0);
    remote.group.rotation.y = player.yaw || 0;
    remote.group.visible = player.alive !== false;
    remote.health = player.health ?? 100;
    remote.healthBar.scale.x = Math.max(0.001, remote.health / 100);
    remote.healthBar.position.x = (remote.health / 100 - 1) * 0.43;
  });

  if (isFullSnapshot) {
    for (const [id, remote] of remotePlayers) {
      if (seen.has(id)) continue;
      scene.remove(remote.group);
      remotePlayers.delete(id);
    }
  }
  updateCombatHud();
}

function createRemotePlayer(player) {
  const enemy = createEnemy(player.name || "remote", new THREE.Vector3(player.x || 0, 0, player.z || 0));
  enemy.group.name = `remote_${player.id}`;
  enemy.targetPosition = enemy.group.position.clone();
  return enemy;
}

function attachRemotePikaModel(remote) {
  attachPikaSwagEnemyModel(remote);
}

function updateRemotePlayers(delta) {
  remotePlayers.forEach((remote) => {
    remote.group.position.lerp(remote.targetPosition, 1 - Math.pow(0.001, delta));
    remote.healthBar.parent.lookAt(camera.position);
  });
}

function sendNetworkState(now) {
  if (!isSocketOpen() || now - lastNetworkStateAt < 50) return;
  lastNetworkStateAt = now;
  multiplayerSocket.send(JSON.stringify({
    type: "state",
    x: camera.position.x,
    y: camera.position.y,
    z: camera.position.z,
    yaw,
    pitch,
    card: currentIndex,
  }));
}

function sendMultiplayerChat(kind, text) {
  if (!isSocketOpen() || !text) return;
  multiplayerSocket.send(JSON.stringify({ type: "chat", kind, text }));
}

function sendMultiplayerShot(origin, direction) {
  if (!isSocketOpen()) return;
  multiplayerSocket.send(JSON.stringify({
    type: "shoot",
    origin,
    direction,
    card: currentIndex,
  }));
}

function isSocketOpen() {
  return multiplayerSocket?.readyState === WebSocket.OPEN;
}

function renderNetworkChat(data) {
  if (data.kind === "system") {
    addCsgoChatMessage({ type: "system", text: data.text });
  } else if (data.kind === "team") {
    addCsgoChatMessage({ type: "team", player: data.player, text: data.text });
  } else {
    addCsgoChatMessage({ type: "all", player: data.player, text: data.text });
  }
}

function spawnNetworkProjectile(origin, direction, card = 1) {
  const material = new THREE.MeshBasicMaterial({
    map: cardFaceMaterial.map || makeFallbackCardTexture(String(card).padStart(3, "0"), "REMOTE"),
    side: THREE.DoubleSide,
    transparent: true,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34 * CARD_RATIO), material);
  mesh.position.set(origin.x, origin.y, origin.z);
  mesh.lookAt(origin.x + direction.x, origin.y + direction.y, origin.z + direction.z);
  scene.add(mesh);
  cardProjectiles.push({
    mesh,
    velocity: new THREE.Vector3(direction.x, direction.y, direction.z).multiplyScalar(24),
    bornAt: performance.now(),
    damage: 0,
    remote: true,
  });
}

function updatePointerLook(deltaX, deltaY) {
  if (isInspecting || sceneShell.classList.contains("chatting")) return;
  yaw -= deltaX * 0.003;
  pitch = THREE.MathUtils.clamp(pitch - deltaY * 0.0024, -0.9, 0.55);
}

function loadPikaSwagModel() {
  gltfLoader.load(
    PIKA_SWAG_MODEL_URL,
    (gltf) => {
      const model = gltf.scene;
      model.name = "Pika Swag";

      preparePikaSwagModel(model);
      pikaSwagEnemyTemplate = SkeletonUtils.clone(model);
      applyPikaSwagToEnemies();

      normalizeAndPlaceModel(model, {
        position: new THREE.Vector3(0, 0, -8),
        height: 3.4,
        rotationY: Math.PI * 0.12,
      });

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(1.45, 1.75, 0.32, 36),
        new THREE.MeshStandardMaterial({
          color: 0x292633,
          roughness: 0.62,
          metalness: 0.18,
        }),
      );
      pedestal.position.set(0, 0.16, -8);
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      scene.add(pedestal);
      scene.add(model);

      if (gltf.animations?.length) {
        const mixer = new THREE.AnimationMixer(model);
        gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
        modelMixers.push(mixer);
      }
    },
    undefined,
    (error) => {
      console.warn("Could not load pikaswag.glb", error);
    },
  );
}

function preparePikaSwagModel(model) {
  model.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
    if (object.material) {
      object.material.side = THREE.DoubleSide;
      object.material.needsUpdate = true;
    }
  });
}

function normalizeAndPlaceModel(model, { position, height, rotationY }) {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const scale = size.y > 0 ? height / size.y : 1;
  model.scale.setScalar(scale);
  model.rotation.y = rotationY;

  model.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(model);
  const center = scaledBox.getCenter(new THREE.Vector3());
  model.position.set(
    position.x - center.x,
    position.y - scaledBox.min.y + 0.32,
    position.z - center.z,
  );
}

async function populateDrifellaCollection() {
  const items = await fetchDrifellaImages();
  createDrifellaImageWalls(shuffleArray(items));
}

async function fetchDrifellaImages() {
  return DRIFELLA_WALL_IMAGES.map(([name, imageUri]) => ({
    name,
    imageUri,
    originalImageUri: imageUri,
    attributes: [],
  }));
}

function tensorImageUrl(uri) {
  if (!uri) return DRIFELLA_COLLECTION_IMAGE;
  if (uri.includes("prod-image-cdn.tensor.trade")) return uri;
  return `https://prod-image-cdn.tensor.trade/images/500x500/freeze=false/${encodeURIComponent(uri)}`;
}

function createDrifellaImageWalls(items) {
  if (!items.length) return;

  const surfaces = [
    { center: [0, 2.8, -42.38], rotationY: 0, columns: 4, span: 72, height: 5.5, gap: 0.06 },
    { center: [0, 2.8, 42.38], rotationY: Math.PI, columns: 4, span: 72, height: 5.5, gap: 0.06 },
    { center: [-35.38, 2.8, 0], rotationY: Math.PI / 2, columns: 5, span: 86, height: 5.5, gap: 0.06 },
    { center: [35.38, 2.8, 0], rotationY: -Math.PI / 2, columns: 5, span: 86, height: 5.5, gap: 0.06 },
    { center: [-10.45, 2.2, -20], rotationY: Math.PI / 2, columns: 2, span: 32, height: 4.25, gap: 0.06 },
    { center: [11.45, 2.2, 18], rotationY: -Math.PI / 2, columns: 2, span: 32, height: 4.25, gap: 0.06 },
    { center: [-21, 2.1, -11.45], rotationY: 0, columns: 2, span: 21, height: 4.1, gap: 0.06 },
    { center: [22, 2.1, 11.45], rotationY: Math.PI, columns: 2, span: 20, height: 4.1, gap: 0.06 },
    { center: [0, 2.3, -3.45], rotationY: 0, columns: 2, span: 16, height: 4.45, gap: 0.06 },
    { center: [0, 2.3, 5.45], rotationY: Math.PI, columns: 2, span: 16, height: 4.45, gap: 0.06 },
  ];

  let imageIndex = 0;
  surfaces.forEach((surface) => {
    const rows = surface.rows || 1;
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < surface.columns; column += 1) {
        const item = items[imageIndex % items.length];
        const panel = createWallImagePanel(item, imageIndex, surface, column, row);
        scene.add(panel);
        imageIndex += 1;
      }
    }
  });
}

function createWallImagePanel(item, index, surface, column, row) {
  const width = (surface.span - surface.gap * (surface.columns - 1)) / surface.columns;
  const height = surface.height;
  const xOffset = (column - (surface.columns - 1) / 2) * (width + surface.gap);
  const yOffset = 0;
  const placeholder = makePlaceholderImageTexture(index);
  const material = createCoverImageMaterial(placeholder, width / height, 1);

  const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  const localPosition = new THREE.Vector3(xOffset, yOffset, 0.065);
  panel.position.set(surface.center[0], surface.center[1], surface.center[2]);
  panel.rotation.y = surface.rotationY;
  panel.translateX(localPosition.x);
  panel.translateY(localPosition.y);
  panel.translateZ(localPosition.z);
  panel.userData.collectionItem = item;

  loadWallTexture(item.imageUri)
    .then((texture) => {
      const aspect = getTextureAspect(texture);
      material.uniforms.uMap.value = texture;
      material.uniforms.uImageAspect.value = aspect;
      if (placeholder && placeholder !== texture) placeholder.dispose();
    })
    .catch(() => {
      material.uniforms.uTint.value.set(1, 0.82, 0.32);
    });

  return panel;
}

function createCoverImageMaterial(texture, planeAspect, imageAspect) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: texture },
      uPlaneAspect: { value: planeAspect },
      uImageAspect: { value: imageAspect },
      uTint: { value: new THREE.Color(1, 1, 1) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uPlaneAspect;
      uniform float uImageAspect;
      uniform vec3 uTint;
      varying vec2 vUv;

      void main() {
        vec2 uv = vUv;
        if (uImageAspect > uPlaneAspect) {
          uv.x = (uv.x - 0.5) * (uPlaneAspect / uImageAspect) + 0.5;
        } else {
          uv.y = (uv.y - 0.5) * (uImageAspect / uPlaneAspect) + 0.5;
        }
        gl_FragColor = vec4(texture2D(uMap, uv).rgb * uTint, 1.0);
      }
    `,
  });
}

function getTextureAspect(texture) {
  const image = texture?.image;
  const width = image?.naturalWidth || image?.videoWidth || image?.width || 1;
  const height = image?.naturalHeight || image?.videoHeight || image?.height || 1;
  if (!Number.isFinite(width) || !Number.isFinite(height) || height <= 0) return 1;
  return width / height;
}

function loadWallTexture(url) {
  if (wallTextureCache.has(url)) return wallTextureCache.get(url);

  const promise = new Promise((resolve, reject) => {
    textureLoader.load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;
        texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
        resolve(texture);
      },
      undefined,
      reject,
    );
  });

  wallTextureCache.set(url, promise);
  return promise;
}

function createImageMarker(item, index) {
  const group = new THREE.Group();
  const wallSlots = [
    { position: [-35.36, 2.8, -34 + (index % 9) * 8], rotation: [0, Math.PI / 2, 0] },
    { position: [35.36, 2.8, -34 + (index % 9) * 8], rotation: [0, -Math.PI / 2, 0] },
    { position: [-30 + (index % 8) * 8.5, 2.8, -42.36], rotation: [0, 0, 0] },
    { position: [-30 + (index % 8) * 8.5, 2.8, 42.36], rotation: [0, Math.PI, 0] },
    { position: [-10.42, 2.5, -30 + (index % 7) * 8], rotation: [0, Math.PI / 2, 0] },
    { position: [11.42, 2.5, -20 + (index % 7) * 8], rotation: [0, -Math.PI / 2, 0] },
  ];
  const slot = wallSlots[index % wallSlots.length];
  const height = 2.1 + Math.random() * 0.45;
  const width = height;

  const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x2a241a, roughness: 0.68, metalness: 0.04 });
  const imageMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.36,
    metalness: 0.02,
    map: makePlaceholderImageTexture(index),
  });

  textureLoader.load(
    item.imageUri,
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      imageMaterial.map?.dispose();
      imageMaterial.map = texture;
      imageMaterial.needsUpdate = true;
    },
    undefined,
    () => {
      imageMaterial.color.set(0xffffff);
    },
  );

  const image = new THREE.Mesh(new THREE.PlaneGeometry(width, height), imageMaterial);
  image.position.z = 0.055;
  image.castShadow = true;
  image.receiveShadow = true;
  group.add(image);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, height + 0.18, 0.08), frameMaterial);
  frame.position.set(0, 0, 0);
  frame.castShadow = true;
  group.add(frame);

  group.position.set(slot.position[0], slot.position[1], slot.position[2]);
  group.rotation.set(slot.rotation[0], slot.rotation[1], slot.rotation[2]);
  group.userData.collectionItem = item;
  return group;
}

function makePlaceholderImageTexture(index) {
  const placeholder = document.createElement("canvas");
  placeholder.width = 512;
  placeholder.height = 512;
  const ctx = placeholder.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 512, 512);
  gradient.addColorStop(0, index % 2 ? "#334d3a" : "#4c4530");
  gradient.addColorStop(1, index % 2 ? "#6f93a1" : "#8b5f58");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = "rgba(255, 248, 232, 0.8)";
  ctx.beginPath();
  ctx.arc(256, 256, 96, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(placeholder);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createHeldCardRig() {
  const rig = new THREE.Group();
  rig.position.set(0.52, -0.5, -1.08);
  rig.rotation.set(-0.2, -0.2, -0.05);

  const card = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.018, 0.82 * CARD_RATIO), [
    cardEdgeMaterial,
    cardEdgeMaterial,
    cardFaceMaterial,
    cardBackMaterial,
    cardEdgeMaterial,
    cardEdgeMaterial,
  ]);
  card.castShadow = true;
  card.receiveShadow = true;
  rig.add(card);
  rig.userData.card = card;

  const skin = new THREE.MeshStandardMaterial({ color: 0xc98f67, roughness: 0.72 });
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.22, 22, 16), skin);
  palm.position.set(0.18, -0.15, 0.18);
  palm.scale.set(1.25, 0.48, 0.72);
  palm.rotation.z = -0.24;
  palm.castShadow = true;
  rig.add(palm);

  for (let i = 0; i < 4; i += 1) {
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.34, 8, 12), skin);
    finger.position.set(-0.12 + i * 0.09, -0.1, -0.42);
    finger.rotation.set(1.12, 0.14, -0.06 + i * 0.05);
    finger.castShadow = true;
    rig.add(finger);
  }

  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.38, 8, 14), skin);
  thumb.position.set(0.42, -0.1, -0.1);
  thumb.rotation.set(1.1, -0.12, -0.85);
  thumb.castShadow = true;
  rig.add(thumb);

  const sleeve = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.12, 0.6, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x20242f, roughness: 0.7 }),
  );
  sleeve.position.set(0.48, -0.28, 0.46);
  sleeve.rotation.x = Math.PI / 2.4;
  sleeve.castShadow = true;
  rig.add(sleeve);

  return rig;
}

function makeCardBackTexture() {
  const canvasTexture = document.createElement("canvas");
  canvasTexture.width = 512;
  canvasTexture.height = 720;
  const ctx = canvasTexture.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 512, 720);
  gradient.addColorStop(0, "#f0c15a");
  gradient.addColorStop(1, "#14171e");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 720);
  ctx.strokeStyle = "#202637";
  ctx.lineWidth = 18;
  roundRect(ctx, 30, 30, 452, 660, 32);
  ctx.stroke();
  ctx.fillStyle = "#fff4ce";
  ctx.textAlign = "center";
  ctx.font = "700 72px Arial";
  ctx.fillText("SWAG", 256, 350);
  ctx.font = "700 34px Arial";
  ctx.fillText("WORLD", 256, 402);

  const texture = new THREE.CanvasTexture(canvasTexture);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function makeFallbackCardTexture(primary, secondary) {
  const canvasTexture = document.createElement("canvas");
  canvasTexture.width = 512;
  canvasTexture.height = 720;
  const ctx = canvasTexture.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 512, 720);
  gradient.addColorStop(0, "#f8f3df");
  gradient.addColorStop(1, "#fffaf0");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 720);
  ctx.strokeStyle = "#ad2734";
  ctx.lineWidth = 18;
  roundRect(ctx, 30, 30, 452, 660, 32);
  ctx.stroke();
  ctx.fillStyle = "#ad2734";
  ctx.beginPath();
  ctx.moveTo(256, 150);
  ctx.lineTo(362, 360);
  ctx.lineTo(256, 570);
  ctx.lineTo(150, 360);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1a1d24";
  ctx.textAlign = "center";
  ctx.font = "700 72px Arial";
  ctx.fillText(primary, 256, 350);
  ctx.font = "700 34px Arial";
  ctx.fillText(secondary, 256, 402);

  const texture = new THREE.CanvasTexture(canvasTexture);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function createHolographicMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      time: { value: 0 },
      opacity: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform float opacity;
      varying vec2 vUv;

      vec3 spectral(float t) {
        return 0.55 + 0.45 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + t));
      }

      void main() {
        float sweep = sin((vUv.x * 5.6 + vUv.y * 3.8) + time * 1.8);
        float bands = smoothstep(0.18, 1.0, sweep * 0.5 + 0.5);
        float edgeGlow = pow(1.0 - abs(vUv.x - 0.5) * 2.0, 0.35);
        float shimmer = sin((vUv.x - vUv.y) * 30.0 + time * 4.2) * 0.5 + 0.5;
        vec3 color = spectral(vUv.x * 0.8 + vUv.y * 0.45 + time * 0.08);
        float alpha = opacity * (0.25 + bands * 0.4 + shimmer * 0.12) * edgeGlow;
        gl_FragColor = vec4(color, alpha);
      }
    `,
  });
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
}

function formatCard(index) {
  return `Card #${String(index).padStart(3, "0")}`;
}

function cardUrl(index) {
  return `${CARD_ASSET_BASE}/cards/${cardAssetFolder(index)}/card-${index}.webp`;
}

function cardAssetFolder(index) {
  const folderStart = Math.floor((Math.max(1, index) - 1) / 1000) * 1000;
  return String(folderStart).padStart(4, "0");
}

function setCard(index) {
  currentIndex = ((index - 1 + TOTAL_CARDS) % TOTAL_CARDS) + 1;
  currentMetadata = null;
  currentHolographicScore = null;
  setHolographic(false, "Checking foil pattern...");
  liveCardImage.src = cardUrl(currentIndex);
  liveCardImage.alt = `${formatCard(currentIndex)} art`;
  loadCardArt(currentIndex);
  loadMetadata(currentIndex);
  if (isInspecting) renderInspectPanel();
}

function loadCardArt(index) {
  const requestId = ++loadRequestId;

  textureLoader.load(
    cardUrl(index),
    (texture) => {
      if (requestId !== loadRequestId) {
        texture.dispose();
        return;
      }

      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;

      const oldTexture = cardFaceTexture;
      cardFaceTexture = texture;
      cardFaceMaterial.map = texture;
      cardFaceMaterial.needsUpdate = true;
      if (oldTexture && oldTexture !== texture) oldTexture.dispose();
      detectHolographicFromImage(cardUrl(index), requestId);
    },
    undefined,
    () => {
      if (requestId !== loadRequestId) return;
      const fallback = makeFallbackCardTexture(String(index).padStart(3, "0"), "IMAGE UNAVAILABLE");
      const oldTexture = cardFaceTexture;
      cardFaceTexture = fallback;
      cardFaceMaterial.map = fallback;
      cardFaceMaterial.needsUpdate = true;
      if (oldTexture && oldTexture !== fallback) oldTexture.dispose();
      setHolographic(false, "Foil check unavailable");
    },
  );
}

function setHolographic(enabled, message) {
  isCurrentHolographic = enabled;
  sceneShell.classList.toggle("holographic-card", enabled);
  liveCardImage.classList.toggle("holographic", enabled);
  heldHoloOverlay.visible = enabled;
  cardFaceMaterial.roughness = enabled ? 0.16 : 0.38;
  cardFaceMaterial.metalness = enabled ? 0.14 : 0.02;
  cardFaceMaterial.needsUpdate = true;
}

function detectHolographicFromImage(url, requestId) {
  const probe = new Image();
  probe.crossOrigin = "anonymous";
  probe.decoding = "async";
  probe.onload = () => {
    if (requestId !== loadRequestId) return;
    const score = scoreHolographicImage(probe);
    currentHolographicScore = score;
    const enabled = score >= 0.18;
    const percent = Math.round(score * 100);
    setHolographic(enabled, enabled ? `Holographic detected (${percent})` : `Standard finish (${percent})`);
    if (isInspecting) renderInspectPanel();
  };
  probe.onerror = () => {
    if (requestId !== loadRequestId) return;
    setHolographic(false, "Foil check unavailable");
  };
  probe.src = url;
}

async function loadMetadata(index) {
  currentMetadata = buildFallbackMetadata(index);

  for (const getUrl of METADATA_URL_CANDIDATES) {
    const url = getUrl(index);
    try {
      const response = await fetch(url, { headers: { accept: "application/json" } });
      if (!response.ok) continue;
      const metadata = await response.json();
      currentMetadata = normalizeMetadata(metadata, url, index);
      break;
    } catch {
      // Keep the local fallback when the remote metadata endpoint is unavailable.
    }
  }

  if (isInspecting) renderInspectPanel();
}

function buildFallbackMetadata(index) {
  return {
    name: formatCard(index),
    description: "Trait metadata was not found from the checked endpoints.",
    image: cardUrl(index),
    source: "Local fallback",
    attributes: [],
  };
}

function normalizeMetadata(metadata, source, index) {
  const attributes = extractTraits(metadata);

  return {
    ...metadata,
    name: metadata.name || formatCard(index),
    description: metadata.description || "Metadata loaded from the card asset endpoint.",
    image: metadata.image || cardUrl(index),
    source,
    attributes,
  };
}

function extractTraits(metadata) {
  if (Array.isArray(metadata.attributes)) return metadata.attributes;
  if (Array.isArray(metadata.traits)) return metadata.traits;
  if (metadata.properties && Array.isArray(metadata.properties.attributes)) return metadata.properties.attributes;
  if (metadata.properties && Array.isArray(metadata.properties.traits)) return metadata.properties.traits;
  return [];
}

function renderInspectPanel() {
  const metadata = currentMetadata || buildFallbackMetadata(currentIndex);
  inspectTitle.textContent = metadata.name || formatCard(currentIndex);
  inspectImage.src = cardUrl(currentIndex);
  inspectImage.alt = `${formatCard(currentIndex)} centered card art`;

  const traitRows = Array.isArray(metadata.attributes)
    ? metadata.attributes.map((attribute) => [
        attribute.trait_type || attribute.trait || attribute.type || attribute.name || "Trait",
        attribute.value ?? attribute.display_value ?? "",
      ])
    : [];

  const rows = traitRows.length > 0
    ? traitRows
    : [["Traits", "No trait metadata found for this card from the checked endpoints."]];

  rows.push(
    ["Finish", isCurrentHolographic ? "Holographic" : "Standard"],
    [
      "Holographic Score",
      currentHolographicScore === null ? "Pending" : `${Math.round(currentHolographicScore * 100)}%`,
    ],
  );

  const fragment = document.createDocumentFragment();
  const seen = new Set();
  rows.forEach(([key, value]) => {
    const signature = `${key}:${String(value)}`;
    if (seen.has(signature)) return;
    seen.add(signature);

    const term = document.createElement("dt");
    term.textContent = key;
    const detail = document.createElement("dd");
    detail.textContent = stringifyMetadataValue(value);
    fragment.append(term, detail);
  });
  metadataList.replaceChildren(fragment);
}

function stringifyMetadataValue(value) {
  if (value === null || value === undefined || value === "") return "Unknown";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function openInspectPanel() {
  isInspecting = true;
  inspectPanel.setAttribute("aria-hidden", "false");
  sceneShell.classList.add("inspecting");
  renderInspectPanel();
}

function closeInspectPanel() {
  isInspecting = false;
  inspectPanel.setAttribute("aria-hidden", "true");
  sceneShell.classList.remove("inspecting");
}

function seedCsgoChat() {
  addCsgoChatMessage({ type: "system", text: "Connected to Swag World casual server." });
  addCsgoChatMessage({ type: "team", player: "drifella enjoyer", text: "hold mid, pika is on site" });
  addCsgoChatMessage({ type: "all", player: "swaglord", text: "nice walls lol" });
  addCsgoChatMessage({ type: "dead", player: "card flipper", text: "R to shuffle card" });
}

function addCsgoChatMessage(message) {
  const line = document.createElement("div");
  line.className = `csgo-chat-line ${message.type || "all"}`;

  if (message.type === "system") {
    const text = document.createElement("span");
    text.className = "csgo-chat-system";
    text.textContent = message.text;
    line.append(text);
  } else if (message.type === "team") {
    appendChatSpan(line, "(Team) ", "csgo-chat-team");
    appendChatSpan(line, `${message.player || "Player"}: `, "csgo-chat-team");
    appendChatSpan(line, message.text || "", "csgo-chat-team-text");
  } else {
    if (message.type === "dead") appendChatSpan(line, "*DEAD* ", "csgo-chat-dead");
    appendChatSpan(line, `${message.player || "Player"}: `, message.type === "dead" ? "csgo-chat-dead" : "csgo-chat-name");
    appendChatSpan(line, message.text || "", "csgo-chat-text");
  }

  csgoChatLog.append(line);
  while (csgoChatLog.children.length > 8) csgoChatLog.firstElementChild?.remove();
  csgoChatLog.scrollTop = csgoChatLog.scrollHeight;
}

function appendChatSpan(parent, textContent, className) {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = textContent;
  parent.append(span);
}

function openCsgoChat() {
  sceneShell.classList.add("chatting");
  if (document.pointerLockElement === canvas) document.exitPointerLock();
  csgoChatInput.focus();
}

function closeCsgoChat() {
  sceneShell.classList.remove("chatting");
  csgoChatInput.value = "";
  csgoChatInput.blur();
}

function submitCsgoChat() {
  const raw = csgoChatInput.value.trim();
  if (!raw) {
    closeCsgoChat();
    return;
  }

  if (raw.startsWith("/team ")) {
    addCsgoChatMessage({ type: "team", player: "you", text: raw.slice(6).trim() });
    sendMultiplayerChat("team", raw.slice(6).trim());
  } else if (raw.startsWith("/dead ")) {
    addCsgoChatMessage({ type: "dead", player: "you", text: raw.slice(6).trim() });
    sendMultiplayerChat("dead", raw.slice(6).trim());
  } else if (raw.startsWith("/system ")) {
    addCsgoChatMessage({ type: "system", text: raw.slice(8).trim() });
    sendMultiplayerChat("system", raw.slice(8).trim());
  } else {
    addCsgoChatMessage({ type: "all", player: "you", text: raw });
    sendMultiplayerChat("all", raw);
  }

  closeCsgoChat();
}

function scoreHolographicImage(image) {
  try {
    const sampleWidth = 96;
    const sampleHeight = 136;
    const analysisCanvas = document.createElement("canvas");
    analysisCanvas.width = sampleWidth;
    analysisCanvas.height = sampleHeight;
    const ctx = analysisCanvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(image, 0, 0, sampleWidth, sampleHeight);
    const pixels = ctx.getImageData(0, 0, sampleWidth, sampleHeight).data;

    let vividBright = 0;
    let hueSpread = 0;
    let sampled = 0;
    let previousHue = null;

    for (let i = 0; i < pixels.length; i += 16) {
      const red = pixels[i] / 255;
      const green = pixels[i + 1] / 255;
      const blue = pixels[i + 2] / 255;
      const { hue, saturation, value } = rgbToHsv(red, green, blue);
      if (saturation > 0.42 && value > 0.5) vividBright += 1;
      if (previousHue !== null) {
        const delta = Math.abs(hue - previousHue);
        hueSpread += Math.min(delta, 1 - delta);
      }
      previousHue = hue;
      sampled += 1;
    }

    const vividRatio = vividBright / sampled;
    const averageHueShift = hueSpread / Math.max(1, sampled - 1);
    return Math.min(1, vividRatio * 0.72 + averageHueShift * 1.5);
  } catch {
    return 0;
  }
}

function rgbToHsv(red, green, blue) {
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  let hue = 0;

  if (delta !== 0) {
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    hue /= 6;
    if (hue < 0) hue += 1;
  }

  return {
    hue,
    saturation: max === 0 ? 0 : delta / max,
    value: max,
  };
}

function randomOtherIndex(current) {
  let next = current;
  while (next === current) next = 1 + Math.floor(Math.random() * TOTAL_CARDS);
  return next;
}

function randomSpread(range) {
  return (Math.random() - 0.5) * range;
}

function shuffleArray(items) {
  const clone = [...items];
  for (let index = clone.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [clone[index], clone[swapIndex]] = [clone[swapIndex], clone[index]];
  }
  return clone;
}

function resize() {
  const { innerWidth, innerHeight } = window;
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}

function updateLook() {
  camera.rotation.order = "YXZ";
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
}

function updateMovement(delta) {
  if (isInspecting) {
    velocity.lerp(new THREE.Vector3(), 1 - Math.pow(0.001, delta));
    return;
  }

  direction.set(Math.sin(yaw), 0, Math.cos(yaw)).normalize();
  right.set(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();

  const input = new THREE.Vector3();
  if (keys.has("KeyW") || keys.has("ArrowUp")) input.addScaledVector(direction, -1);
  if (keys.has("KeyS") || keys.has("ArrowDown")) input.addScaledVector(direction, 1);
  if (keys.has("KeyA") || keys.has("ArrowLeft")) input.addScaledVector(right, -1);
  if (keys.has("KeyD") || keys.has("ArrowRight")) input.addScaledVector(right, 1);
  input.addScaledVector(direction, mobileMove.y);
  input.addScaledVector(right, mobileMove.x);

  if (input.lengthSq() > 0) input.normalize().multiplyScalar(5.2);
  velocity.lerp(input, 1 - Math.pow(0.001, delta));
  camera.position.addScaledVector(velocity, delta);
  camera.position.x = THREE.MathUtils.clamp(camera.position.x, -36, 36);
  camera.position.z = THREE.MathUtils.clamp(camera.position.z, -42, 42);
  camera.position.y = 1.65 + Math.sin(performance.now() * 0.008) * Math.min(0.035, velocity.length() * 0.004);
}

function animate() {
  const delta = Math.min(clock.getDelta(), 0.05);
  const seconds = clock.elapsedTime;
  updateMovement(delta);
  updateLook();
  modelMixers.forEach((mixer) => mixer.update(delta));
  updateEnemies(delta);
  updateRemotePlayers(delta);
  updateProjectiles(delta);
  sendNetworkState(performance.now());

  const walk = velocity.length() * 0.018;
  heldRig.position.x = 0.52 + Math.sin(seconds * 8.5) * walk;
  heldRig.position.y = -0.5 + Math.cos(seconds * 7.5) * walk * 0.55;
  heldRig.rotation.z = -0.05 + Math.sin(seconds * 5.5) * walk * 0.6;

  holoMaterial.uniforms.time.value = seconds;
  holoMaterial.uniforms.opacity.value += ((isCurrentHolographic ? 1 : 0) - holoMaterial.uniforms.opacity.value) * 0.08;

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

window.addEventListener("resize", resize);
window.addEventListener("keydown", (event) => {
  if (document.activeElement === csgoChatInput) {
    if (event.code === "Escape") {
      event.preventDefault();
      closeCsgoChat();
    }
    return;
  }

  if (event.code === "Enter") {
    event.preventDefault();
    openCsgoChat();
    return;
  }

  if (event.code === "Escape" && isInspecting) {
    closeInspectPanel();
    return;
  }
  if (!isInspecting && event.code === "KeyQ") setCard(currentIndex - 1);
  if (!isInspecting && event.code === "KeyE") setCard(currentIndex + 1);
  if (!isInspecting && event.code === "KeyR") setCard(randomOtherIndex(currentIndex));
  keys.add(event.code);
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) event.preventDefault();
});
window.addEventListener("keyup", (event) => {
  keys.delete(event.code);
});

canvas.addEventListener("pointerdown", (event) => {
  if (isInspecting) return;
  if (document.pointerLockElement !== canvas && !sceneShell.classList.contains("chatting")) {
    canvas.requestPointerLock?.();
  }
  if (event.button === 0) throwHeldCard();
  isPointerDown = true;
  previousPointer = { x: event.clientX, y: event.clientY };
  if (document.pointerLockElement !== canvas) {
    canvas.setPointerCapture(event.pointerId);
  }
});

canvas.addEventListener("pointermove", (event) => {
  if (document.pointerLockElement === canvas) return;
  if (!isPointerDown) return;
  const dx = event.clientX - previousPointer.x;
  const dy = event.clientY - previousPointer.y;
  previousPointer = { x: event.clientX, y: event.clientY };
  updatePointerLook(dx, dy);
});

canvas.addEventListener("pointerup", (event) => {
  isPointerDown = false;
  if (document.pointerLockElement !== canvas) {
    canvas.releasePointerCapture(event.pointerId);
  }
});

document.addEventListener("mousemove", (event) => {
  if (document.pointerLockElement !== canvas) return;
  updatePointerLook(event.movementX, event.movementY);
});
document.addEventListener("pointerlockchange", () => {
  sceneShell.classList.toggle("pointer-locked", document.pointerLockElement === canvas);
});

liveCardImage.addEventListener("click", openInspectPanel);
closeInspectButton.addEventListener("click", closeInspectPanel);
inspectPanel.addEventListener("click", (event) => {
  if (event.target === inspectPanel) closeInspectPanel();
});
csgoChatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitCsgoChat();
});

mobileShoot.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  event.stopPropagation();
  throwHeldCard();
});

mobileChat.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  event.stopPropagation();
  openCsgoChat();
});

moveStick.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  event.stopPropagation();
  moveTouchId = event.pointerId;
  moveStick.setPointerCapture(event.pointerId);
  updateMoveStick(event);
});

moveStick.addEventListener("pointermove", (event) => {
  if (event.pointerId !== moveTouchId) return;
  updateMoveStick(event);
});

moveStick.addEventListener("pointerup", resetMoveStick);
moveStick.addEventListener("pointercancel", resetMoveStick);

lookPad.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  event.stopPropagation();
  lookTouchId = event.pointerId;
  lastLookTouch = { x: event.clientX, y: event.clientY };
  lookPad.setPointerCapture(event.pointerId);
});

lookPad.addEventListener("pointermove", (event) => {
  if (event.pointerId !== lookTouchId) return;
  const dx = event.clientX - lastLookTouch.x;
  const dy = event.clientY - lastLookTouch.y;
  lastLookTouch = { x: event.clientX, y: event.clientY };
  updatePointerLook(dx * 1.35, dy * 1.35);
});

lookPad.addEventListener("pointerup", resetLookPad);
lookPad.addEventListener("pointercancel", resetLookPad);

function updateMoveStick(event) {
  const rect = moveStick.getBoundingClientRect();
  const radius = rect.width * 0.5;
  const x = THREE.MathUtils.clamp((event.clientX - rect.left - radius) / radius, -1, 1);
  const y = THREE.MathUtils.clamp((event.clientY - rect.top - radius) / radius, -1, 1);
  const length = Math.hypot(x, y);
  const scale = length > 1 ? 1 / length : 1;
  mobileMove = { x: x * scale, y: y * scale };
  moveStickKnob.style.transform = `translate(${mobileMove.x * 31}px, ${mobileMove.y * 31}px)`;
}

function resetMoveStick(event) {
  if (event.pointerId !== moveTouchId) return;
  moveTouchId = null;
  mobileMove = { x: 0, y: 0 };
  moveStickKnob.style.transform = "translate(0, 0)";
}

function resetLookPad(event) {
  if (event.pointerId !== lookTouchId) return;
  lookTouchId = null;
}

resize();
setCard(1);
seedCsgoChat();
connectMultiplayer();
animate();
window.setTimeout(loadPikaSwagModel, 250);
