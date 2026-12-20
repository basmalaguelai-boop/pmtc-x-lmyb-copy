// L'objet 3D d'une catégorie : forme wireframe + verre, arêtes emissives,
// et une copie interne plus petite en contre-rotation.
// N'utilise que des primitives R3F de base (mesh/points + materials) —
// pas de helpers drei instables (Line/Instances/Edges) qui plantaient applyProps.
import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function wireMat(color, opacity = 0.55) {
  return (
    <meshStandardMaterial
      color={color}
      wireframe
      transparent
      opacity={opacity}
      emissive={color}
      emissiveIntensity={0.4}
      toneMapped={false}
    />
  );
}
function glassMat(color, opacity = 0.13) {
  return (
    <meshStandardMaterial
      color={color}
      transparent
      opacity={opacity}
      roughness={0.15}
      metalness={0.35}
      emissive={color}
      emissiveIntensity={0.15}
    />
  );
}

// Anneau d'électron en orbite (pour l'atome)
function ElectronRing({ radius, rotation, speed, color }) {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * speed;
  });
  return (
    <group rotation={rotation}>
      <mesh>
        <torusGeometry args={[radius, 0.02, 8, 64]} />
        <meshBasicMaterial color={color} transparent opacity={0.45} toneMapped={false} />
      </mesh>
      <group ref={ref}>
        <mesh position={[radius, 0, 0]}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={0.9} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

// Laison entre deux atomes (pour la molécule)
function Bond({ a, b, color }) {
  const { position, quaternion, length } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const len = dir.length();
    const mid = va.clone().add(vb).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { position: mid, quaternion: q, length: len };
  }, [a, b]);
  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[0.04, 0.04, length, 8]} />
      <meshStandardMaterial color={color} wireframe transparent opacity={0.5} emissive={color} emissiveIntensity={0.3} />
    </mesh>
  );
}

export default function ShapeObject({ category, innerRef }) {
  const color = category.color;
  const shape = category.shape;

  // Géométries procédurales (mémoïsées + disposées au démontage)
  const dispGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(3, 3, 30, 30);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      p.setZ(i, Math.sin(x * 1.4) * 0.45 + Math.cos(y * 1.4) * 0.45);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const waveGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(3, 3, 30, 30);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      p.setZ(i, Math.sin(x * 2 + y * 1.5) * 0.4);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const prismGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.7, -0.5);
    s.lineTo(0.9, -0.5);
    s.lineTo(-0.7, 0.9);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false });
    g.center();
    return g;
  }, []);
  useEffect(
    () => () => {
      dispGeo.dispose();
      waveGeo.dispose();
      prismGeo.dispose();
    },
    [dispGeo, waveGeo, prismGeo]
  );

  // Points de la spirale Fibonacci (Suites) + hélice (Trigonométrie)
  const spiralPts = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 46; i++) {
      const t = i * 0.42;
      const r = 0.16 * t;
      const a = i * 2.4;
      arr.push([Math.cos(a) * r, t * 0.13 - 1.25, Math.sin(a) * r]);
    }
    return arr;
  }, []);
  const helixPts = useMemo(() => {
    const arr = [];
    for (let t = 0; t <= 4 * Math.PI; t += 0.18) {
      arr.push([Math.cos(t) * 1.2, (t - 2 * Math.PI) * 0.28, Math.sin(t) * 1.2]);
    }
    return arr;
  }, []);
  // Sphère de particules (Énergie)
  const particleGeo = useMemo(() => {
    const arr = new Float32Array(140 * 3);
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 140; i++) {
      const y = 1 - (i / 139) * 2;
      const rd = Math.sqrt(Math.max(0, 1 - y * y));
      const th = phi * i;
      arr[i * 3] = Math.cos(th) * rd * 1.3;
      arr[i * 3 + 1] = y * 1.3;
      arr[i * 3 + 2] = Math.sin(th) * rd * 1.3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  useEffect(() => () => particleGeo.dispose(), [particleGeo]);

  // Atomes + liaisons (molécule)
  const atoms = useMemo(
    () => [
      { p: [0, 0.7, 0], r: 0.34, c: color },
      { p: [0.7, -0.3, 0.4], r: 0.26, c: "#ffffff" },
      { p: [-0.7, -0.3, 0.4], r: 0.26, c: "#ffffff" },
      { p: [0, -0.3, -0.7], r: 0.26, c: color },
    ],
    [color]
  );
  const bonds = useMemo(
    () => [
      [atoms[0].p, atoms[1].p],
      [atoms[0].p, atoms[2].p],
      [atoms[0].p, atoms[3].p],
      [atoms[1].p, atoms[2].p],
    ],
    [atoms]
  );

  const shapeEl = (() => {
    switch (shape) {
      case "nested-cubes":
        return (
          <group>
            {[1.5, 1.0, 0.55].map((s, i) => (
              <mesh key={i} scale={s}>
                <boxGeometry args={[1, 1, 1]} />
                {wireMat(color, 0.5)}
              </mesh>
            ))}
          </group>
        );
      case "torus-knot":
        return (
          <mesh>
            <torusKnotGeometry args={[1, 0.32, 128, 16, 2, 3]} />
            {wireMat(color, 0.6)}
          </mesh>
        );
      case "undulating-surface":
        return (
          <mesh geometry={dispGeo} rotation={[-Math.PI / 2.4, 0, 0]}>
            {wireMat(color, 0.5)}
          </mesh>
        );
      case "fibonacci-spiral":
        return (
          <group>
            {spiralPts.map((p, i) => (
              <mesh key={i} position={p}>
                <sphereGeometry args={[0.11, 12, 12]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} wireframe toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      case "dodecahedron":
        return (
          <group>
            <mesh>
              <dodecahedronGeometry args={[1.3, 0]} />
              {glassMat(color, 0.12)}
            </mesh>
            <mesh>
              <dodecahedronGeometry args={[1.3, 0]} />
              {wireMat(color, 0.45)}
            </mesh>
          </group>
        );
      case "triangular-prism":
        return (
          <group>
            <mesh geometry={prismGeo}>{glassMat(color, 0.12)}</mesh>
            <mesh geometry={prismGeo}>{wireMat(color, 0.5)}</mesh>
          </group>
        );
      case "unit-circle-helix":
        return (
          <group>
            <mesh>
              <torusGeometry args={[1.2, 0.04, 16, 64]} />
              {wireMat(color, 0.55)}
            </mesh>
            {helixPts.map((p, i) => (
              <mesh key={i} position={p}>
                <sphereGeometry args={[0.05, 8, 8]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      case "icosahedron":
        return (
          <group>
            <mesh>
              <icosahedronGeometry args={[1.3, 0]} />
              {glassMat(color, 0.12)}
            </mesh>
            <mesh>
              <icosahedronGeometry args={[1.3, 0]} />
              {wireMat(color, 0.45)}
            </mesh>
          </group>
        );
      case "gyroscope-rings":
        return (
          <group>
            <mesh>
              <torusGeometry args={[1.2, 0.05, 16, 64]} />
              {wireMat(color, 0.55)}
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.2, 0.05, 16, 64]} />
              {wireMat(color, 0.55)}
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[1.2, 0.05, 16, 64]} />
              {wireMat(color, 0.55)}
            </mesh>
          </group>
        );
      case "particle-sphere":
        return (
          <points geometry={particleGeo}>
            <pointsMaterial color={color} size={0.07} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </points>
        );
      case "plasma-sphere":
        return (
          <group>
            <mesh>
              <sphereGeometry args={[1.05, 24, 24]} />
              {glassMat(color, 0.16)}
            </mesh>
            {[0, 1, 2].map((i) => (
              <mesh key={i} rotation={[Math.random() * Math.PI, Math.random() * Math.PI, 0]}>
                <torusGeometry args={[1.2, 0.03, 8, 32, Math.PI * 1.25]} />
                <meshBasicMaterial color={color} transparent opacity={0.7} toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      case "wave-grid":
        return (
          <mesh geometry={waveGeo} rotation={[-Math.PI / 2.4, 0, 0]}>
            {wireMat(color, 0.5)}
          </mesh>
        );
      case "ball-stick-molecule":
        return (
          <group>
            {atoms.map((a, i) => (
              <mesh key={i} position={a.p}>
                <sphereGeometry args={[a.r, 18, 18]} />
                <meshStandardMaterial color={a.c} emissive={color} emissiveIntensity={0.3} wireframe={i !== 0} transparent opacity={i === 0 ? 1 : 0.7} />
              </mesh>
            ))}
            {bonds.map((b, i) => (
              <Bond key={i} a={b[0]} b={b[1]} color={color} />
            ))}
          </group>
        );
      case "atom-electrons":
        return (
          <group>
            <mesh>
              <sphereGeometry args={[0.42, 24, 24]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} wireframe toneMapped={false} />
            </mesh>
            <ElectronRing radius={1.1} rotation={[0, 0, 0]} speed={1.1} color={color} />
            <ElectronRing radius={1.1} rotation={[Math.PI / 2.2, 0, 0]} speed={0.8} color={color} />
            <ElectronRing radius={1.1} rotation={[0, 0, Math.PI / 2.2]} speed={1.4} color={color} />
          </group>
        );
      default:
        return (
          <mesh>
            <icosahedronGeometry args={[1.3, 0]} />
            {wireMat(color)}
          </mesh>
        );
    }
  })();

  return (
    <group>
      {shapeEl}
      <group ref={innerRef} scale={0.42}>
        {shapeEl}
      </group>
    </group>
  );
}