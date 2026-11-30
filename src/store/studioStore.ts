import { create } from "zustand";
import type {
  CameraPresetId,
  FloorMaterialId,
  LayoutItem,
  LightingPreset,
  RoomConfig,
  RoomType,
  StudioDesign,
  WallFinish,
  WallMode,
  WallSide,
} from "@/types";
import { getFurniture } from "@/lib/data/furniture";
import { DEFAULT_FLOOR, DEFAULT_WALL_FINISH, getFloorMaterial, getWallMaterial } from "@/lib/data/materials";
import { DEFAULT_LIVING_LAYOUT, DEFAULT_ROOM, clampRoom } from "@/lib/studio/room";
import {
  ROTATION_STEP,
  SCALE_LIMITS,
  WALL_HANG_HEIGHT,
  bestAlongOnWall,
  constrainFloor,
  constrainWall,
  findFreeSpot,
  footprint,
  halfExtents,
  placementOf,
} from "@/lib/studio/placement";

/**
 * Camera commands are fire-and-forget requests consumed by the camera
 * director inside the canvas. `id` increases on every request, so asking for
 * the same preset twice still triggers a transition.
 */
export type CameraCommand =
  | { type: "preset"; preset: CameraPresetId; instant?: boolean }
  | { type: "focus"; uid: string }
  | { type: "zoom"; factor: number };

export type StudioPanel = "room" | "walls" | "floor" | "furniture" | "lighting" | "budget";

export interface HistoryEntry {
  /** The design as it was before the change. */
  design: StudioDesign;
  /** What the change was, for "Undo: …" labels. */
  label: string;
}

export type SaveState = "idle" | "saved" | "unavailable";

/** How many steps undo remembers. */
export const HISTORY_LIMIT = 80;
/** Changes with the same key closer together than this merge into one undo step (sliders, typing, key repeats). */
const COALESCE_MS = 900;

const ALL_WALLS: WallSide[] = ["back", "left", "right", "front"];
const defaultWalls = (): Record<WallSide, WallFinish> => ({
  back: { ...DEFAULT_WALL_FINISH },
  front: { ...DEFAULT_WALL_FINISH },
  left: { ...DEFAULT_WALL_FINISH },
  right: { ...DEFAULT_WALL_FINISH },
});

export const DEFAULT_PROJECT_NAME = "Untitled living room";

/** The starting design for a new project. */
export function defaultDesign(): StudioDesign {
  return {
    version: 1,
    projectName: DEFAULT_PROJECT_NAME,
    room: DEFAULT_ROOM,
    layout: DEFAULT_LIVING_LAYOUT,
    walls: defaultWalls(),
    floor: DEFAULT_FLOOR,
    lighting: { preset: "daylight", brightness: 1 },
    budgetTarget: null,
  };
}

interface StudioState extends Omit<StudioDesign, "version"> {
  /** Which wall(s) the Walls panel edits. */
  wallTarget: "all" | WallSide;

  /* history + persistence */
  past: HistoryEntry[];
  future: HistoryEntry[];
  saveState: SaveState;
  savedAt: number | null;
  /** Short status message shown in the top bar ("Undone: Move sofa"). */
  notice: { text: string; id: number } | null;
  notify: (text: string) => void;

  /* view */
  wallMode: WallMode;
  showDimensions: boolean;
  previewing: boolean;
  panel: StudioPanel;
  /** Preset the camera is resting at; null once the user moves it by hand. */
  activePreset: CameraPresetId | null;
  cameraCommand: (CameraCommand & { id: number }) | null;
  hoveredUid: string | null;
  selectedUid: string | null;
  /** True while a piece is being dragged in the viewport. */
  dragging: boolean;
  /** Phones: whether the bottom sheet is expanded. */
  sheetOpen: boolean;

  /* history + design io */
  undo: () => void;
  redo: () => void;
  /**
   * Replace the whole design. "restore" (autosave on load) leaves history
   * empty; "open" and "new" are undoable like any other change.
   */
  loadDesign: (design: StudioDesign, mode: "restore" | "open" | "new") => void;
  /** Start over with the default room — undoable. */
  reset: () => void;
  setSaveState: (state: SaveState, at?: number | null) => void;

  /* view actions */
  setSheetOpen: (open: boolean) => void;
  setWallMode: (mode: WallMode) => void;
  setShowDimensions: (show: boolean) => void;
  setPreviewing: (previewing: boolean) => void;
  setPanel: (panel: StudioPanel) => void;
  goToPreset: (preset: CameraPresetId) => void;
  focusItem: (uid: string) => void;
  zoom: (factor: number) => void;
  markCameraMoved: () => void;
  setHovered: (uid: string | null) => void;
  select: (uid: string | null) => void;
  setDragging: (dragging: boolean) => void;
  setWallTarget: (target: "all" | WallSide) => void;

  /* design actions (all undoable) */
  setProjectName: (name: string) => void;
  setRoom: (patch: Partial<Omit<RoomConfig, "type">>) => void;
  /** Relabel the room (living room, bedroom…); the layout stays as it is. */
  setRoomType: (type: RoomType) => void;
  /** Add a piece at a free spot, optionally in one of its finishes; returns its uid. */
  addItem: (furnitureId: string, options?: { color?: string }) => string | null;
  removeItem: (uid: string) => void;
  duplicateItem: (uid: string) => void;
  /** Place a floor piece at world (x, z); the position is clamped and (optionally) snapped. */
  moveItem: (uid: string, x: number, z: number, snap?: boolean) => void;
  /** Place a wall piece at `along` / `y` on its wall. Pass `coalesceKey` for slider-driven moves. */
  moveWallItem: (uid: string, along: number, y: number, snap?: boolean, coalesceKey?: string) => void;
  setWall: (uid: string, wall: WallSide) => void;
  setRotation: (uid: string, radians: number) => void;
  rotateBy: (uid: string, radians: number) => void;
  setScale: (uid: string, scale: number) => void;
  setColor: (uid: string, color: string) => void;
  /** Keyboard nudge. Floor pieces move on the floor; wall pieces move along (dx) and up/down (−dz). */
  nudge: (uid: string, dx: number, dz: number) => void;
  /** Change the finish of the targeted wall(s). Switching material resets its texture variant. */
  setWallFinish: (patch: Partial<WallFinish>) => void;
  setFloor: (floor: FloorMaterialId) => void;
  setLightingPreset: (preset: LightingPreset) => void;
  setBrightness: (brightness: number) => void;
  setBudgetTarget: (target: number | null) => void;
}

let commandId = 0;
const command = (c: CameraCommand) => ({ ...c, id: ++commandId });
let noticeId = 0;

let uidCounter = 0;
const newUid = (furnitureId: string) => `${furnitureId}-${Date.now().toString(36)}-${(++uidCounter).toString(36)}`;

const normaliseAngle = (a: number) => {
  const full = Math.PI * 2;
  return ((a % full) + full) % full;
};

/** The design part of the state (cheap: it shares references). */
export function designOf(state: Omit<StudioDesign, "version">): StudioDesign {
  return {
    version: 1,
    projectName: state.projectName,
    room: state.room,
    layout: state.layout,
    walls: state.walls,
    floor: state.floor,
    lighting: state.lighting,
    budgetTarget: state.budgetTarget,
  };
}

const sameDesign = (a: StudioDesign, b: StudioDesign) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Studio state. Everything the 3D scene draws comes from here.
 *
 * Every design change goes through `commit`, which records the previous
 * design for undo (labelled, coalescing rapid repeats such as slider drags and
 * key nudges) and skips no-op changes. View state — camera, selection, panels
 * — is never recorded.
 */
export const useStudioStore = create<StudioState>()((set, get) => {
  let lastKey: string | null = null;
  let lastAt = 0;

  const commit = (label: string, key: string | null, recipe: (state: StudioState) => Partial<StudioState> | null) => {
    const state = get();
    const patch = recipe(state);
    if (!patch) return;
    const before = designOf(state);
    const after = designOf({ ...state, ...patch });
    if (sameDesign(before, after)) {
      set(patch);
      return;
    }
    const now = Date.now();
    const merge = key !== null && key === lastKey && now - lastAt < COALESCE_MS;
    lastKey = key;
    lastAt = now;
    set({
      ...patch,
      past: merge ? state.past : [...state.past, { design: before, label }].slice(-HISTORY_LIMIT),
      future: [],
    });
  };

  /** Fields to set when swapping in a whole design; drops a selection that no longer exists. */
  const applyDesign = (design: StudioDesign, state: StudioState): Partial<StudioState> => ({
    projectName: design.projectName,
    room: design.room,
    layout: design.layout,
    walls: design.walls,
    floor: design.floor,
    lighting: design.lighting,
    budgetTarget: design.budgetTarget,
    selectedUid: design.layout.some((item) => item.uid === state.selectedUid) ? state.selectedUid : null,
    hoveredUid: null,
  });

  const nameOf = (uid: string) => {
    const item = get().layout.find((entry) => entry.uid === uid);
    return (item && getFurniture(item.furnitureId)?.name) ?? "piece";
  };

  /** Replace one layout item (undoable). */
  const update = (label: string, key: string | null, uid: string, change: (item: LayoutItem) => LayoutItem) =>
    commit(label, key, (state) => ({ layout: state.layout.map((item) => (item.uid === uid ? change(item) : item)) }));

  /** Re-anchor a floor item to the room centre at a constrained world position. */
  const placeFloor = (item: LayoutItem, x: number, z: number, snap = true, rotationY = item.rotationY ?? 0): LayoutItem => {
    const product = getFurniture(item.furnitureId);
    if (!product) return item;
    const size = footprint(product, item.scale ?? 1);
    const c = constrainFloor(x, z, halfExtents(size.w, size.d, rotationY), get().room, { snap });
    return { ...item, rotationY, x: { from: "center", value: c.x }, z: { from: "center", value: c.z } };
  };

  const moveFloor = (uid: string, x: number, z: number, snap: boolean, key: string | null) =>
    update(`Move ${nameOf(uid)}`, key, uid, (item) => placeFloor(item, x, z, snap));

  const moveWall = (uid: string, along: number, y: number, snap: boolean, key: string | null) =>
    update(`Move ${nameOf(uid)}`, key, uid, (item) => {
      const product = getFurniture(item.furnitureId);
      if (!product || !item.wall) return item;
      const c = constrainWall(along, y, footprint(product, item.scale ?? 1), item.wall, get().room, snap);
      return { ...item, along: c.along, y: c.y };
    });

  return {
    ...designOf(defaultDesign()),
    wallTarget: "all",

    past: [],
    future: [],
    saveState: "idle",
    savedAt: null,
    notice: null,
    notify: (text) => set({ notice: { text, id: ++noticeId } }),

    wallMode: "auto",
    showDimensions: false,
    previewing: false,
    panel: "room",
    activePreset: "3d",
    cameraCommand: null,
    hoveredUid: null,
    selectedUid: null,
    dragging: false,
    sheetOpen: false,

    /* ───────────── history + design io ───────────── */

    undo: () => {
      const state = get();
      const entry = state.past.at(-1);
      if (!entry) return;
      lastKey = null;
      set({
        ...applyDesign(entry.design, state),
        past: state.past.slice(0, -1),
        future: [{ design: designOf(state), label: entry.label }, ...state.future].slice(0, HISTORY_LIMIT),
        notice: { text: `Undone: ${entry.label}`, id: ++noticeId },
      });
    },

    redo: () => {
      const state = get();
      const entry = state.future[0];
      if (!entry) return;
      lastKey = null;
      set({
        ...applyDesign(entry.design, state),
        future: state.future.slice(1),
        past: [...state.past, { design: designOf(state), label: entry.label }].slice(-HISTORY_LIMIT),
        notice: { text: `Redone: ${entry.label}`, id: ++noticeId },
      });
    },

    loadDesign: (design, mode) => {
      if (mode === "restore") {
        lastKey = null;
        set({ ...applyDesign(design, get()), past: [], future: [], selectedUid: null });
        return;
      }
      commit(mode === "new" ? "Start a new design" : `Open ${design.projectName}`, null, (state) => ({
        ...applyDesign(design, state),
        selectedUid: null,
      }));
      set({ activePreset: "3d", cameraCommand: command({ type: "preset", preset: "3d" }) });
    },

    reset: () => {
      commit("Reset room", null, (state) => ({
        ...applyDesign({ ...defaultDesign(), projectName: state.projectName }, state),
        selectedUid: null,
      }));
      set({
        wallTarget: "all",
        wallMode: "auto",
        showDimensions: false,
        activePreset: "3d",
        cameraCommand: command({ type: "preset", preset: "3d" }),
      });
    },

    setSaveState: (saveState, at = null) => set({ saveState, savedAt: at }),

    /* ───────────── view ───────────── */

    setSheetOpen: (sheetOpen) => set({ sheetOpen }),
    setWallMode: (wallMode) => set({ wallMode }),
    setShowDimensions: (showDimensions) => set({ showDimensions }),
    setPreviewing: (previewing) => set({ previewing, selectedUid: previewing ? null : get().selectedUid }),
    setPanel: (panel) => set({ panel }),
    goToPreset: (preset) => set({ activePreset: preset, cameraCommand: command({ type: "preset", preset }) }),
    focusItem: (uid) => set({ activePreset: null, cameraCommand: command({ type: "focus", uid }) }),
    zoom: (factor) => set({ activePreset: null, cameraCommand: command({ type: "zoom", factor }) }),
    markCameraMoved: () => set((state) => (state.activePreset === null ? state : { activePreset: null })),
    setHovered: (hoveredUid) => set({ hoveredUid }),
    select: (selectedUid) => set({ selectedUid }),
    setDragging: (dragging) => set({ dragging }),
    setWallTarget: (wallTarget) => set({ wallTarget }),

    /* ───────────── design ───────────── */

    setProjectName: (projectName) => commit("Rename design", "name", () => ({ projectName })),

    setRoom: (patch) => commit("Resize room", "room", (state) => ({ room: clampRoom({ ...state.room, ...patch }) })),

    setRoomType: (type) => commit("Change room type", null, (state) => ({ room: { ...state.room, type } })),

    addItem: (furnitureId, options = {}) => {
      const product = getFurniture(furnitureId);
      if (!product) return null;
      const { room, layout } = get();
      const spot = findFreeSpot(product, room, layout, getFurniture);
      const item: LayoutItem = {
        uid: newUid(furnitureId),
        furnitureId,
        x: spot.x,
        z: spot.z,
        wall: spot.wall,
        along: spot.along,
        y: spot.y,
        rotationY: spot.rotationY,
        ...(options.color && product.colors.some((c) => c.hex === options.color) ? { color: options.color } : {}),
      };
      commit(`Add ${product.name}`, null, (state) => ({ layout: [...state.layout, item], selectedUid: item.uid }));
      return item.uid;
    },

    removeItem: (uid) =>
      commit(`Remove ${nameOf(uid)}`, null, (state) => ({
        layout: state.layout.filter((item) => item.uid !== uid),
        selectedUid: state.selectedUid === uid ? null : state.selectedUid,
        hoveredUid: state.hoveredUid === uid ? null : state.hoveredUid,
      })),

    duplicateItem: (uid) => {
      const { layout, room } = get();
      const source = layout.find((item) => item.uid === uid);
      const product = source && getFurniture(source.furnitureId);
      if (!source || !product) return;
      const copy: LayoutItem = { ...source, uid: newUid(source.furnitureId) };
      let placed: LayoutItem;
      if (source.wall) {
        const size = footprint(product, source.scale ?? 1);
        const c = constrainWall((source.along ?? 0) + size.w + 0.15, source.y ?? WALL_HANG_HEIGHT, size, source.wall, room);
        placed = { ...copy, along: c.along, y: c.y };
      } else {
        const { position } = placementOf(source, product, room);
        const offset = Math.max(0.3, footprint(product, source.scale ?? 1).w * 0.5);
        placed = placeFloor(copy, position[0] + offset, position[2] + offset);
      }
      commit(`Duplicate ${product.name}`, null, (state) => ({ layout: [...state.layout, placed], selectedUid: placed.uid }));
    },

    // Drags commit once on release, so each drag is its own undo step.
    moveItem: (uid, x, z, snap = true) => moveFloor(uid, x, z, snap, null),

    moveWallItem: (uid, along, y, snap = true, coalesceKey) => moveWall(uid, along, y, snap, coalesceKey ?? null),

    setWall: (uid, wall) =>
      update(`Move ${nameOf(uid)} to the ${wall} wall`, null, uid, (item) => {
        const product = getFurniture(item.furnitureId);
        if (!product || !item.wall) return item;
        const size = footprint(product, item.scale ?? 1);
        // Hang it on the clearest stretch of the new wall (away from windows, doors and other art).
        const { room, layout } = get();
        const { along } = bestAlongOnWall(wall, size.w, room, layout, getFurniture, uid);
        const c = constrainWall(along, item.y ?? WALL_HANG_HEIGHT, size, wall, room);
        return { ...item, wall, along: c.along, y: c.y };
      }),

    setRotation: (uid, radians) =>
      update(`Rotate ${nameOf(uid)}`, `rotate:${uid}`, uid, (item) => {
        if (item.wall) return item;
        const product = getFurniture(item.furnitureId);
        if (!product) return item;
        const { position } = placementOf(item, product, get().room);
        return placeFloor(item, position[0], position[2], false, normaliseAngle(radians));
      }),

    rotateBy: (uid, radians) => {
      const item = get().layout.find((entry) => entry.uid === uid);
      if (!item) return;
      // Land on the step grid, so mixed free/snapped rotations tidy up.
      const target = Math.round(((item.rotationY ?? 0) + radians) / ROTATION_STEP) * ROTATION_STEP;
      get().setRotation(uid, target);
    },

    setScale: (uid, scale) =>
      update(`Resize ${nameOf(uid)}`, `scale:${uid}`, uid, (item) => {
        const value = Math.min(SCALE_LIMITS.max, Math.max(SCALE_LIMITS.min, scale));
        const scaled = { ...item, scale: value };
        const product = getFurniture(item.furnitureId);
        if (!product) return scaled;
        // Re-validate the position: a bigger piece may now poke through a wall.
        if (item.wall) {
          const c = constrainWall(item.along ?? 0, item.y ?? WALL_HANG_HEIGHT, footprint(product, value), item.wall, get().room, false);
          return { ...scaled, along: c.along, y: c.y };
        }
        const { position } = placementOf(item, product, get().room);
        return placeFloor(scaled, position[0], position[2], false);
      }),

    setColor: (uid, color) => update(`Change ${nameOf(uid)} finish`, null, uid, (item) => ({ ...item, color })),

    nudge: (uid, dx, dz) => {
      const item = get().layout.find((entry) => entry.uid === uid);
      const product = item && getFurniture(item.furnitureId);
      if (!item || !product) return;
      if (item.wall) {
        moveWall(uid, (item.along ?? 0) + dx, (item.y ?? WALL_HANG_HEIGHT) - dz, false, `nudge:${uid}`);
        return;
      }
      const { position } = placementOf(item, product, get().room);
      moveFloor(uid, position[0] + dx, position[2] + dz, false, `nudge:${uid}`);
    },

    setWallFinish: (patch) => {
      const what = patch.materialId
        ? `Walls: ${getWallMaterial(patch.materialId).name}`
        : patch.color
          ? "Wall colour"
          : "Wall texture";
      commit(what, null, (state) => {
        const sides = state.wallTarget === "all" ? ALL_WALLS : [state.wallTarget];
        const walls = { ...state.walls };
        for (const side of sides) {
          const current = walls[side];
          const materialChanged = patch.materialId && patch.materialId !== current.materialId;
          walls[side] = {
            ...current,
            ...patch,
            textureId: materialChanged
              ? (patch.textureId ?? getWallMaterial(patch.materialId!).textures[0].id)
              : (patch.textureId ?? current.textureId),
          };
        }
        return { walls };
      });
    },

    setFloor: (floor) => commit(`Floor: ${getFloorMaterial(floor).name}`, null, () => ({ floor })),

    setLightingPreset: (preset) =>
      commit("Change lighting", null, (state) => ({ lighting: { ...state.lighting, preset } })),

    setBrightness: (brightness) =>
      commit("Change brightness", "brightness", (state) => ({
        lighting: { ...state.lighting, brightness: Math.min(1.4, Math.max(0.6, brightness)) },
      })),

    setBudgetTarget: (budgetTarget) =>
      commit("Set budget target", null, () => ({ budgetTarget: budgetTarget && budgetTarget > 0 ? budgetTarget : null })),
  };
});

/** The selected layout item and its product, or nulls. */
export function useSelection() {
  const selectedUid = useStudioStore((state) => state.selectedUid);
  const item = useStudioStore((state) => state.layout.find((entry) => entry.uid === selectedUid) ?? null);
  const product = item ? (getFurniture(item.furnitureId) ?? null) : null;
  return { item, product };
}
