import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ============================================================================
// 1. CONFIGURACIÓN DE ESCENA, CÁMARA Y RENDERIZADOR
// ============================================================================
const canvas = document.getElementById('webglCanvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070d19);
scene.fog = new THREE.FogExp2(0x070d19, 0.016);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 150);
camera.position.set(0, 2.9, 12.2);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.04;
controls.minDistance = 1.5;
controls.maxDistance = 28;
controls.target.set(0, 2.1, 6.2);

// ============================================================================
// 2. AUDIO SINTÉTICO INTERACTIVO (WEB AUDIO API)
// ============================================================================
function playInteractionSound(freq = 520) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.4, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch (_) {}
}

// ============================================================================
// 3. TEXTURAS PROCEDURALES PBR Y LOGOS INSTITUCIONALES
// ============================================================================
function createProceduralTexture(type) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  if (type === 'floorTile') {
    // Piso técnico de Centro de Datos (losetas antiestáticas)
    ctx.fillStyle = '#182232';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4000; i++) {
      const shade = 22 + Math.floor(Math.random() * 18);
      ctx.fillStyle = `rgb(${shade},${shade + 10},${shade + 22})`;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 3;
    for (let g = 0; g <= 512; g += 128) {
      ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(512, g); ctx.stroke();
    }
  } else if (type === 'rackMetal') {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#334155');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    // Rejilla de ventilación de rack
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    for (let y = 16; y < 512; y += 16) {
      for (let x = 16; x < 512; x += 24) {
        ctx.fillRect(x, y, 14, 6);
      }
    }
  } else if (type === 'wallPanel') {
    ctx.fillStyle = '#162033';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 496, 496);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.fillRect(24, 24, 464, 18);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Escudo de Ingeniería en Sistemas Computacionales
function drawISCLogo(ctx, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = r * 0.04;
  ctx.strokeStyle = '#1b2468';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
  ctx.lineWidth = r * 0.025;
  ctx.strokeStyle = '#1b2468';
  ctx.stroke();

  const title = 'INGENIERIA EN SISTEMAS COMPUTACIONALES';
  ctx.fillStyle = '#1b2468';
  ctx.font = `bold ${Math.round(r * 0.095)}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startAngle = -Math.PI * 0.88;
  const endAngle = -Math.PI * 0.12;
  const step = (endAngle - startAngle) / (title.length - 1);
  for (let i = 0; i < title.length; i++) {
    const angle = startAngle + i * step;
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * (r * 0.84), cy + Math.sin(angle) * (r * 0.84));
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(title[i], 0, 0);
    ctx.restore();
  }

  ctx.strokeStyle = '#1b2468';
  ctx.lineWidth = r * 0.022;
  for (let a = Math.PI * 0.22; a <= Math.PI * 0.78; a += 0.18) {
    const gx = cx + Math.cos(a) * (r * 0.83);
    const gy = cy + Math.sin(a) * (r * 0.83);
    ctx.strokeRect(gx - r * 0.04, gy - r * 0.04, r * 0.08, r * 0.08);
  }

  ctx.beginPath();
  ctx.ellipse(cx - r * 0.05, cy + r * 0.08, r * 0.55, r * 0.25, -0.35, 0, Math.PI * 2);
  ctx.strokeStyle = '#48a842';
  ctx.lineWidth = r * 0.035;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - r * 0.15, cy - r * 0.48);
  ctx.quadraticCurveTo(cx + r * 0.55, cy - r * 0.55, cx - r * 0.45, cy + r * 0.52);
  ctx.quadraticCurveTo(cx + r * 0.28, cy - r * 0.35, cx - r * 0.15, cy - r * 0.48);
  ctx.fillStyle = '#e31e24';
  ctx.fill();

  ctx.strokeStyle = '#1b2468';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = r * 0.025;
  ctx.fillRect(cx - r * 0.36, cy - r * 0.42, r * 0.26, r * 0.18);
  ctx.strokeRect(cx - r * 0.36, cy - r * 0.42, r * 0.26, r * 0.18);
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.38, cy - r * 0.24);
  ctx.lineTo(cx - r * 0.08, cy - r * 0.24);
  ctx.lineTo(cx - r * 0.04, cy - r * 0.18);
  ctx.lineTo(cx - r * 0.42, cy - r * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  for (let w = 1; w <= 3; w++) {
    ctx.beginPath();
    ctx.arc(cx - r * 0.28, cy + r * 0.26, r * 0.06 * w, -Math.PI * 0.65, -Math.PI * 0.1);
    ctx.strokeStyle = '#1b2468';
    ctx.lineWidth = r * 0.025;
    ctx.stroke();
  }

  const gears = [
    { x: cx + r * 0.25, y: cy + r * 0.02, gr: r * 0.09 },
    { x: cx + r * 0.36, y: cy + r * 0.16, gr: r * 0.08 },
    { x: cx + r * 0.20, y: cy + r * 0.22, gr: r * 0.07 }
  ];
  gears.forEach((g) => {
    ctx.beginPath();
    ctx.arc(g.x, g.y, g.gr, 0, Math.PI * 2);
    ctx.fillStyle = '#1b2468';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(g.x, g.y, g.gr * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });
  ctx.restore();
}

// Emblema institucional TecNM / ITSFCP
function drawInstLogo(ctx, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#1b396a';
  ctx.fill();
  ctx.lineWidth = r * 0.05;
  ctx.strokeStyle = '#d4af37';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.round(r * 0.3)}px Arial`;
  ctx.textAlign = 'center';
  ctx.fillText('TecNM', cx, cy - r * 0.06);
  ctx.font = `bold ${Math.round(r * 0.19)}px Arial`;
  ctx.fillStyle = '#93c5fd';
  ctx.fillText('ITSFCP', cx, cy + r * 0.26);
  ctx.restore();
}

// Mampara Institucional en Escena (Única ficha técnica principal)
function createTotemTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1280;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 1280);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(1, '#1e293b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1280);

  // Encabezado institucional con márgenes amplios para que no se encimen los logos
  ctx.fillStyle = '#1b396a';
  ctx.fillRect(0, 0, 1024, 310);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 310, 1024, 10);

  drawInstLogo(ctx, 130, 155, 86);
  drawISCLogo(ctx, 894, 155, 90);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 25px Segoe UI, Arial';
  ctx.fillText('TECNOLÓGICO NACIONAL DE MÉXICO', 512, 92);
  ctx.font = 'bold 21px Segoe UI, Arial';
  ctx.fillStyle = '#bae6fd';
  ctx.fillText('Instituto Tecnológico Superior de', 512, 138);
  ctx.fillText('Felipe Carrillo Puerto', 512, 168);
  ctx.font = 'bold 19px Segoe UI, Arial';
  ctx.fillStyle = '#fde047';
  ctx.fillText('EVI 3D: CENTRO DE DATOS Y CIBERSEGURIDAD', 512, 232);

  // Única ficha técnica con todos los datos solicitados
  const fields = [
    { label: 'ALUMNO:', value: 'Arturo Uriel Medina Tamayo' },
    { label: 'CARRERA:', value: 'Ingeniería en Sistemas Computacionales' },
    { label: 'ASIGNATURA:', value: 'Graficación' },
    { label: 'SEMESTRE Y GRUPO:', value: '3er Semestre — Grupo B (ISC - 3B)' },
    { label: 'DOCENTE:', value: 'Mtra. Paloma Góngora Sabido' },
    { label: 'TEMÁTICA:', value: 'Centro de Datos y Ciberseguridad (3 Estaciones)' }
  ];

  let y = 390;
  ctx.textAlign = 'left';
  fields.forEach((f) => {
    ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
    ctx.fillRect(68, y - 42, 888, 112);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(68, y - 42, 888, 112);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 21px Segoe UI, Arial';
    ctx.fillText(f.label, 94, y - 6);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 28px Segoe UI, Arial';
    ctx.fillText(f.value, 94, y + 38);
    y += 136;
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '21px Segoe UI, Arial';
  ctx.fillText('Usa WASD para caminar o haz clic en las estaciones para explorar', 512, 1235);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Pantallas informativas para las 3 estaciones de Centro de Datos y Ciberseguridad
function createScreenTexture(title, subtitle, lines, accentColor = '#38bdf8') {
  const c = document.createElement('canvas');
  c.width = 800;
  c.height = 500;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#070d19';
  ctx.fillRect(0, 0, 800, 500);

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 776, 476);

  ctx.fillStyle = accentColor;
  ctx.fillRect(12, 12, 776, 86);

  ctx.fillStyle = '#070d19';
  ctx.font = 'bold 31px Segoe UI, Arial';
  ctx.fillText(title, 32, 66);

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 25px Segoe UI, Arial';
  ctx.fillText(subtitle, 36, 148);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '23px Segoe UI, Arial';
  let ly = 205;
  lines.forEach((line) => {
    ctx.fillText('• ' + line, 40, ly);
    ly += 54;
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'italic 20px Segoe UI, Arial';
  ctx.fillText('[Haz clic aquí para inspeccionar el módulo]', 36, 455);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// 4. ILUMINACIÓN MIXTA (AMBIENTAL + SOL CON SOMBRAS + FOCALES)
// ============================================================================
const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.75);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 1.35);
sunLight.position.set(14, 22, 16);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 65;
const d = 22;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

function addStationSpotLight(x, y, z, targetX, targetZ, color) {
  const spot = new THREE.SpotLight(color, 50, 26, Math.PI / 5, 0.45, 1.2);
  spot.position.set(x, y, z);
  spot.target.position.set(targetX, 1, targetZ);
  scene.add(spot);
  scene.add(spot.target);
  return spot;
}

addStationSpotLight(0, 9, 9, 0, 6.2, 0x60a5fa);        // Mampara Institucional
addStationSpotLight(-11, 9, -2, -11, -5, 0x38bdf8);    // Estación 1: Red
addStationSpotLight(0, 9, -5, 0, -9, 0x22d3ee);        // Estación 2: Servidores y Nube
addStationSpotLight(11, 9, -2, 11, -5, 0xa855f7);      // Estación 3: Ciberseguridad

// ============================================================================
// 5. ARQUITECTURA DEL CENTRO DE DATOS (PRIMITIVAS + TEXTURAS PBR)
// ============================================================================
const floorTex = createProceduralTexture('floorTile');
floorTex.repeat.set(9, 9);
const rackTex = createProceduralTexture('rackMetal');
const wallTex = createProceduralTexture('wallPanel');
wallTex.repeat.set(6, 2);

const floorMat = new THREE.MeshStandardMaterial({
  map: floorTex,
  roughness: 0.45,
  metalness: 0.3
});

const wallMat = new THREE.MeshStandardMaterial({
  map: wallTex,
  roughness: 0.5,
  metalness: 0.35
});

const metalMat = new THREE.MeshStandardMaterial({
  map: rackTex,
  roughness: 0.32,
  metalness: 0.85
});

const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0x38bdf8,
  transparent: true,
  opacity: 0.25,
  roughness: 0.1,
  metalness: 0.1,
  transmission: 0.5
});

// Piso técnico elevado
const floor = new THREE.Mesh(new THREE.BoxGeometry(36, 0.4, 30), floorMat);
floor.position.y = -0.2;
floor.receiveShadow = true;
scene.add(floor);

function createWall(w, h, d, x, y, z, mat = wallMat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

createWall(36, 5.5, 0.4, 0, 2.75, -14);  // Muro trasero
createWall(0.4, 5.5, 30, -18, 2.75, 0);  // Muro izquierdo
createWall(0.4, 5.5, 30, 18, 2.75, 0);   // Muro derecho

// Mamparas de cristal templado que dividen las 3 salas internas
createWall(0.15, 3.6, 8.5, -5.5, 1.8, -6, glassMat);
createWall(0.15, 3.6, 8.5, 5.5, 1.8, -6, glassMat);

// ============================================================================
// 6. MAMPARA INSTITUCIONAL Y LAS 3 ESTACIONES DE CENTRO DE DATOS
// ============================================================================
const interactiveObjects = [];

function registerInteractive(mesh, data) {
  mesh.userData.interactive = data;
  interactiveObjects.push(mesh);
}

// --- MAMPARA / TÓTEM INSTITUCIONAL EN ESCENA ---
const totemGroup = new THREE.Group();
totemGroup.position.set(0, 0, 6.2);

const totemBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.35, 1.1), metalMat);
totemBase.position.y = 0.175;
totemBase.castShadow = true;
totemGroup.add(totemBase);

const totemBody = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.8, 0.35), metalMat);
totemBody.position.y = 2.1;
totemBody.castShadow = true;
totemGroup.add(totemBody);

const totemFront = new THREE.Mesh(
  new THREE.PlaneGeometry(2.8, 3.55),
  new THREE.MeshStandardMaterial({ map: createTotemTexture(), roughness: 0.25, metalness: 0.1 })
);
totemFront.position.set(0, 2.1, 0.19);
totemGroup.add(totemFront);

registerInteractive(totemFront, {
  tag: 'Ficha Técnica Institucional',
  title: 'Entorno Virtual Interactivo 3D',
  description: 'Proyecto individual de la asignatura Graficación: recorrido virtual por un Centro de Datos y Ciberseguridad.',
  specs: [
    'Alumno: Arturo Uriel Medina Tamayo',
    'Carrera: Ingeniería en Sistemas Computacionales (ISC - 3B)',
    'Docente: Mtra. Paloma Góngora Sabido',
    'Institución: TecNM — Campus Felipe Carrillo Puerto'
  ]
});
scene.add(totemGroup);

// --- ESTACIÓN 1: INFRAESTRUCTURA DE RED Y CONECTIVIDAD ---
const st1Group = new THREE.Group();
st1Group.position.set(-11, 0, -5.5);

// Gabinete de comunicaciones (Core Switch y Routers)
const netRack = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.3, 1.2), metalMat);
netRack.position.set(-1.5, 1.65, -0.5);
netRack.castShadow = true;
st1Group.add(netRack);

for (let i = 0; i < 7; i++) {
  const portBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.1, 0.06),
    new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x38bdf8 : 0x22c55e })
  );
  portBar.position.set(-1.5, 0.6 + i * 0.4, 0.12);
  st1Group.add(portBar);
}

// Pantalla de Topología de Red
const screen1Tex = createScreenTexture(
  'ESTACIÓN 1: INFRAESTRUCTURA DE RED',
  'Topología Core, Enrutamiento y Fibra Óptica',
  [
    'Switches Capa 3 de Alta Velocidad (10/40 Gbps)',
    'Segmentación por VLANs y Balanceo de Carga',
    'Redundancia de Enlaces y Protocolos BGP / OSPF',
    'Monitoreo de Latencia y Tráfico en Tiempo Real'
  ],
  '#38bdf8'
);
const monitor1 = new THREE.Mesh(
  new THREE.BoxGeometry(4.2, 2.4, 0.18),
  [metalMat, metalMat, metalMat, metalMat, new THREE.MeshBasicMaterial({ map: screen1Tex }), metalMat]
);
monitor1.position.set(0.8, 2.8, -1.0);
st1Group.add(monitor1);

registerInteractive(monitor1, {
  tag: 'Estación 1 • Conectividad',
  title: 'Infraestructura de Red del Centro de Datos',
  description: 'Núcleo de telecomunicaciones encargado de interconectar servidores, almacenamiento y enlaces externos de fibra óptica con alta disponibilidad.',
  specs: [
    'Arquitectura Spine-Leaf para minimizar cuellos de botella',
    'Segmentación lógica mediante VLANs y listas de control (ACL)',
    'Enlace redundante ISP con conmutación automática por falla'
  ]
});

// Nodo de paquetes de red animado matemáticamente (esfera + satélite orbital)
const netNodeCore = new THREE.Mesh(
  new THREE.IcosahedronGeometry(0.42, 1),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.75, wireframe: true })
);
netNodeCore.position.set(0.8, 1.15, 0.4);
st1Group.add(netNodeCore);

const packetOrbiter = new THREE.Mesh(
  new THREE.SphereGeometry(0.12, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0x34d399 })
);
packetOrbiter.position.set(1.5, 1.15, 0.4);
st1Group.add(packetOrbiter);

registerInteractive(netNodeCore, {
  tag: 'Tráfico de Paquetes',
  title: 'Enrutamiento Dinámico de Datos',
  description: 'Simulación del flujo continuo de tramas y paquetes IP entre el núcleo de red y los nodos periféricos.',
  specs: [
    'Trayectoria orbital calculada con funciones trigonométricas',
    'Inspección profunda de paquetes (DPI) activa'
  ]
});

scene.add(st1Group);

// --- ESTACIÓN 2: SERVIDORES, VIRTUALIZACIÓN Y NUBE (CLOUD) ---
const st2Group = new THREE.Group();
st2Group.position.set(0, 0, -9);

// Fila de 3 Racks de Servidores Blade y Almacenamiento SAN
[-2.2, 0, 2.2].forEach((rx, idx) => {
  const rack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.5, 1.3), metalMat);
  rack.position.set(rx, 1.75, -0.8);
  rack.castShadow = true;
  rack.receiveShadow = true;
  st2Group.add(rack);

  // LEDs indicadores de actividad de disco y CPU
  for (let u = 0; u < 8; u++) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.07, 0.05),
      new THREE.MeshBasicMaterial({ color: idx === 1 ? 0x22d3ee : 0x38bdf8 })
    );
    led.position.set(rx, 0.65 + u * 0.36, -0.13);
    st2Group.add(led);
  }

  registerInteractive(rack, {
    tag: `Estación 2 • Rack #${idx + 1}`,
    title: idx === 1 ? 'Clúster Principal de Nube Privada' : `Nodo de Cómputo y Almacenamiento #${idx + 1}`,
    description: 'Servidores de alto rendimiento configurados en alta disponibilidad para alojar aplicaciones institucionales y servicios en la nube.',
    specs: [
      'Virtualización con hipervisores y contenedores Docker/Kubernetes',
      'Almacenamiento redundante RAID 10 con discos NVMe empresariales',
      'Sistema de enfriamiento de pasillo frío y respaldo energético UPS'
    ]
  });
});

// Pantalla de Arquitectura Cloud
const screen2Tex = createScreenTexture(
  'ESTACIÓN 2: SERVIDORES Y NUBE',
  'Virtualización, Clústeres y Alta Disponibilidad',
  [
    'Nube Híbrida (IaaS / PaaS) y Orquestación de Contenedores',
    'Almacenamiento Redundante SAN y Respaldos Automatizados',
    'Balanceo de Carga y Escalabilidad Horizontal',
    'Climatización de Precisión y Energía Ininterrumpida (UPS)'
  ],
  '#22d3ee'
);
const monitor2 = new THREE.Mesh(
  new THREE.BoxGeometry(4.6, 2.3, 0.18),
  [metalMat, metalMat, metalMat, metalMat, new THREE.MeshBasicMaterial({ map: screen2Tex }), metalMat]
);
monitor2.position.set(0, 4.35, -0.9);
st2Group.add(monitor2);

registerInteractive(monitor2, {
  tag: 'Estación 2 • Cloud Computing',
  title: 'Arquitectura de Servidores y Nube',
  description: 'Infraestructura centralizada que garantiza continuidad operativa 24/7 mediante replicación de datos y virtualización.',
  specs: [
    'Disponibilidad del 99.98% mediante clústeres activo-activo',
    'Copias de seguridad cifradas en sitio y en la nube externa'
  ]
});

// Nube Holográfica Flotante (Animación matemática sinusoidal)
const cloudGroup = new THREE.Group();
cloudGroup.position.set(0, 1.75, 1.2);
const puffPositions = [
  [0, 0.1, 0, 0.42],
  [-0.38, -0.05, 0, 0.32],
  [0.38, -0.05, 0, 0.32],
  [0, -0.1, 0.25, 0.3]
];
const cloudMat = new THREE.MeshStandardMaterial({
  color: 0x38bdf8,
  emissive: 0x0369a1,
  emissiveIntensity: 0.55,
  roughness: 0.2
});
puffPositions.forEach(([px, py, pz, pr]) => {
  const puff = new THREE.Mesh(new THREE.SphereGeometry(pr, 20, 20), cloudMat);
  puff.position.set(px, py, pz);
  cloudGroup.add(puff);
});
st2Group.add(cloudGroup);

registerInteractive(cloudGroup, {
  tag: 'Servicios Cloud',
  title: 'Nube Institucional Virtualizada',
  description: 'Representación interactiva de los servicios bajo demanda, almacenamiento elástico y despliegue de máquinas virtuales.',
  specs: [
    'Levitación armónica impulsada por función Math.sin()',
    'Acceso remoto seguro mediante túneles cifrados'
  ]
});

scene.add(st2Group);

// --- ESTACIÓN 3: CIBERSEGURIDAD Y PROTECCIÓN DE DATOS ---
const st3Group = new THREE.Group();
st3Group.position.set(11, 0, -5.5);

// Consola SOC (Centro de Operaciones de Seguridad)
const socDesk = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.2, 1.8), metalMat);
socDesk.position.set(0, 1.0, 0.1);
socDesk.castShadow = true;
st3Group.add(socDesk);

[-1.9, 1.9].forEach((lx) => {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.0, 1.4), metalMat);
  leg.position.set(lx, 0.5, 0.1);
  st3Group.add(leg);
});

// Pantalla de Ciberseguridad y SOC
const screen3Tex = createScreenTexture(
  'ESTACIÓN 3: CIBERSEGURIDAD',
  'Protección de Datos, Cifrado y Defensa Activa',
  [
    'Firewall de Nueva Generación (NGFW) e IDS/IPS',
    'Cifrado de Datos en Tránsito (TLS 1.3) y Reposo (AES-256)',
    'Control de Acceso Multifactor (MFA) y Zero Trust',
    'Monitoreo SOC, Análisis Forense y Respuesta a Incidentes'
  ],
  '#c084fc'
);
const monitor3 = new THREE.Mesh(
  new THREE.BoxGeometry(4.4, 2.5, 0.18),
  [metalMat, metalMat, metalMat, metalMat, new THREE.MeshBasicMaterial({ map: screen3Tex }), metalMat]
);
monitor3.position.set(0, 3.1, -1.0);
st3Group.add(monitor3);

registerInteractive(monitor3, {
  tag: 'Estación 3 • Ciberseguridad',
  title: 'Centro de Operaciones de Seguridad (SOC)',
  description: 'Módulo dedicado a la confidencialidad, integridad y disponibilidad de la información mediante defensa en profundidad.',
  specs: [
    'Modelo Zero Trust: verificación continua de identidad y dispositivos',
    'Criptografía asimétrica (RSA/ECC) y hashes SHA-256',
    'Detección temprana de anomalías y mitigación DDoS'
  ]
});

// Escudo / Anillos Criptográficos (Animación matemática continua)
const cyberCore = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.45, 0),
  new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.85 })
);
cyberCore.position.set(0, 1.75, 0.25);
st3Group.add(cyberCore);

const cyberRing1 = new THREE.Mesh(
  new THREE.TorusGeometry(0.82, 0.04, 16, 48),
  new THREE.MeshBasicMaterial({ color: 0xc084fc })
);
cyberRing1.position.set(0, 1.75, 0.25);
st3Group.add(cyberRing1);

const cyberRing2 = new THREE.Mesh(
  new THREE.TorusGeometry(1.02, 0.03, 16, 48),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
);
cyberRing2.position.set(0, 1.75, 0.25);
st3Group.add(cyberRing2);

registerInteractive(cyberCore, {
  tag: 'Criptografía y Defensa',
  title: 'Núcleo de Cifrado y Protección Perimetral',
  description: 'Representación visual de las capas de seguridad que protegen los datos contra accesos no autorizados.',
  specs: [
    'Doble anillo de protección con rotación orbital continua',
    'Estándar de cifrado avanzado AES-256 y TLS 1.3'
  ]
});

scene.add(st3Group);

// ============================================================================
// 7. MODELADO MIXTO: MODELO 3D EXTERNO (.GLB) CON FALLBACK AUTOMÁTICO
// ============================================================================
const gltfLoader = new GLTFLoader();
const externalModelUrl = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/RobotExpressive/RobotExpressive.glb';

gltfLoader.load(
  externalModelUrl,
  (gltf) => {
    const model = gltf.scene;
    model.scale.set(0.48, 0.48, 0.48);
    model.position.set(0, 0, -3.5);
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    scene.add(model);
    registerInteractive(model, {
      tag: 'Modelo 3D Externo (.GLB)',
      title: 'Dron / Asistente de Auditoría y Seguridad',
      description: 'Modelo 3D externo optimizado para web integrado mediante GLTFLoader (modelado mixto con primitivas y mallas externas).',
      specs: [
        'Formato glTF/GLB ligero optimizado para navegador',
        'Supervisión automatizada del Centro de Datos'
      ]
    });
    hideLoader();
  },
  undefined,
  () => {
    hideLoader();
  }
);

function hideLoader() {
  const loader = document.getElementById('loader');
  if (loader) {
    loader.classList.add('fade-out');
    setTimeout(() => loader.remove(), 600);
  }
}
setTimeout(hideLoader, 2200);

// ============================================================================
// 8. NAVEGACIÓN DUAL (EXPLORACIÓN LIBRE WASD + RECORRIDO GUIADO SUAVE)
// ============================================================================
const cameraWaypoints = [
  { pos: new THREE.Vector3(0, 2.7, 10.6), target: new THREE.Vector3(0, 2.1, 6.2), label: '0. Ficha Institucional' },
  { pos: new THREE.Vector3(-11, 2.7, 0.2), target: new THREE.Vector3(-11, 2.2, -5.5), label: '1. Infraestructura de Red' },
  { pos: new THREE.Vector3(0, 2.9, -2.5), target: new THREE.Vector3(0, 2.3, -9), label: '2. Servidores y Nube' },
  { pos: new THREE.Vector3(11, 2.7, 0.2), target: new THREE.Vector3(11, 2.3, -5.5), label: '3. Ciberseguridad y Protección' }
];

let guidedTourActive = false;
let targetCamPos = cameraWaypoints[0].pos.clone();
let targetLookAt = cameraWaypoints[0].target.clone();

const modeStatus = document.getElementById('modeStatus');
const tourButtons = document.querySelectorAll('.tour-btn[data-station]');
const btnFreeExplore = document.getElementById('btnFreeExplore');

function startGuidedTour(index) {
  const wp = cameraWaypoints[index];
  if (!wp) return;
  guidedTourActive = true;
  targetCamPos.copy(wp.pos);
  targetLookAt.copy(wp.target);
  modeStatus.textContent = `Recorrido Guiado: ${wp.label}`;
  tourButtons.forEach((b) => b.classList.remove('active'));
  const activeBtn = document.querySelector(`.tour-btn[data-station="${index}"]`);
  if (activeBtn) activeBtn.classList.add('active');
  playInteractionSound(440 + index * 90);
}

function enableFreeExploration() {
  guidedTourActive = false;
  modeStatus.textContent = 'Modo: Exploración Libre (WASD + Ratón)';
  tourButtons.forEach((b) => b.classList.remove('active'));
}

tourButtons.forEach((btn) => {
  btn.addEventListener('click', () => startGuidedTour(Number(btn.dataset.station)));
});

btnFreeExplore.addEventListener('click', enableFreeExploration);

controls.addEventListener('start', () => {
  if (guidedTourActive) enableFreeExploration();
});

const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.key === '0') startGuidedTour(0);
  if (e.key === '1') startGuidedTour(1);
  if (e.key === '2') startGuidedTour(2);
  if (e.key === '3') startGuidedTour(3);
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

function updateFreeMovement(delta) {
  const speed = 7.5 * delta;
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  forward.y = 0;
  forward.normalize();

  const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
  const move = new THREE.Vector3();

  if (keys['KeyW'] || keys['ArrowUp']) move.add(forward);
  if (keys['KeyS'] || keys['ArrowDown']) move.sub(forward);
  if (keys['KeyD'] || keys['ArrowRight']) move.add(right);
  if (keys['KeyA'] || keys['ArrowLeft']) move.sub(right);

  if (move.lengthSq() > 0) {
    enableFreeExploration();
    move.normalize().multiplyScalar(speed);
    const nextPos = camera.position.clone().add(move);
    if (nextPos.x > -16.5 && nextPos.x < 16.5 && nextPos.z > -12.5 && nextPos.z < 13.5) {
      camera.position.add(move);
      controls.target.add(move);
    }
  }
}

// ============================================================================
// 9. INTERACCIÓN POR CLIC (RAYCASTER + TARJETAS INFORMATIVAS)
// ============================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

const infoCard = document.getElementById('infoCard');
const cardTag = document.getElementById('cardTag');
const cardTitle = document.getElementById('cardTitle');
const cardDescription = document.getElementById('cardDescription');
const cardSpecs = document.getElementById('cardSpecs');

document.getElementById('closeCard').addEventListener('click', () => {
  infoCard.classList.add('hidden');
});

function showInfoCard(data) {
  cardTag.textContent = data.tag;
  cardTitle.textContent = data.title;
  cardDescription.textContent = data.description;
  cardSpecs.innerHTML = data.specs.map((s) => `<li>${s}</li>`).join('');
  infoCard.classList.remove('hidden');
  playInteractionSound(620);
}

window.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

window.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (dist > 6) return;
  if (e.target !== canvas) return;

  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveObjects, true);

  if (hits.length > 0) {
    let obj = hits[0].object;
    while (obj && !obj.userData.interactive) {
      obj = obj.parent;
    }
    if (obj && obj.userData.interactive) {
      showInfoCard(obj.userData.interactive);
    }
  }
});

window.addEventListener('pointermove', (e) => {
  if (e.target !== canvas) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveObjects, true);
  document.body.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
});

// ============================================================================
// 10. BUCLE DE ANIMACIÓN MATEMÁTICA CONTINUA Y RENDERIZADO
// ============================================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  const elapsed = clock.getElapsedTime();

  // 1) Estación 1 (Red): Nodo girando y paquete orbitando con seno/coseno
  netNodeCore.rotation.y = elapsed * 1.1;
  netNodeCore.position.y = 1.15 + Math.sin(elapsed * 2.2) * 0.1;
  packetOrbiter.position.x = 0.8 + Math.cos(elapsed * 2.8) * 0.72;
  packetOrbiter.position.z = 0.4 + Math.sin(elapsed * 2.8) * 0.72;

  // 2) Estación 2 (Nube): Levitación armónica de la nube virtual
  cloudGroup.position.y = 1.75 + Math.sin(elapsed * 2.0) * 0.15;
  cloudGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.35;

  // 3) Estación 3 (Ciberseguridad): Núcleo criptográfico y doble anillo orbital
  cyberCore.position.y = 1.75 + Math.sin(elapsed * 2.5) * 0.12;
  cyberCore.rotation.y = -elapsed * 1.4;
  cyberRing1.rotation.x = Math.PI / 3 + Math.sin(elapsed * 1.5) * 0.4;
  cyberRing1.rotation.y = elapsed * 1.8;
  cyberRing2.rotation.y = -elapsed * 1.3;
  cyberRing2.rotation.z = Math.cos(elapsed * 1.4) * 0.45;

  // 4) Navegación Dual
  if (guidedTourActive) {
    camera.position.lerp(targetCamPos, 0.045);
    controls.target.lerp(targetLookAt, 0.055);
    if (camera.position.distanceTo(targetCamPos) < 0.08) {
      guidedTourActive = false;
      modeStatus.textContent = 'Modo: Exploración Libre (WASD + Ratón)';
    }
  } else {
    updateFreeMovement(delta);
  }

  controls.update();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();