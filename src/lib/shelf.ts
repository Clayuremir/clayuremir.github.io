/**
 * The "shelf": live 3D models shown inside ordinary page cards. Every card
 * registers the box it wants a model drawn in; one shared, fixed WebGL canvas
 * (three/shelf/ShelfCanvas) draws each visible model into its card's box, so
 * a grid of 3D products costs one WebGL context, not one per card.
 *
 * This module is plain data (no three.js), so cards can import it freely.
 */
export interface ShelfView {
  id: number;
  /** The element the model is drawn over (its box is the viewport for that model). */
  el: HTMLElement;
  modelId: string;
  color: string;
  /** Wall pieces are shown straight on. */
  wall: boolean;
  /** Cursor over the card: x, y in −0.5…0.5, hover 0/1. Eased by the renderer. */
  pointer: { x: number; y: number; hover: number };
  /** Called once, after the model's first frame is on screen. */
  onLive?: () => void;
}

const views = new Map<number, ShelfView>();
const listeners = new Set<() => void>();
let nextId = 1;
let redraw: () => void = () => {};

export const shelf = {
  views,
  add(view: Omit<ShelfView, "id">) {
    const id = nextId++;
    views.set(id, { ...view, id });
    listeners.forEach((listener) => listener());
    return id;
  },
  remove(id: number) {
    if (views.delete(id)) listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  /** Ask the canvas for a frame (set by the canvas once it exists). */
  redraw: () => redraw(),
  setRedraw(fn: () => void) {
    redraw = fn;
  },
};
