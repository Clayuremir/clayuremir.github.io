"use client";

import { RoundedBox } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { createFabricMaterial, createLeatherMaterial, createWoodMaterial, useDisposable } from "../materials/materials";
import { useDampedColor } from "../utils/useDampedColor";

type GroupProps = ThreeElements["group"];

interface SofaProps extends GroupProps {
  /** Upholstery colour; changes are eased in the scene. */
  color: string;
  /** Scatter cushion colour. */
  accent?: string;
  width?: number;
  depth?: number;
  seats?: number;
  upholstery?: "linen" | "leather";
  /** Add two scatter cushions. */
  cushions?: boolean;
}

/**
 * Parametric sofa. Defaults are the Sorrento three-seater (230 × 95 × 82 cm);
 * the Hugo leather sofa uses the same build with different proportions.
 * Origin: floor, centre of footprint, facing +Z.
 */
export function Sofa({
  color,
  accent = "#efe6d6",
  width: W = 2.3,
  depth: D = 0.95,
  seats = 3,
  upholstery = "linen",
  cushions = true,
  ...props
}: SofaProps) {
  const leather = upholstery === "leather";
  const LEG = leather ? 0.14 : 0.12;
  const ARM_W = leather ? 0.16 : 0.2;
  const BACK_D = 0.2;

  // Created once; colour is eased in useFrame rather than rebuilt.
  const fabric = useDisposable(() => (leather ? createLeatherMaterial(color) : createFabricMaterial(color, "linen", 16)), [leather]);
  const cushion = useDisposable(() => createFabricMaterial(accent, "linen", 22), [accent]);
  const walnut = useDisposable(() => createWoodMaterial("walnut"), []);
  useDampedColor(fabric, color);

  const innerW = W - ARM_W * 2;
  const seatW = innerW / seats;
  const seatD = D - BACK_D - 0.03;
  const baseTop = LEG + 0.2;

  return (
    <group {...props}>
      {/* Tapered legs */}
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh
            key={`${sx}${sz}`}
            position={[sx * (W / 2 - 0.09), LEG / 2, sz * (D / 2 - 0.09)]}
            material={walnut}
            castShadow
          >
            <cylinderGeometry args={[0.022, 0.015, LEG, 16]} />
          </mesh>
        )),
      )}

      {/* Plinth */}
      <RoundedBox args={[W, 0.2, D]} radius={0.03} smoothness={3} position={[0, LEG + 0.1, 0]} material={fabric} castShadow receiveShadow />

      {/* Arms */}
      {[-1, 1].map((side) => (
        <RoundedBox
          key={side}
          args={[ARM_W, leather ? 0.38 : 0.44, D]}
          radius={leather ? 0.05 : 0.07}
          smoothness={4}
          position={[side * (W / 2 - ARM_W / 2), baseTop + (leather ? 0.19 : 0.22) - 0.06, 0]}
          material={fabric}
          castShadow
          receiveShadow
        />
      ))}

      {/* Back frame */}
      <RoundedBox
        args={[W, 0.5, BACK_D]}
        radius={0.06}
        smoothness={4}
        position={[0, baseTop + 0.25 - 0.04, -D / 2 + BACK_D / 2]}
        material={fabric}
        castShadow
        receiveShadow
      />

      {Array.from({ length: seats }, (_, i) => {
        const x = -innerW / 2 + seatW / 2 + i * seatW;
        return (
          <group key={i}>
            {/* Seat cushion */}
            <RoundedBox
              args={[seatW - 0.012, 0.17, seatD]}
              radius={leather ? 0.05 : 0.065}
              smoothness={5}
              position={[x, baseTop + 0.085, -D / 2 + BACK_D + seatD / 2 + 0.01]}
              material={fabric}
              castShadow
              receiveShadow
            />
            {/* Back cushion, tilted back a few degrees */}
            <RoundedBox
              args={[seatW - 0.016, leather ? 0.4 : 0.46, 0.19]}
              radius={leather ? 0.06 : 0.08}
              smoothness={5}
              position={[x, baseTop + 0.17 + (leather ? 0.17 : 0.2), -D / 2 + BACK_D + 0.06]}
              rotation={[-0.16, 0, 0]}
              material={fabric}
              castShadow
              receiveShadow
            />
          </group>
        );
      })}

      {cushions && (
        <>
          <RoundedBox
            args={[0.44, 0.42, 0.13]}
            radius={0.06}
            smoothness={5}
            position={[-innerW / 2 + 0.3, baseTop + 0.37, -D / 2 + BACK_D + 0.2]}
            rotation={[-0.25, 0.32, 0.08]}
            material={cushion}
            castShadow
          />
          <RoundedBox
            args={[0.42, 0.4, 0.13]}
            radius={0.06}
            smoothness={5}
            position={[innerW / 2 - 0.3, baseTop + 0.36, -D / 2 + BACK_D + 0.2]}
            rotation={[-0.25, -0.3, -0.06]}
            material={cushion}
            castShadow
          />
        </>
      )}
    </group>
  );
}
