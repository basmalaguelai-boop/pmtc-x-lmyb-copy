// Lab3DViewer — interactive 3D science models (molecules, atoms, circuits, cells, DNA).
// Built with three.js. Students can rotate (drag), zoom (wheel), and disassemble molecules.
// Theme: dark space-like background with glassmorphism UI.

import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import { ArrowLeft, ZoomIn, ZoomOut, RefreshCw, Split, Atom as AtomIcon } from "lucide-react";
import { getModelForChapter, ATOM_INFO } from "@/lib/lab3dModels";

// ── Build: Molecule ────────────────────────────────────────────────────────────
function buildMolecule(group, modelData) {
  const objects = [];

  // Bonds first (behind atoms)
  modelData.bonds.forEach(([i, j]) => {
    const a1 = modelData.atoms[i];
    const a2 = modelData.atoms[j];
    const p1 = new THREE.Vector3(...a1.pos);
    const p2 = new THREE.Vector3(...a2.pos);
    const dist = p1.distanceTo(p2);
    const mid = p1.clone().add(p2).multiplyScalar(0.5);

    const geo = new THREE.CylinderGeometry(0.07, 0.07, dist, 16);
    const mat = new THREE.MeshPhongMaterial({ color: 0x999999, transparent: true, opacity: 0.8 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(mid);
    mesh.lookAt(p2);
    mesh.rotateX(Math.PI / 2);
    group.add(mesh);
    objects.push({ type: "bond", mesh });
  });

  // Atoms
  modelData.atoms.forEach((atom) => {
    const info = ATOM_INFO[atom.el];
    const geo = new THREE.SphereGeometry(info.radius, 32, 32);
    const mat = new THREE.MeshPhongMaterial({ color: info.color, shininess: 80 });
    const mesh = new THREE.Mesh(geo, mat);
    const assembledPos = new THREE.Vector3(...atom.pos);
    mesh.position.copy(assembledPos);

    // Disassembled: push atom outward from center
    const dir = assembledPos.clone();
    if (dir.length() < 0.01) dir.set(0, 1, 0);
    dir.normalize();
    const disassembledPos = assembledPos.clone().add(dir.multiplyScalar(2.5));

    group.add(mesh);
    objects.push({ type: "atom", mesh, assembledPos: assembledPos.clone(), disassembledPos });
  });

  return objects;
}

// ── Build: Atom (Bohr model) ──────────────────────────────────────────────────
function buildAtomModel(group) {
  const objects = [];

  // Nucleus — cluster of protons & neutrons
  const nucleons = [
    { pos: [0, 0, 0], color: 0xFF6644 },
    { pos: [0.13, 0.08, 0], color: 0x3366FF },
    { pos: [-0.13, 0.08, 0], color: 0xFF6644 },
    { pos: [0, -0.13, 0.08], color: 0x3366FF },
    { pos: [0.08, 0, -0.13], color: 0xFF6644 },
    { pos: [-0.08, -0.05, 0.1], color: 0x3366FF },
  ];
  nucleons.forEach((n) => {
    const geo = new THREE.SphereGeometry(0.11, 16, 16);
    const mat = new THREE.MeshPhongMaterial({ color: n.color, shininess: 60 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...n.pos);
    group.add(mesh);
  });

  // Orbit rings + electrons
  const orbitConfigs = [
    { radius: 1.2, angle: 0, color: 0x4488FF },
    { radius: 1.8, angle: 60, color: 0x44DDAA },
    { radius: 2.4, angle: 120, color: 0xFF8844 },
  ];

  orbitConfigs.forEach((cfg, i) => {
    // Orbit ring
    const ringGeo = new THREE.TorusGeometry(cfg.radius, 0.018, 8, 64);
    const ringMat = new THREE.MeshPhongMaterial({ color: cfg.color, transparent: true, opacity: 0.3 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.rotation.y = (cfg.angle * Math.PI) / 180;
    group.add(ring);

    // Electron sub-group (rotates around the orbit)
    const eGroup = new THREE.Group();
    eGroup.rotation.x = Math.PI / 2;
    eGroup.rotation.y = (cfg.angle * Math.PI) / 180;

    const eGeo = new THREE.SphereGeometry(0.1, 16, 16);
    const eMat = new THREE.MeshPhongMaterial({ color: 0xFFDD22, emissive: 0xFFAA00, emissiveIntensity: 0.4, shininess: 80 });
    const electron = new THREE.Mesh(eGeo, eMat);
    electron.position.set(cfg.radius, 0, 0);
    eGroup.add(electron);
    group.add(eGroup);

    objects.push({ type: "electron", mesh: electron, eGroup, speed: 0.012 + i * 0.004, orbitRadius: cfg.radius });
  });

  return objects;
}

// ── Build: Electric circuit ──────────────────────────────────────────────────
function buildCircuit(group) {
  const objects = [];

  // Battery (left side)
  const batGeo = new THREE.BoxGeometry(0.35, 0.9, 0.35);
  const batMat = new THREE.MeshPhongMaterial({ color: 0xFFAA22, shininess: 60 });
  const battery = new THREE.Mesh(batGeo, batMat);
  battery.position.set(-1.5, 0, 0);
  group.add(battery);

  // Battery terminals
  const termGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.2, 8);
  const termMat = new THREE.MeshPhongMaterial({ color: 0xDDDDDD });
  const termTop = new THREE.Mesh(termGeo, termMat);
  termTop.position.set(-1.5, 0.55, 0);
  group.add(termTop);
  const termBot = new THREE.Mesh(termGeo, termMat);
  termBot.position.set(-1.5, -0.55, 0);
  group.add(termBot);

  // Wires (rectangle)
  const wireMat = new THREE.MeshPhongMaterial({ color: 0xCCCCCC, shininess: 40 });
  const wires = [
    { pos: [0, 1.1, 0], len: 2.7, rotX: 0, rotZ: 0 },           // top
    { pos: [0, -1.1, 0], len: 2.7, rotX: 0, rotZ: 0 },          // bottom
    { pos: [1.35, 0, 0], len: 2.2, rotX: 0, rotZ: Math.PI / 2 }, // right
  ];
  wires.forEach((w) => {
    const geo = new THREE.CylinderGeometry(0.05, 0.05, w.len, 16);
    const mesh = new THREE.Mesh(geo, wireMat);
    mesh.position.set(...w.pos);
    mesh.rotation.x = w.rotX;
    mesh.rotation.z = w.rotZ;
    group.add(mesh);
  });

  // Bulb (right side)
  const bulbGeo = new THREE.SphereGeometry(0.28, 32, 32);
  const bulbMat = new THREE.MeshPhongMaterial({ color: 0xFFEE44, emissive: 0xFFCC00, emissiveIntensity: 0.6, shininess: 100 });
  const bulb = new THREE.Mesh(bulbGeo, bulbMat);
  bulb.position.set(1.35, 0, 0);
  group.add(bulb);

  // Flowing electrons
  const pathSegs = [
    { from: [-1.5, 1.1, 0], to: [1.35, 1.1, 0] },
    { from: [1.35, 1.1, 0], to: [1.35, -1.1, 0] },
    { from: [1.35, -1.1, 0], to: [-1.5, -1.1, 0] },
    { from: [-1.5, -1.1, 0], to: [-1.5, 1.1, 0] },
  ];
  const segLens = pathSegs.map(s => Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1]));
  const totalLen = segLens.reduce((a, b) => a + b, 0);

  function getPathPos(t) {
    let dist = t * totalLen;
    for (let i = 0; i < pathSegs.length; i++) {
      if (dist <= segLens[i]) {
        const f = dist / segLens[i];
        return [
          pathSegs[i].from[0] + (pathSegs[i].to[0] - pathSegs[i].from[0]) * f,
          pathSegs[i].from[1] + (pathSegs[i].to[1] - pathSegs[i].from[1]) * f,
          0,
        ];
      }
      dist -= segLens[i];
    }
    return [0, 0, 0];
  }

  for (let i = 0; i < 8; i++) {
    const eGeo = new THREE.SphereGeometry(0.07, 12, 12);
    const eMat = new THREE.MeshPhongMaterial({ color: 0x44AAFF, emissive: 0x2266FF, emissiveIntensity: 0.6 });
    const mesh = new THREE.Mesh(eGeo, eMat);
    group.add(mesh);
    objects.push({ type: "flow", mesh, progress: i / 8, getPathPos });
  }

  return objects;
}

// ── Build: Cell ──────────────────────────────────────────────────────────────
function buildCell(group) {
  const objects = [];

  // Membrane (transparent sphere)
  const memGeo = new THREE.SphereGeometry(2, 32, 32);
  const memMat = new THREE.MeshPhongMaterial({ color: 0x88CCAA, transparent: true, opacity: 0.12, side: THREE.DoubleSide, shininess: 20 });
  const membrane = new THREE.Mesh(memGeo, memMat);
  group.add(membrane);

  // Nucleus
  const nucGeo = new THREE.SphereGeometry(0.55, 32, 32);
  const nucMat = new THREE.MeshPhongMaterial({ color: 0x9944FF, transparent: true, opacity: 0.85, shininess: 50 });
  const nucleus = new THREE.Mesh(nucGeo, nucMat);
  nucleus.position.set(-0.4, 0.2, 0);
  group.add(nucleus);
  objects.push({
    type: "atom",
    mesh: nucleus,
    assembledPos: nucleus.position.clone(),
    disassembledPos: nucleus.position.clone().add(new THREE.Vector3(-2.5, 1.5, 0)),
  });

  // Nucleolus inside nucleus
  const nuc2Geo = new THREE.SphereGeometry(0.18, 16, 16);
  const nuc2Mat = new THREE.MeshPhongMaterial({ color: 0x7733CC });
  const nucleolus = new THREE.Mesh(nuc2Geo, nuc2Mat);
  nucleolus.position.set(-0.35, 0.15, 0);
  group.add(nucleolus);

  // Mitochondria (ellipsoids)
  const mitoPositions = [
    { pos: [0.9, 0.6, 0.3], rot: 0.3, scale: [1, 1.6, 0.6] },
    { pos: [0.7, -0.7, -0.2], rot: -0.4, scale: [1, 1.5, 0.6] },
    { pos: [1.1, -0.2, 0.5], rot: 0.8, scale: [1, 1.4, 0.6] },
  ];
  mitoPositions.forEach((m) => {
    const geo = new THREE.SphereGeometry(0.22, 16, 16);
    const mat = new THREE.MeshPhongMaterial({ color: 0xFF6644, transparent: true, opacity: 0.75, shininess: 40 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...m.pos);
    mesh.rotation.z = m.rot;
    mesh.scale.set(...m.scale);
    group.add(mesh);
    objects.push({
      type: "atom",
      mesh,
      assembledPos: mesh.position.clone(),
      disassembledPos: mesh.position.clone().add(new THREE.Vector3(2.5, m.pos[1] > 0 ? 1.5 : -1.5, 0)),
    });
  });

  // Reticulum (small blue spheres)
  for (let i = 0; i < 6; i++) {
    const geo = new THREE.SphereGeometry(0.1, 12, 12);
    const mat = new THREE.MeshPhongMaterial({ color: 0x44BBFF, transparent: true, opacity: 0.7 });
    const mesh = new THREE.Mesh(geo, mat);
    const angle = (i / 6) * Math.PI * 2;
    const r = 1.3;
    mesh.position.set(Math.cos(angle) * r, Math.sin(angle) * r * 0.5, Math.sin(angle * 2) * 0.3);
    group.add(mesh);
    objects.push({
      type: "atom",
      mesh,
      assembledPos: mesh.position.clone(),
      disassembledPos: mesh.position.clone().multiplyScalar(2.2),
    });
  }

  return objects;
}

// ── Build: DNA double helix ──────────────────────────────────────────────────
function buildDNA(group) {
  const objects = [];
  const helixRadius = 0.8;
  const helixHeight = 4.5;
  const turns = 2.5;
  const steps = 44;
  const baseColors = [0xFF4488, 0x4488FF, 0x44DD44, 0xFFDD22];

  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const angle = t * turns * Math.PI * 2;
    const y = (t - 0.5) * helixHeight;

    // Strand 1
    const s1Geo = new THREE.SphereGeometry(0.11, 16, 16);
    const s1Mat = new THREE.MeshPhongMaterial({ color: baseColors[i % 4], shininess: 60 });
    const s1 = new THREE.Mesh(s1Geo, s1Mat);
    s1.position.set(Math.cos(angle) * helixRadius, y, Math.sin(angle) * helixRadius);
    group.add(s1);

    // Strand 2
    const s2Geo = new THREE.SphereGeometry(0.11, 16, 16);
    const s2Mat = new THREE.MeshPhongMaterial({ color: baseColors[(i + 2) % 4], shininess: 60 });
    const s2 = new THREE.Mesh(s2Geo, s2Mat);
    s2.position.set(Math.cos(angle + Math.PI) * helixRadius, y, Math.sin(angle + Math.PI) * helixRadius);
    group.add(s2);

    // Base pair bar
    if (i % 2 === 0) {
      const barGeo = new THREE.CylinderGeometry(0.03, 0.03, helixRadius * 2, 8);
      const barMat = new THREE.MeshPhongMaterial({ color: 0xAAAAAA, transparent: true, opacity: 0.5 });
      const bar = new THREE.Mesh(barGeo, barMat);
      bar.position.set(0, y, 0);
      bar.rotation.z = Math.PI / 2;
      bar.rotation.y = -angle;
      group.add(bar);
    }
  }

  return objects; // DNA doesn't disassemble
}

// ── Build: Gravity simulation (bicycle on a hill) ──────────────────────────
function buildGravity(group) {
  const objects = [];

  // Ground plane
  const groundGeo = new THREE.PlaneGeometry(12, 6);
  const groundMat = new THREE.MeshPhongMaterial({ color: 0x1A3A1A, transparent: true, opacity: 0.4 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -2;
  group.add(ground);

  // Hill group (rotated by angle)
  const hillGroup = new THREE.Group();
  group.add(hillGroup);

  // Hill surface
  const hillGeo = new THREE.BoxGeometry(6, 0.15, 2);
  const hillMat = new THREE.MeshPhongMaterial({ color: 0x6B9B5A, shininess: 20 });
  const hill = new THREE.Mesh(hillGeo, hillMat);
  hillGroup.add(hill);

  // Bicycle group (in hill's local space)
  const bicycle = new THREE.Group();

  // Wheels
  const wheelGeo = new THREE.TorusGeometry(0.22, 0.04, 8, 24);
  const wheelMat = new THREE.MeshPhongMaterial({ color: 0x222222, shininess: 30 });
  const wheel1 = new THREE.Mesh(wheelGeo, wheelMat);
  wheel1.position.set(-0.4, 0.22, 0);
  wheel1.rotation.y = Math.PI / 2;
  bicycle.add(wheel1);
  const wheel2 = new THREE.Mesh(wheelGeo, wheelMat);
  wheel2.position.set(0.4, 0.22, 0);
  wheel2.rotation.y = Math.PI / 2;
  bicycle.add(wheel2);

  // Frame
  const frameMat = new THREE.MeshPhongMaterial({ color: 0xFF6644, shininess: 50 });
  const bar1Geo = new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8);
  const bar1 = new THREE.Mesh(bar1Geo, frameMat);
  bar1.position.set(0, 0.45, 0);
  bar1.rotation.z = Math.PI / 2;
  bicycle.add(bar1);
  const bar2Geo = new THREE.CylinderGeometry(0.025, 0.025, 0.35, 8);
  const bar2 = new THREE.Mesh(bar2Geo, frameMat);
  bar2.position.set(-0.2, 0.5, 0);
  bar2.rotation.z = Math.PI / 3;
  bicycle.add(bar2);
  const bar3 = new THREE.Mesh(bar2Geo, frameMat);
  bar3.position.set(0.2, 0.5, 0);
  bar3.rotation.z = -Math.PI / 3;
  bicycle.add(bar3);

  // Seat
  const seatGeo = new THREE.BoxGeometry(0.18, 0.05, 0.1);
  const seatMat = new THREE.MeshPhongMaterial({ color: 0x664422 });
  const seat = new THREE.Mesh(seatGeo, seatMat);
  seat.position.set(0, 0.65, 0);
  bicycle.add(seat);

  // Handlebar
  const hbGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.2, 8);
  const hb = new THREE.Mesh(hbGeo, frameMat);
  hb.position.set(0.35, 0.55, 0);
  hb.rotation.x = Math.PI / 2;
  bicycle.add(hb);

  bicycle.position.set(-2.5, 0.08, 0);
  hillGroup.add(bicycle);

  // Gravity arrow (world space, follows bicycle)
  const gravityArrow = new THREE.ArrowHelper(
    new THREE.Vector3(0, -1, 0),
    new THREE.Vector3(0, 0, 0),
    1.2,
    0xFF4444,
    0.25,
    0.15
  );
  group.add(gravityArrow);

  objects.push({ type: "gravity", hillGroup, bicycle, wheel1, wheel2, gravityArrow });

  return objects;
}

// ── Component ────────────────────────────────────────────────────────────────
export default function Lab3DViewer({ chapter, subject, subSubject, onBack }) {
  const mountRef = useRef(null);
  const cameraRef = useRef(null);
  const groupRef = useRef(null);
  const objectsRef = useRef([]);
  const disassemblyProgress = useRef(0);
  const disassemblyTarget = useRef(0);
  const autoRotateRef = useRef(true);

  const [disassembled, setDisassembled] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [angle, setAngle] = useState(20);
  const model = getModelForChapter(chapter, subject, subSubject);

  const angleRef = useRef(20);
  const positionRef = useRef(-2.5);
  const velocityRef = useRef(0);

  useEffect(() => { autoRotateRef.current = autoRotate; }, [autoRotate]);
  useEffect(() => { disassemblyTarget.current = disassembled ? 1 : 0; }, [disassembled]);
  useEffect(() => { angleRef.current = angle; }, [angle]);
  useEffect(() => { if (model.type === "gravity") setAutoRotate(false); }, [model.type]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth;
    const height = mount.clientHeight || 500;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0e27);

    // Camera
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.set(0, 0, 6);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const dir1 = new THREE.DirectionalLight(0xffffff, 0.9);
    dir1.position.set(5, 5, 5);
    scene.add(dir1);
    const dir2 = new THREE.DirectionalLight(0x6688ff, 0.4);
    dir2.position.set(-5, -3, -5);
    scene.add(dir2);

    // Group
    const group = new THREE.Group();
    scene.add(group);
    groupRef.current = group;

    // Build model
    let objects = [];
    switch (model.type) {
      case "molecule": objects = buildMolecule(group, model.data); break;
      case "atom":     objects = buildAtomModel(group); break;
      case "circuit":  objects = buildCircuit(group); break;
      case "cell":     objects = buildCell(group); break;
      case "dna":      objects = buildDNA(group); break;
      case "gravity":  objects = buildGravity(group); break;
    }
    objectsRef.current = objects;

    // Center the model
    const box = new THREE.Box3().setFromObject(group);
    const center = box.getCenter(new THREE.Vector3());
    group.position.sub(center);

    // Custom orbit controls
    let isDragging = false;
    let prev = { x: 0, y: 0 };

    function onPointerDown(e) {
      isDragging = true;
      prev = { x: e.clientX, y: e.clientY };
      autoRotateRef.current = false;
      setAutoRotate(false);
    }
    function onPointerMove(e) {
      if (!isDragging) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      group.rotation.y += dx * 0.008;
      group.rotation.x += dy * 0.008;
      prev = { x: e.clientX, y: e.clientY };
    }
    function onPointerUp() { isDragging = false; }
    function onWheel(e) {
      e.preventDefault();
      camera.position.z = Math.max(3, Math.min(14, camera.position.z + e.deltaY * 0.005));
    }

    const canvas = renderer.domElement;
    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    // Animation loop
    let frameId;
    function animate() {
      frameId = requestAnimationFrame(animate);
      if (autoRotateRef.current) group.rotation.y += 0.004;

      // Smooth disassembly lerp
      disassemblyProgress.current += (disassemblyTarget.current - disassemblyProgress.current) * 0.08;

      objectsRef.current.forEach((obj) => {
        if (obj.type === "atom") {
          obj.mesh.position.lerpVectors(obj.assembledPos, obj.disassembledPos, disassemblyProgress.current);
        } else if (obj.type === "bond") {
          obj.mesh.material.opacity = 0.8 * (1 - disassemblyProgress.current);
        } else if (obj.type === "electron") {
          obj.eGroup.rotation.z += obj.speed;
          const r = obj.orbitRadius + disassemblyProgress.current * 3;
          obj.mesh.position.x = r;
        } else if (obj.type === "flow") {
          obj.progress = (obj.progress + 0.004) % 1;
          const pos = obj.getPathPos(obj.progress);
          obj.mesh.position.set(pos[0], pos[1], pos[2]);
        } else if (obj.type === "gravity") {
          const theta = angleRef.current * Math.PI / 180;
          obj.hillGroup.rotation.z = -theta;
          // Physics: a = g * sin(θ)
          const g = 4;
          const a = g * Math.sin(theta);
          velocityRef.current += a * 0.016;
          positionRef.current += velocityRef.current * 0.016;
          // Reset at the end
          if (positionRef.current > 2.5) {
            positionRef.current = -2.5;
            velocityRef.current = 0;
          }
          obj.bicycle.position.x = positionRef.current;
          // Rotate wheels
          obj.wheel1.rotation.x += velocityRef.current * 0.3;
          obj.wheel2.rotation.x += velocityRef.current * 0.3;
          // Update gravity arrow position (follow bicycle in world space)
          const bikeWorldPos = new THREE.Vector3();
          obj.bicycle.getWorldPosition(bikeWorldPos);
          obj.gravityArrow.position.copy(bikeWorldPos);
          obj.gravityArrow.position.y += 0.8;
        }
      });

      renderer.render(scene, camera);
    }
    animate();

    // Resize
    function onResize() {
      const w = mount.clientWidth;
      const h = mount.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    // Cleanup
    return () => {
      cancelAnimationFrame(frameId);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
      ro.disconnect();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, [model]);

  function zoomIn() {
    if (cameraRef.current) cameraRef.current.position.z = Math.max(3, cameraRef.current.position.z - 0.8);
  }
  function zoomOut() {
    if (cameraRef.current) cameraRef.current.position.z = Math.min(14, cameraRef.current.position.z + 0.8);
  }
  function resetView() {
    if (groupRef.current) groupRef.current.rotation.set(0, 0, 0);
    if (model.type === "gravity") {
      positionRef.current = -2.5;
      velocityRef.current = 0;
      setAutoRotate(false);
    } else {
      setAutoRotate(true);
    }
    if (cameraRef.current) cameraRef.current.position.set(0, 0, 6);
  }

  // Legend for molecules
  const atomLegend = model.type === "molecule" && model.data?.atoms
    ? [...new Set(model.data.atoms.map((a) => a.el))].map((el) => {
        const info = ATOM_INFO[el];
        return { color: `#${info.color.toString(16).padStart(6, "0")}`, label: `${info.symbol} — ${info.name}` };
      })
    : model.legend || [];

  return (
    <div className="relative w-full h-full overflow-hidden" style={{ background: "#0a0e27" }}>
      {/* Header */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center gap-2 pointer-events-none">
        <button onClick={onBack} className="pointer-events-auto flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold bg-white/10 backdrop-blur border border-white/20 text-white transition hover:scale-105 shadow-lg">
          <ArrowLeft className="w-4 h-4" /> Retour
        </button>
        <div className="pointer-events-auto flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 backdrop-blur border border-white/20 shadow-lg">
          <span className="text-xl">🔬</span>
          <div>
            <h2 className="font-heading font-bold text-sm text-white leading-tight">Labo 3D</h2>
            <p className="text-[10px] text-white/60 leading-tight">{model.label}</p>
          </div>
        </div>
      </div>

      {/* 3D Canvas */}
      <div ref={mountRef} className="w-full h-full" style={{ minHeight: 400, cursor: "grab", touchAction: "none" }} />

      {/* Angle slider (gravity model only) */}
      {model.type === "gravity" && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 bg-white/10 backdrop-blur border border-white/20 rounded-xl px-4 py-2.5 shadow-lg">
          <span className="text-xs font-bold text-white whitespace-nowrap">📐 Pente</span>
          <input
            type="range"
            min="0"
            max="45"
            value={angle}
            onChange={(e) => setAngle(Number(e.target.value))}
            className="w-32 accent-emerald-400"
          />
          <span className="text-xs font-bold text-emerald-400 w-10 tabular-nums">{angle}°</span>
          <button
            onClick={() => { positionRef.current = -2.5; velocityRef.current = 0; }}
            className="px-2 py-1 rounded-lg bg-white/10 text-white text-xs font-bold border border-white/20 hover:bg-white/20 transition"
          >
            ↻
          </button>
        </div>
      )}

      {/* Controls bar */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 flex-wrap justify-center px-2">
        {model.canDisassemble && (
          <button
            onClick={() => setDisassembled((d) => !d)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold backdrop-blur border transition hover:scale-105 shadow-lg ${disassembled ? "bg-amber-500 text-white border-amber-400" : "bg-white/10 text-white border-white/20"}`}
          >
            <Split className="w-4 h-4" /> {disassembled ? "Réassembler" : "Démonter"}
          </button>
        )}
        <button
          onClick={() => setAutoRotate((r) => !r)}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold backdrop-blur border transition hover:scale-105 shadow-lg ${autoRotate ? "bg-emerald-500 text-white border-emerald-400" : "bg-white/10 text-white border-white/20"}`}
        >
          <RefreshCw className="w-4 h-4" /> Rotation
        </button>
        <button onClick={zoomIn} className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur border border-white/20 text-white flex items-center justify-center transition hover:scale-110 shadow-lg">
          <ZoomIn className="w-4 h-4" />
        </button>
        <button onClick={zoomOut} className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur border border-white/20 text-white flex items-center justify-center transition hover:scale-110 shadow-lg">
          <ZoomOut className="w-4 h-4" />
        </button>
        <button onClick={resetView} className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur border border-white/20 text-white flex items-center justify-center transition hover:scale-110 shadow-lg">
          <AtomIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Info panel */}
      <div className="absolute top-20 right-3 z-20 max-w-[240px] hidden sm:block">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4 shadow-xl"
        >
          <h3 className="font-heading font-bold text-sm text-white mb-1">{model.label}</h3>
          {model.data?.formula && (
            <p className="text-lg font-bold text-emerald-400 mb-2">{model.data.formula}</p>
          )}
          <p className="text-xs text-white/70 font-body leading-relaxed mb-3">{model.description}</p>

          {atomLegend.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold text-white/50 uppercase tracking-wide mb-1">Légende</p>
              {atomLegend.map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full border border-white/30 flex-shrink-0" style={{ background: item.color }} />
                  <span className="text-xs text-white/80">{item.label}</span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 pt-3 border-t border-white/10 space-y-0.5">
            <p className="text-[10px] text-white/50">🖱️ Glisse pour tourner</p>
            <p className="text-[10px] text-white/50">🔍 Molette / boutons pour zoomer</p>
            {model.canDisassemble && <p className="text-[10px] text-white/50">✨ Bouton Démonter pour explorer</p>}
          </div>
        </motion.div>
      </div>
    </div>
  );
}