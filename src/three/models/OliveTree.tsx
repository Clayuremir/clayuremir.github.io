"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { createCeramicMaterial, useDisposable } from "../materials/materials";
import { seeded } from "../materials/textures";
import { smoothProfile } from "../utils/profiles";

type GroupProps = ThreeElements["group"];

const LEAVES_PER_CLUSTER = 24;

/**
 * Potted olive tree, ~170 cm. A crooked trunk splits into branches; leaves are
 * a single InstancedMesh (one draw call) scattered in clusters along each branch.
 */
export function OliveTree(props: GroupProps) {
  const leavesRef = useRef<THREE.InstancedMesh>(null);
  const planter = useDisposable(() => createCeramicMaterial("#c8b7a0", 0.85), []);
  const soil = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#3b3129", roughness: 1 }), []);
  const bark = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#6d5d4b", roughness: 0.95 }), []);
  const leafMaterial = useDisposable(
    () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.72, side: THREE.DoubleSide }),
    [],
  );

  const { planterGeometry, branches, leafGeometry, leafCount, matrices, colors } = useMemo(() => {
    const rand = seeded(7);
    const planterGeometry = new THREE.LatheGeometry(
      smoothProfile([
        [0.001, 0],
        [0.15, 0],
        [0.2, 0.08],
        [0.23, 0.26],
        [0.21, 0.44],
        [0.2, 0.48],
        [0.18, 0.48],
        [0.18, 0.44],
      ]),
      56,
    );

    const trunkTop = new THREE.Vector3(0.03, 1.05, -0.02);
    const trunk = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.42, 0),
      new THREE.Vector3(0.04, 0.62, 0.02),
      new THREE.Vector3(-0.02, 0.85, -0.01),
      trunkTop,
    ]);

    const branchCurves: THREE.CatmullRomCurve3[] = [];
    const branchCount = 6;
    for (let i = 0; i < branchCount; i++) {
      const angle = (i / branchCount) * Math.PI * 2 + rand() * 0.6;
      const reach = 0.25 + rand() * 0.22;
      const rise = 0.35 + rand() * 0.35;
      const start = trunk.getPoint(0.72 + rand() * 0.28);
      branchCurves.push(
        new THREE.CatmullRomCurve3([
          start,
          start.clone().add(new THREE.Vector3(Math.cos(angle) * reach * 0.45, rise * 0.45, Math.sin(angle) * reach * 0.45)),
          start.clone().add(new THREE.Vector3(Math.cos(angle) * reach, rise, Math.sin(angle) * reach)),
        ]),
      );
    }

    const branches = [
      new THREE.TubeGeometry(trunk, 24, 0.028, 8, false),
      ...branchCurves.map((curve) => new THREE.TubeGeometry(curve, 16, 0.012, 6, false)),
    ];

    // Narrow lanceolate leaf, ~7 cm.
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.018, 0.04, 0, 0.085);
    leafShape.quadraticCurveTo(-0.018, 0.04, 0, 0);
    const leafGeometry = new THREE.ShapeGeometry(leafShape, 4);

    const matrices: THREE.Matrix4[] = [];
    const colors: THREE.Color[] = [];
    const palette = ["#7c875c", "#6c774f", "#8d9672", "#5f6a46", "#a3ab8d"];
    const dummy = new THREE.Object3D();

    for (const curve of branchCurves) {
      for (let c = 0; c < 9; c++) {
        const t = 0.25 + (c / 8) * 0.75;
        const centre = curve.getPoint(t);
        const spread = 0.07 + t * 0.07;
        for (let l = 0; l < LEAVES_PER_CLUSTER; l++) {
          dummy.position.set(
            centre.x + (rand() - 0.5) * spread * 2,
            centre.y + (rand() - 0.5) * spread * 1.6,
            centre.z + (rand() - 0.5) * spread * 2,
          );
          dummy.rotation.set(rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI * 2);
          const s = 0.8 + rand() * 0.5;
          dummy.scale.set(s, s, s);
          dummy.updateMatrix();
          matrices.push(dummy.matrix.clone());
          colors.push(new THREE.Color(palette[Math.floor(rand() * palette.length)]));
        }
      }
    }

    return { planterGeometry, branches, leafGeometry, leafCount: matrices.length, matrices, colors };
  }, []);

  useLayoutEffect(() => {
    const mesh = leavesRef.current;
    if (!mesh) return;
    matrices.forEach((m, i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, colors[i]);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [matrices, colors]);

  useEffect(
    () => () => {
      planterGeometry.dispose();
      leafGeometry.dispose();
      branches.forEach((b) => b.dispose());
    },
    [planterGeometry, leafGeometry, branches],
  );

  return (
    <group {...props}>
      <mesh geometry={planterGeometry} material={planter} castShadow receiveShadow />
      <mesh position={[0, 0.43, 0]} rotation={[-Math.PI / 2, 0, 0]} material={soil} receiveShadow>
        <circleGeometry args={[0.18, 32]} />
      </mesh>
      {branches.map((geometry, i) => (
        <mesh key={i} geometry={geometry} material={bark} castShadow />
      ))}
      <instancedMesh ref={leavesRef} args={[leafGeometry, leafMaterial, leafCount]} castShadow receiveShadow />
    </group>
  );
}
