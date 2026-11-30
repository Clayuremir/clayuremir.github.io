"use client";

import type { ComponentType } from "react";
import type { ThreeElements } from "@react-three/fiber";
import { Sofa } from "./Sofa";
import { LoungeChair } from "./LoungeChair";
import { CoffeeTable, SideTable } from "./Tables";
import { FloorLamp } from "./FloorLamp";
import { OliveTree } from "./OliveTree";
import { Rug, WallArtPair } from "./Decor";
import { MediaConsole } from "./MediaConsole";
import { DiningChair, WingChair } from "./Seating";
import { Bed, DiningTable, ReadingLamp, VesselTrio, Wardrobe } from "./Collection";
import { Bookcase, Desk, DeskChair } from "./Workspace";
import { CounterStool, KitchenIsland, KitchenRun } from "./Kitchen";

type GroupProps = ThreeElements["group"];

export type ModelProps = GroupProps & {
  /** Primary finish colour. The scene always passes one (the chosen swatch or the product default). */
  color: string;
};

/** Adapt a model without a colour option: drop `color` before it reaches the <group>. */
function fixedFinish(Component: ComponentType<GroupProps>) {
  function Model(props: ModelProps) {
    const groupProps: Partial<ModelProps> = { ...props };
    delete groupProps.color;
    return <Component {...(groupProps as GroupProps)} />;
  }
  Model.displayName = `FixedFinish(${Component.name})`;
  return Model;
}

function HugoSofa(props: ModelProps) {
  return <Sofa width={2.14} depth={0.92} seats={3} upholstery="leather" cushions={false} {...props} />;
}

/**
 * Maps a catalogue `modelId` to the component that draws it. Procedural
 * models today; a GLB-backed component can replace any entry without
 * touching the catalogue or the scene.
 */
export const MODEL_REGISTRY: Record<string, ComponentType<ModelProps>> = {
  "sofa-sorrento": Sofa,
  "sofa-hugo": HugoSofa,
  "chair-nimbus": LoungeChair,
  "chair-ola": WingChair,
  "chair-halo": DiningChair,
  "table-travertine": fixedFinish(CoffeeTable),
  "table-side-oak": fixedFinish(SideTable),
  "table-halo": DiningTable,
  "lamp-column": fixedFinish(FloorLamp),
  "lamp-atelier": ReadingLamp,
  "plant-olive": fixedFinish(OliveTree),
  "rug-dune": fixedFinish(Rug),
  "art-mira": fixedFinish(WallArtPair),
  "decor-vessels": fixedFinish(VesselTrio),
  "console-linea": MediaConsole,
  "bed-haven": Bed,
  "wardrobe-arca": Wardrobe,
  "desk-forma": Desk,
  "chair-arc": DeskChair,
  "bookcase-lattice": Bookcase,
  "kitchen-fenna": KitchenRun,
  "kitchen-isola": KitchenIsland,
  "stool-halo": CounterStool,
};
