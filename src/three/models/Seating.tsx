"use client";

import { RoundedBox } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { createFabricMaterial, createWoodFinish, useDisposable } from "../materials/materials";
import { useDampedColor } from "../utils/useDampedColor";
import { Strut } from "../utils/Strut";

type GroupProps = ThreeElements["group"];
type ColorProps = GroupProps & { color: string };

/* ───────────── Ola wingback armchair, 76 × 82 × 96 cm ───────────── */

export function WingChair({ color, ...props }: ColorProps) {
  const fabric = useDisposable(() => createFabricMaterial(color, "linen", 14), []);
  const beech = useDisposable(() => createWoodFinish("#d8b98f"), []);
  useDampedColor(fabric, color);

  const legTop = 0.18;
  return (
    <group {...props}>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <Strut
            key={`${sx}${sz}`}
            from={[sx * 0.31, 0, sz * 0.31]}
            to={[sx * 0.28, legTop, sz * 0.28]}
            radius={0.016}
            radiusEnd={0.024}
            material={beech}
          />
        )),
      )}
      {/* Seat box and loose cushion */}
      <RoundedBox args={[0.72, 0.18, 0.72]} radius={0.04} smoothness={4} position={[0, legTop + 0.09, 0]} material={fabric} castShadow receiveShadow />
      <RoundedBox args={[0.54, 0.12, 0.56]} radius={0.05} smoothness={5} position={[0, legTop + 0.24, 0.05]} material={fabric} castShadow receiveShadow />
      {/* Tall back, tilted */}
      <RoundedBox
        args={[0.72, 0.66, 0.16]}
        radius={0.06}
        smoothness={5}
        position={[0, legTop + 0.5, -0.3]}
        rotation={[-0.12, 0, 0]}
        material={fabric}
        castShadow
        receiveShadow
      />
      {/* Wings and arms */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <RoundedBox
            args={[0.12, 0.4, 0.36]}
            radius={0.05}
            smoothness={5}
            position={[side * 0.33, legTop + 0.6, -0.14]}
            rotation={[0, side * -0.18, 0]}
            material={fabric}
            castShadow
            receiveShadow
          />
          <RoundedBox
            args={[0.11, 0.24, 0.66]}
            radius={0.05}
            smoothness={5}
            position={[side * 0.31, legTop + 0.28, 0.02]}
            material={fabric}
            castShadow
            receiveShadow
          />
        </group>
      ))}
    </group>
  );
}

/* ───────────── Halo dining chair, 50 × 54 × 79 cm ───────────── */

export function DiningChair({ color, ...props }: ColorProps) {
  const pad = useDisposable(() => createFabricMaterial(color, "linen", 18), []);
  const oak = useDisposable(() => createWoodFinish("#d2ad85"), []);
  useDampedColor(pad, color);

  const seatY = 0.44;
  return (
    <group {...props}>
      {/* Front legs */}
      {[-1, 1].map((sx) => (
        <Strut key={`f${sx}`} from={[sx * 0.22, 0, 0.22]} to={[sx * 0.2, seatY, 0.19]} radius={0.016} radiusEnd={0.019} material={oak} />
      ))}
      {/* Rear legs continue up as back posts */}
      {[-1, 1].map((sx) => (
        <Strut key={`b${sx}`} from={[sx * 0.22, 0, -0.24]} to={[sx * 0.2, 0.79, -0.25]} radius={0.016} radiusEnd={0.017} material={oak} />
      ))}
      {/* Seat rail + padded seat */}
      <RoundedBox args={[0.46, 0.05, 0.46]} radius={0.012} smoothness={2} position={[0, seatY, -0.02]} material={oak} castShadow receiveShadow />
      <RoundedBox args={[0.43, 0.05, 0.42]} radius={0.022} smoothness={4} position={[0, seatY + 0.045, -0.015]} material={pad} castShadow receiveShadow />
      {/* Curved backrest (two angled boards read as a curve) */}
      {[-1, 1].map((side) => (
        <RoundedBox
          key={side}
          args={[0.22, 0.11, 0.022]}
          radius={0.008}
          smoothness={2}
          position={[side * 0.1, 0.71, -0.24]}
          rotation={[0.05, side * -0.22, 0]}
          material={oak}
          castShadow
        />
      ))}
    </group>
  );
}
