import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

const _vec3 = new THREE.Vector3();

function createMonitorScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 440;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep studio slate screen background
    ctx.fillStyle = '#0D0E12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Window chrome header
    ctx.fillStyle = '#15171F';
    ctx.fillRect(42, 34, 940, 42);
    ctx.fillStyle = '#345CFF';
    ctx.fillRect(42, 34, 4, 42);

    ctx.fillStyle = '#EAE9E3';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText('ADARSH.DEV  —  WORKSTATION ENVIRONMENT', 64, 61);

    // Code editor column (left)
    ctx.fillStyle = '#121319';
    ctx.fillRect(42, 92, 540, 306);

    const codeLines = [
      { text: 'const engineer = {', color: '#EAE9E3' },
      { text: '  name: "Adarsh Pandey",', color: '#9C9C95' },
      { text: '  focus: ["Full Stack", "AI / ML", "WebGL"],', color: '#7894FF' },
      { text: '  stack: ["React", "TypeScript", "Java", "Python"],', color: '#9C9C95' },
      { text: '  education: "TYBSc IT — Mumbai",', color: '#9C9C95' },
      { text: '  craft: "Editorial precision + scalable code"', color: '#EAE9E3' },
      { text: '};', color: '#EAE9E3' },
    ];
    ctx.font = '500 16px "JetBrains Mono", monospace';
    codeLines.forEach((line, idx) => {
      ctx.fillStyle = 'rgba(156,156,149,0.4)';
      ctx.fillText(String(idx + 1).padStart(2, '0'), 62, 136 + idx * 34);
      ctx.fillStyle = line.color;
      ctx.fillText(line.text, 102, 136 + idx * 34);
    });

    // Architectural wireframe viewport (right)
    ctx.fillStyle = '#121319';
    ctx.fillRect(602, 92, 380, 306);
    ctx.strokeStyle = '#345CFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(646, 138, 292, 214);

    ctx.strokeStyle = 'rgba(234,233,227,0.45)';
    ctx.lineWidth = 1.25;
    for (let i = 0; i < 6; i += 1) {
      const inset = i * 16;
      ctx.strokeRect(660 + inset, 152 + inset * 0.7, 264 - inset * 2, 186 - inset * 1.4);
    }

    ctx.fillStyle = '#EAE9E3';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText('SPATIAL MESH · 60 FPS TARGET', 646, 122);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function buildProceduralWorkstation(): {
  root: THREE.Group;
  fans: THREE.Object3D[];
  floatingAccents: THREE.Object3D[];
  dispose: () => void;
} {
  const root = new THREE.Group();
  const fans: THREE.Object3D[] = [];
  const floatingAccents: THREE.Object3D[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Materials with calibrated roughness & metalness contrast
  const deskMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1c1d21,
      roughness: 0.78,
      metalness: 0.08,
    }),
  );
  const aluminumMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc8c7c1,
      roughness: 0.28,
      metalness: 0.88,
    }),
  );
  const matteBlackMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x121316,
      roughness: 0.55,
      metalness: 0.35,
    }),
  );
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1b2438,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
  );
  const accentBlueMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x345cff,
      emissive: 0x345cff,
      emissiveIntensity: 1.35,
      roughness: 0.3,
      metalness: 0.2,
    }),
  );
  const copperMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xb87333,
      roughness: 0.25,
      metalness: 0.9,
    }),
  );
  const screenTexture = track(createMonitorScreenTexture());
  const screenMat = track(
    new THREE.MeshStandardMaterial({
      map: screenTexture,
      emissiveMap: screenTexture,
      emissive: 0xffffff,
      emissiveIntensity: 0.52,
      roughness: 0.22,
      metalness: 0.05,
    }),
  );

  // 1. Studio Desk Slab (bottom-center grounded)
  const deskGeo = track(new THREE.BoxGeometry(5.2, 0.14, 2.5));
  const desk = new THREE.Mesh(deskGeo, deskMat);
  desk.position.set(0, -0.07, 0);
  desk.receiveShadow = true;
  desk.castShadow = true;
  root.add(desk);

  // Wool Desk Mat (offset +0.015 to prevent Z-fighting)
  const matGeo = track(new THREE.BoxGeometry(2.4, 0.02, 1.05));
  const deskPadMat = track(
    new THREE.MeshStandardMaterial({ color: 0x26272c, roughness: 0.92, metalness: 0.02 }),
  );
  const deskPad = new THREE.Mesh(matGeo, deskPadMat);
  deskPad.position.set(-0.38, 0.01, 0.38);
  deskPad.receiveShadow = true;
  root.add(deskPad);

  // 2. Ultrawide Monitor Group
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(-0.38, 0, -0.35);

  const standBaseGeo = track(new THREE.BoxGeometry(0.75, 0.03, 0.42));
  const standBase = new THREE.Mesh(standBaseGeo, aluminumMat);
  standBase.position.set(0, 0.015, 0);
  standBase.castShadow = true;
  standBase.receiveShadow = true;
  monitorGroup.add(standBase);

  const standNeckGeo = track(new THREE.BoxGeometry(0.11, 0.62, 0.08));
  const standNeck = new THREE.Mesh(standNeckGeo, aluminumMat);
  standNeck.position.set(0, 0.33, -0.08);
  standNeck.rotation.x = -0.08;
  standNeck.castShadow = true;
  monitorGroup.add(standNeck);

  const panelHousingGeo = track(new THREE.BoxGeometry(2.38, 1.04, 0.06));
  const panelHousing = new THREE.Mesh(panelHousingGeo, matteBlackMat);
  panelHousing.position.set(0, 0.86, 0.02);
  panelHousing.castShadow = true;
  panelHousing.receiveShadow = true;
  monitorGroup.add(panelHousing);

  const screenGeo = track(new THREE.PlaneGeometry(2.3, 0.96));
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.set(0, 0.86, 0.052);
  monitorGroup.add(screenMesh);

  root.add(monitorGroup);

  // 3. Custom Tempered-Glass Desktop PC Tower (Right Side)
  const pcGroup = new THREE.Group();
  pcGroup.position.set(1.55, 0, -0.08);
  pcGroup.rotation.y = -0.22;

  const chassisBottom = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.78, 0.06, 1.34)),
    matteBlackMat,
  );
  chassisBottom.position.set(0, 0.03, 0);
  chassisBottom.castShadow = true;
  chassisBottom.receiveShadow = true;
  pcGroup.add(chassisBottom);

  const chassisTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.78, 0.05, 1.34)),
    matteBlackMat,
  );
  chassisTop.position.set(0, 1.32, 0);
  chassisTop.castShadow = true;
  pcGroup.add(chassisTop);

  const chassisBack = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.78, 1.26, 0.06)),
    matteBlackMat,
  );
  chassisBack.position.set(0, 0.675, -0.64);
  chassisBack.castShadow = true;
  pcGroup.add(chassisBack);

  const chassisRightWall = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.05, 1.26, 1.3)),
    matteBlackMat,
  );
  chassisRightWall.position.set(0.365, 0.675, 0);
  chassisRightWall.castShadow = true;
  pcGroup.add(chassisRightWall);

  // Front aluminum frame pillars & subtle electric blue light strip
  const pillarGeo = track(new THREE.BoxGeometry(0.05, 1.26, 0.06));
  const frontLeftPillar = new THREE.Mesh(pillarGeo, aluminumMat);
  frontLeftPillar.position.set(-0.365, 0.675, 0.64);
  frontLeftPillar.castShadow = true;
  pcGroup.add(frontLeftPillar);

  const frontAccentStrip = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.02, 1.12, 0.02)),
    accentBlueMat,
  );
  frontAccentStrip.position.set(-0.38, 0.675, 0.655);
  pcGroup.add(frontAccentStrip);

  // Internal Motherboard & GPU
  const motherboard = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.03, 0.92, 0.88)),
    track(new THREE.MeshStandardMaterial({ color: 0x1a1d24, roughness: 0.65, metalness: 0.4 })),
  );
  motherboard.position.set(0.26, 0.72, -0.1);
  pcGroup.add(motherboard);

  const gpuShroud = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.34, 0.14, 0.72)),
    aluminumMat,
  );
  gpuShroud.position.set(0.08, 0.56, 0.02);
  gpuShroud.castShadow = true;
  pcGroup.add(gpuShroud);

  const gpuLightBar = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.02, 0.025, 0.62)),
    accentBlueMat,
  );
  gpuLightBar.position.set(-0.095, 0.57, 0.02);
  pcGroup.add(gpuLightBar);

  // Copper CPU heatsink pipes
  const coolerBlock = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 0.22, 0.22)),
    copperMat,
  );
  coolerBlock.position.set(0.14, 0.88, -0.14);
  pcGroup.add(coolerBlock);

  // Dual Cooling Fans (rotating blades)
  const fanRingGeo = track(new THREE.TorusGeometry(0.16, 0.02, 10, 28));
  const bladeGeo = track(new THREE.BoxGeometry(0.24, 0.04, 0.015));
  [0.42, 0.86].forEach((yPos) => {
    const fanAssembly = new THREE.Group();
    fanAssembly.position.set(-0.04, yPos, 0.58);

    const ring = new THREE.Mesh(fanRingGeo, matteBlackMat);
    fanAssembly.add(ring);

    const rotor = new THREE.Group();
    for (let b = 0; b < 5; b += 1) {
      const blade = new THREE.Mesh(bladeGeo, aluminumMat);
      blade.rotation.z = (b * Math.PI) / 5;
      rotor.add(blade);
    }
    fanAssembly.add(rotor);
    fans.push(rotor);
    pcGroup.add(fanAssembly);
  });

  // Tempered Glass Side Panel
  const glassSide = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.02, 1.22, 1.24)),
    glassMat,
  );
  glassSide.position.set(-0.37, 0.675, 0);
  glassSide.renderOrder = 2;
  pcGroup.add(glassSide);

  root.add(pcGroup);

  // 4. 65% Mechanical Keyboard with Instanced Keycaps
  const kbGroup = new THREE.Group();
  kbGroup.position.set(-0.55, 0.02, 0.42);

  const kbBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.04, 0.05, 0.38)),
    aluminumMat,
  );
  kbBase.position.set(0, 0.025, 0);
  kbBase.castShadow = true;
  kbBase.receiveShadow = true;
  kbGroup.add(kbBase);

  const keyGeo = track(new THREE.BoxGeometry(0.054, 0.028, 0.054));
  const keyMat = track(
    new THREE.MeshStandardMaterial({ color: 0xeae9e3, roughness: 0.45, metalness: 0.05 }),
  );
  const cols = 14;
  const rows = 5;
  const keysMesh = new THREE.InstancedMesh(keyGeo, keyMat, cols * rows);
  const dummy = new THREE.Object3D();
  const keyColor = new THREE.Color();
  let idx = 0;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      dummy.position.set(-0.44 + c * 0.067, 0.06, -0.12 + r * 0.062);
      dummy.updateMatrix();
      keysMesh.setMatrixAt(idx, dummy.matrix);
      if (r === 0 && c === 0) {
        keyColor.setHex(0x345cff);
      } else if (r === 4 && c >= 4 && c <= 8) {
        keyColor.setHex(0x1f2128);
      } else {
        keyColor.setHex(0xdedcd4);
      }
      keysMesh.setColorAt(idx, keyColor);
      idx += 1;
    }
  }
  keysMesh.computeBoundingSphere();
  keysMesh.castShadow = true;
  kbGroup.add(keysMesh);
  root.add(kbGroup);

  // 5. Ergonomic Wireless Mouse
  const mouseBody = new THREE.Mesh(
    track(new THREE.CapsuleGeometry(0.075, 0.1, 8, 16)),
    matteBlackMat,
  );
  mouseBody.rotation.x = Math.PI / 2;
  mouseBody.scale.set(1, 1, 0.58);
  mouseBody.position.set(0.32, 0.048, 0.44);
  mouseBody.castShadow = true;
  root.add(mouseBody);

  // 6. Subtle Floating Architectural Polyhedra (subtle motion elements)
  const floatMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x345cff,
      roughness: 0.3,
      metalness: 0.65,
      wireframe: true,
    }),
  );
  const float1 = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.16, 0)), floatMat);
  float1.position.set(-1.9, 1.35, -0.35);
  root.add(float1);
  floatingAccents.push(float1);

  const float2 = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.12, 0)), floatMat);
  float2.position.set(2.2, 1.65, -0.4);
  root.add(float2);
  floatingAccents.push(float2);

  return {
    root,
    fans,
    floatingAccents,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export default function Interactive3DSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [modelSource, setModelSource] = useState<'procedural' | 'gltf'>('procedural');

  const autoRotateRef = useRef(autoRotate);
  const wireframeRef = useRef(wireframeMode);
  const resetTriggerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    wireframeRef.current = wireframeMode;
  }, [wireframeMode]);

  // Lazy mount WebGL only when section approaches viewport so homepage FCP stays instant
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x111114, 0.048);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      60,
    );
    const defaultCamPos = new THREE.Vector3(3.4, 2.35, 4.4);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 8.2;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(0.25, 0.55, 0);

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xcddaff, 0x1e1d22, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.2);
    keyLight.position.set(4.5, 6.2, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x345cff, 1.35);
    rimLight.position.set(-4.2, 3.2, -3.6);
    scene.add(rimLight);

    // Contact Ground Shadow Plane
    const groundGeo = new THREE.CircleGeometry(4.6, 48);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x141519,
      roughness: 0.9,
      metalness: 0.05,
      transparent: true,
      opacity: 0.6,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.145;
    ground.receiveShadow = true;
    scene.add(ground);

    const procedural = buildProceduralWorkstation();
    const subjectHolder = new THREE.Group();
    subjectHolder.add(procedural.root);
    scene.add(subjectHolder);

    // Attempt to load user's custom GLTF if present at /models/gaming-desktop-pc/scene.gltf
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/models/gaming-desktop-pc/scene.gltf', { method: 'HEAD' });
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || ct.includes('text/html') || cancelled) return;

        const loader = new GLTFLoader();
        loader.load(
          '/models/gaming-desktop-pc/scene.gltf',
          (gltf) => {
            if (cancelled) return;
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(_vec3);
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 3.2 / maxDim;
            model.scale.setScalar(scale);

            const scaledBox = new THREE.Box3().setFromObject(model);
            const center = scaledBox.getCenter(new THREE.Vector3());
            model.position.set(-center.x, -scaledBox.min.y - 0.14, -center.z);
            model.traverse((obj) => {
              if ((obj as THREE.Mesh).isMesh) {
                obj.castShadow = !isSoftwareGl;
                obj.receiveShadow = true;
              }
            });
            subjectHolder.remove(procedural.root);
            subjectHolder.add(model);
            setModelSource('gltf');
          },
          undefined,
          () => {
            // Keep procedural workstation cleanly
          },
        );
      } catch {
        // Keep procedural workstation cleanly
      }
    })();

    // Mouse parallax tracking
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerTarget.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerTarget.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    container.addEventListener('pointermove', onPointerMove, { passive: true });

    // Camera reset handler
    let resettingCamera = false;
    resetTriggerRef.current = () => {
      resettingCamera = true;
    };
    const stopReset = () => {
      resettingCamera = false;
    };
    controls.addEventListener('start', stopReset);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Render loop with software-GL afterDraw pacing
    let frameId = 0;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (cancelled) return;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick(now = performance.now()) {
      if (cancelled) return;
      const delta = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Apply wireframe mode toggle cleanly
      subjectHolder.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh && mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            if ('wireframe' in m && m.transparent === false) {
              (m as THREE.MeshStandardMaterial).wireframe = wireframeRef.current;
            }
          });
        }
      });

      if (!reducedMotion) {
        if (autoRotateRef.current) {
          subjectHolder.rotation.y += delta * 0.18;
        }
        // Subtle mouse parallax offset
        pointerSmooth.x = THREE.MathUtils.damp(pointerSmooth.x, pointerTarget.x, 4, delta);
        pointerSmooth.y = THREE.MathUtils.damp(pointerSmooth.y, pointerTarget.y, 4, delta);
        subjectHolder.rotation.x = pointerSmooth.y * 0.04;

        procedural.fans.forEach((fan) => {
          fan.rotation.z += delta * 7.5;
        });

        const t = now * 0.001;
        procedural.floatingAccents.forEach((obj, i) => {
          obj.position.y += Math.sin(t * 1.4 + i * 1.7) * 0.0008;
          obj.rotation.y += delta * 0.45;
        });
      }

      if (resettingCamera) {
        camera.position.lerp(defaultCamPos, 1 - Math.exp(-6 * delta));
        controls.target.lerp(_vec3.set(0.25, 0.55, 0), 1 - Math.exp(-6 * delta));
        if (camera.position.distanceTo(defaultCamPos) < 0.02) {
          resettingCamera = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick(performance.now());

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', onPointerMove);
      controls.removeEventListener('start', stopReset);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      procedural.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      renderer.dispose();
    };
  }, [inView]);

  return (
    <section
      ref={sectionRef}
      id="studio-3d"
      className="bg-[#111111] text-[#EAE9E3] py-20 md:py-28 border-t border-white/10"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10">
          <div>
            <p className="text-xs font-mono-tech text-[#5778FF]">
              02. Interactive 3D Environment
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight headline-balance">
              Spatial hardware &amp; real-time WebGL.
            </h2>
          </div>

          <p className="text-sm text-[#9C9C95] max-w-md leading-relaxed">
            Drag to orbit the custom workstation, scroll to zoom, or move your cursor to tilt the studio camera.
            {modelSource === 'gltf' ? ' Rendering local GLTF scene.' : ' Rendering procedural Three.js PBR studio rig.'}
          </p>
        </div>

        {/* Dedicated 3D Viewport Container */}
        <div className="relative h-[460px] sm:h-[540px] lg:h-[620px] w-full overflow-hidden bg-[#15161A] border border-white/10">
          {webglError ? (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
              <img
                src="/src/assets/images/project_3d_portfolio_showcase_1796050952710.jpg"
                alt="Custom developer desktop workstation fallback render"
                referrerPolicy="no-referrer"
                className="max-h-[340px] w-auto object-cover mb-6"
              />
              <p className="font-display text-xl font-bold">
                3D Hardware Acceleration Unavailable
              </p>
              <p className="mt-2 text-sm text-[#9C9C95] max-w-md">
                Your browser or device has WebGL disabled. Showing high-resolution studio preview instead.
              </p>
            </div>
          ) : (
            <div
              ref={mountRef}
              data-cursor="Orbit"
              className="h-full w-full"
              aria-label="Interactive 3D developer desktop workstation"
            />
          )}

          {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
          {!webglError && (
            <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col items-center px-4">
              <button
                type="button"
                onClick={() => setHudCollapsed((c) => !c)}
                className="pointer-events-auto mb-2 inline-flex items-center gap-1.5 bg-[#191A1F] border border-white/15 px-3 py-1 text-[11px] font-medium text-[#EAE9E3] hover:border-[#345CFF] transition-colors"
              >
                {hudCollapsed ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Show Controls</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hide Controls</span>
                  </>
                )}
              </button>

              {!hudCollapsed && (
                <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 bg-[#141519]/95 border border-white/15 px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setAutoRotate((prev) => !prev)}
                    className={`px-3.5 py-2 text-xs font-medium transition-colors min-h-[38px] whitespace-nowrap ${
                      autoRotate
                        ? 'bg-[#345CFF] text-white'
                        : 'bg-white/5 text-[#EAE9E3] hover:bg-white/10'
                    }`}
                  >
                    {autoRotate ? 'Auto-Rotate: On' : 'Auto-Rotate: Off'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setWireframeMode((prev) => !prev)}
                    className={`px-3.5 py-2 text-xs font-medium transition-colors min-h-[38px] whitespace-nowrap ${
                      wireframeMode
                        ? 'bg-[#345CFF] text-white'
                        : 'bg-white/5 text-[#EAE9E3] hover:bg-white/10'
                    }`}
                  >
                    {wireframeMode ? 'Shading: Wireframe' : 'Shading: Studio PBR'}
                  </button>

                  <button
                    type="button"
                    onClick={() => resetTriggerRef.current?.()}
                    className="inline-flex items-center gap-1.5 bg-white/5 hover:bg-white/10 px-3.5 py-2 text-xs font-medium text-[#EAE9E3] transition-colors min-h-[38px] whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Camera</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
